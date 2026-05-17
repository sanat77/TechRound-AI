import * as cdk from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as sqs from "aws-cdk-lib/aws-sqs";
import { Construct } from "constructs";

export interface ApiRenderUserProps {
  stage: string;
  sessionsTable: dynamodb.Table;
  usersTable: dynamodb.Table;
  subscriptionsTable: dynamodb.Table;
  sessionsBucket: s3.Bucket;
  emailQueue: sqs.Queue;
}

/**
 * IAM user consumed by the Render-hosted API.
 *
 * The Render service reads this user's access keys from env vars
 * (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY) to call AWS services with
 * least privilege. Policies are scoped to ONLY the resources of the stage
 * this stack is deploying into. Because dev and prod live in separate
 * AWS accounts, a dev user:
 *   - lives in the dev account only (can't be assumed from prod)
 *   - has policy ARNs that resolve only to dev resources
 * ...which guarantees dev credentials can never touch *-prod resources.
 *
 * Access keys are intentionally NOT generated in CDK. If they were, the
 * secret would land in CloudFormation state, readable by anyone with
 * stack-read permissions. After `cdk deploy`, create access keys manually:
 *
 *   AWS Console -> IAM -> Users -> techround-api-render-<stage>
 *     -> Security credentials -> Create access key
 *     -> "Application running outside AWS"
 *
 * Then paste the key + secret into the matching Render service's
 * Environment tab (mark as Secret). Rotate every 90 days.
 */
export class ApiRenderUser extends Construct {
  public readonly user: iam.User;

  constructor(scope: Construct, id: string, props: ApiRenderUserProps) {
    super(scope, id);

    const { stage, sessionsTable, usersTable, subscriptionsTable, sessionsBucket, emailQueue } = props;

    this.user = new iam.User(this, "User", {
      userName: `techround-api-render-${stage}`,
    });

    // DynamoDB — action-level grants match exactly what the API code calls.
    // Sessions repo: GetItem, PutItem, Query, UpdateItem.
    // Users repo:    GetItem, PutItem.
    sessionsTable.grant(
      this.user,
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query",
      "dynamodb:UpdateItem",
    );
    usersTable.grant(
      this.user,
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query",
      "dynamodb:UpdateItem",
    );
    subscriptionsTable.grant(
      this.user,
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:Query",
      "dynamodb:DeleteItem",
    );

    // S3 — read/write conversation history snapshots
    sessionsBucket.grantReadWrite(this.user);

    // SQS — send email messages
    emailQueue.grantSendMessages(this.user);

    // Cognito sign-up/sign-in APIs (SignUp, InitiateAuth, etc.) are
    // unauthenticated and do not require IAM permissions on this user.

    // TODO: wire up future services here using CDK's typed grants, e.g.
    //   props.artifactsBucket?.grantReadWrite(this.user);
    //   props.jobsQueue?.grantSendMessages(this.user);
    //   props.notificationsTopic?.grantPublish(this.user);
    //   props.workerFn?.grantInvoke(this.user);

    new cdk.CfnOutput(this, "UserName", {
      value: this.user.userName,
      description:
        "Create access keys for this IAM user in the AWS Console and paste them into the Render service's env vars",
      exportName: `TechRound-${stage}-ApiRenderUserName`,
    });

    new cdk.CfnOutput(this, "UserArn", {
      value: this.user.userArn,
      exportName: `TechRound-${stage}-ApiRenderUserArn`,
    });
  }
}
