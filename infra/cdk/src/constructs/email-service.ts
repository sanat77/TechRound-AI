import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as secretsmanager from "aws-cdk-lib/aws-secretsmanager";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as path from "path";
import type { Construct } from "constructs";

export interface EmailServiceProps {
  stage: string;
}

/**
 * Email service: SQS queue + Lambda consumer.
 * Services push { template, params } messages to the queue.
 * The lambda resolves the template and sends via Gmail SMTP.
 */
export class EmailService extends cdk.NestedStack {
  public readonly queue: sqs.Queue;

  constructor(scope: Construct, id: string, props: EmailServiceProps) {
    super(scope, id);

    const { stage } = props;

    const smtpSecret = secretsmanager.Secret.fromSecretNameV2(
      this, "SmtpCredentials", `techround/${stage}/smtp-credentials`,
    );

    const dlq = new sqs.Queue(this, "EmailDLQ", {
      queueName: `techround-email-dlq-${stage}`,
      retentionPeriod: cdk.Duration.days(14),
    });

    this.queue = new sqs.Queue(this, "EmailQueue", {
      queueName: `techround-email-${stage}`,
      visibilityTimeout: cdk.Duration.seconds(60),
      deadLetterQueue: { queue: dlq, maxReceiveCount: 3 },
    });

    const emailSender = new nodejs.NodejsFunction(this, "EmailSender", {
      functionName: `techround-email-sender-${stage}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, "../lambdas/email-sender.ts"),
      handler: "handler",
      timeout: cdk.Duration.seconds(30),
      environment: {
        STAGE: stage,
        SMTP_SECRET_NAME: `techround/${stage}/smtp-credentials`,
        ADMIN_EMAIL: "admin.techroundai@gmail.com",
      },
    });

    smtpSecret.grantRead(emailSender);

    emailSender.addEventSource(new lambdaEventSources.SqsEventSource(this.queue, {
      batchSize: 5,
    }));

    new cdk.CfnOutput(this, "EmailQueueUrl", {
      value: this.queue.queueUrl,
      exportName: `TechRound-${stage}-EmailQueueUrl`,
    });
  }
}
