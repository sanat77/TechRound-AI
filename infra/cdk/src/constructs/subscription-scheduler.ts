import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as events from "aws-cdk-lib/aws-events";
import * as targets from "aws-cdk-lib/aws-events-targets";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as secretsmanager from "aws-cdk-lib/aws-secretsmanager";
import * as path from "path";
import type { Construct } from "constructs";

export interface SubscriptionSchedulerProps {
  stage: string;
  subscriptionsTable: dynamodb.Table;
  apiBaseUrl: string;
  cognitoDomain: string;
}

export class SubscriptionScheduler extends cdk.NestedStack {
  constructor(scope: Construct, id: string, props: SubscriptionSchedulerProps) {
    super(scope, id);

    const { stage, subscriptionsTable, apiBaseUrl, cognitoDomain } = props;
    const lambdasDir = path.join(__dirname, "../../dist/lambdas");

    const lambdaCredentials = secretsmanager.Secret.fromSecretNameV2(
      this, "LambdaCredentials", `techround/${stage}/lambda-credentials`,
    );

    // ── DLQs ─────────────────────────────────────────────────────────────────
    const transitionDlq = new sqs.Queue(this, "TransitionDLQ", {
      queueName: `techround-transition-dlq-${stage}`,
      retentionPeriod: cdk.Duration.days(14),
    });

    const billingDlq = new sqs.Queue(this, "BillingDLQ", {
      queueName: `techround-billing-dlq-${stage}`,
      retentionPeriod: cdk.Duration.days(14),
    });

    // ── Queues ───────────────────────────────────────────────────────────────
    const transitionQueue = new sqs.Queue(this, "TransitionQueue", {
      queueName: `techround-transition-queue-${stage}`,
      visibilityTimeout: cdk.Duration.seconds(30),
      deadLetterQueue: { queue: transitionDlq, maxReceiveCount: 3 },
    });

    const billingQueue = new sqs.Queue(this, "BillingQueue", {
      queueName: `techround-billing-queue-${stage}`,
      visibilityTimeout: cdk.Duration.seconds(60),
      deadLetterQueue: { queue: billingDlq, maxReceiveCount: 5 },
    });

    // ── Lambdas ──────────────────────────────────────────────────────────────
    const scanner = new lambda.Function(this, "SubscriptionScanner", {
      functionName: `techround-subscription-scanner-${stage}`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "subscription-scanner.handler",
      code: lambda.Code.fromAsset(lambdasDir),
      timeout: cdk.Duration.seconds(60),
      environment: {
        SUBSCRIPTIONS_TABLE_NAME: subscriptionsTable.tableName,
        TRANSITION_QUEUE_URL: transitionQueue.queueUrl,
        BILLING_QUEUE_URL: billingQueue.queueUrl,
      },
    });

    const transitionProcessor = new lambda.Function(this, "TransitionProcessor", {
      functionName: `techround-transition-processor-${stage}`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "transition-processor.handler",
      code: lambda.Code.fromAsset(lambdasDir),
      timeout: cdk.Duration.seconds(30),
      environment: {
        SUBSCRIPTIONS_TABLE_NAME: subscriptionsTable.tableName,
      },
    });

    const billingProcessor = new lambda.Function(this, "BillingProcessor", {
      functionName: `techround-billing-processor-${stage}`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "billing-processor.handler",
      code: lambda.Code.fromAsset(lambdasDir),
      timeout: cdk.Duration.seconds(60),
      environment: {
        SUBSCRIPTIONS_TABLE_NAME: subscriptionsTable.tableName,
        API_BASE_URL: apiBaseUrl,
        COGNITO_TOKEN_URL: cognitoDomain,
        LAMBDA_CREDENTIALS_SECRET_NAME: `techround/${stage}/lambda-credentials`,
      },
    });

    lambdaCredentials.grantRead(billingProcessor);

    // ── Permissions ──────────────────────────────────────────────────────────
    subscriptionsTable.grantReadData(scanner);
    transitionQueue.grantSendMessages(scanner);
    billingQueue.grantSendMessages(scanner);

    subscriptionsTable.grantReadWriteData(transitionProcessor);
    subscriptionsTable.grantReadWriteData(billingProcessor);

    // ── Event sources ────────────────────────────────────────────────────────
    transitionProcessor.addEventSource(new lambdaEventSources.SqsEventSource(transitionQueue, { batchSize: 1 }));
    billingProcessor.addEventSource(new lambdaEventSources.SqsEventSource(billingQueue, { batchSize: 1 }));

    // ── EventBridge rule — daily at 00:00 UTC ────────────────────────────────
    const dailyRule = new events.Rule(this, "DailySubscriptionRule", {
      ruleName: `techround-subscription-daily-${stage}`,
      schedule: events.Schedule.cron({ minute: "0", hour: "0" }),
    });
    dailyRule.addTarget(new targets.LambdaFunction(scanner));
  }
}
