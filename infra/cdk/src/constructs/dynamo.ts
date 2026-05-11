import * as cdk from "aws-cdk-lib";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as path from "path";
import type { Construct } from "constructs";

export interface DynamoConstructProps {
  stage: string;
}

export class DynamoConstruct extends cdk.NestedStack {
  public readonly sessionsTable: dynamodb.Table;
  public readonly usersTable: dynamodb.Table;
  public readonly subscriptionsTable: dynamodb.Table;
  public readonly subscriptionAuditTable: dynamodb.Table;

  constructor(scope: Construct, id: string, props: DynamoConstructProps) {
    super(scope, id);

    this.sessionsTable = new dynamodb.Table(this, "SessionsTable", {
      tableName: `techround-sessions-${props.stage}`,
      partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "sk", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    this.usersTable = new dynamodb.Table(this, "UsersTable", {
      tableName: `techround-users-${props.stage}`,
      partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "sk", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    this.usersTable.addGlobalSecondaryIndex({
      indexName: "cognitoSub-index",
      partitionKey: { name: "cognitoSub", type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.INCLUDE,
      nonKeyAttributes: ["email"],
    });

    this.subscriptionsTable = new dynamodb.Table(this, "SubscriptionsTable", {
      tableName: `techround-subscriptions-${props.stage}`,
      partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "sk", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES,
    });

    this.subscriptionAuditTable = new dynamodb.Table(this, "SubscriptionAuditTable", {
      tableName: `techround-subscription-audit-${props.stage}`,
      partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "sk", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      timeToLiveAttribute: "ttl",
    });

    const auditLambda = new lambda.Function(this, "SubscriptionAuditLambda", {
      functionName: `techround-subscription-audit-${props.stage}`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "subscription-audit.handler",
      code: lambda.Code.fromAsset(path.resolve(__dirname, "../../dist/lambdas")),
      environment: { AUDIT_TABLE_NAME: this.subscriptionAuditTable.tableName },
      timeout: cdk.Duration.seconds(30),
    });

    auditLambda.addEventSource(new lambdaEventSources.DynamoEventSource(
      dynamodb.Table.fromTableAttributes(this, "SubscriptionsTableStream", {
        tableArn: this.subscriptionsTable.tableArn,
        tableStreamArn: this.subscriptionsTable.tableStreamArn!,
      }), {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 10,
        retryAttempts: 3,
      },
    ));

    this.subscriptionAuditTable.grantWriteData(auditLambda);
  }
}
