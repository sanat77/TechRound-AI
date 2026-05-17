import * as cdk from "aws-cdk-lib";
import type { Construct } from "constructs";
import { CognitoConstruct } from "./constructs/cognito";
import { DynamoConstruct } from "./constructs/dynamo";
import { S3Construct } from "./constructs/s3";
import { ApiRenderUser } from "./constructs/api-render-user";
import { GitHubOidcDeploy } from "./constructs/github-oidc-deploy";
import { EmailService } from "./constructs/email-service";
import { SubscriptionScheduler } from "./constructs/subscription-scheduler";

export interface TechRoundStackProps extends cdk.StackProps {
  stage: string;
}

export class TechRoundStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: TechRoundStackProps) {
    super(scope, id, props);

    const { stage } = props;

    // ── DynamoDB (must be created before Cognito — Lambda needs table ref) ───
    const dynamo = new DynamoConstruct(this, "Dynamo", { stage });

    // ── S3 ───────────────────────────────────────────────────────────────────
    const s3 = new S3Construct(this, "S3", { stage });

    // ── Cognito ──────────────────────────────────────────────────────────────
    const cognito = new CognitoConstruct(this, "Cognito", {
      stage,
      usersTable: dynamo.usersTable,
    });

    // ── Email Service (SQS + Lambda) ─────────────────────────────────────────
    const emailService = new EmailService(this, "EmailService", { stage });

    // ── IAM user for the Render-hosted API ───────────────────────────────────
    // Stage-scoped, least-privilege. Access keys are created manually after
    // deploy and pasted into the matching Render service's env vars.
    new ApiRenderUser(this, "ApiRenderUser", {
      stage,
      sessionsTable: dynamo.sessionsTable,
      usersTable: dynamo.usersTable,
      subscriptionsTable: dynamo.subscriptionsTable,
      sessionsBucket: s3.sessionsBucket,
      emailQueue: emailService.queue,
    });

    // ── Subscription Scheduler (EventBridge + SQS + Lambdas) ─────────────────
    const apiBaseUrl = stage === "prod"
      ? "" // TODO: set prod URL
      : "https://techround-ai.onrender.com";

    new SubscriptionScheduler(this, "SubscriptionScheduler", {
      stage,
      subscriptionsTable: dynamo.subscriptionsTable,
      apiBaseUrl,
      cognitoDomain: `https://techround-${stage}.auth.us-east-1.amazoncognito.com/oauth2/token`,
    });

    // ── Outputs (consumed by API env vars) ───────────────────────────────────

    // ── GitHub Actions OIDC deploy role ──────────────────────────────────────
    new GitHubOidcDeploy(this, "GitHubDeploy", {
      stage,
      repo: "sanat77/TechRound-AI",
      branch: "main",
    });

    new cdk.CfnOutput(this, "UserPoolId", {
      value: cognito.userPool.userPoolId,
      exportName: `TechRound-${stage}-UserPoolId`,
    });

    new cdk.CfnOutput(this, "UserPoolClientId", {
      value: cognito.userPoolClient.userPoolClientId,
      exportName: `TechRound-${stage}-UserPoolClientId`,
    });

    new cdk.CfnOutput(this, "UserPoolRegion", {
      value: this.region,
      exportName: `TechRound-${stage}-UserPoolRegion`,
    });

    new cdk.CfnOutput(this, "SessionsTableName", {
      value: dynamo.sessionsTable.tableName,
      exportName: `TechRound-${stage}-SessionsTableName`,
    });

    new cdk.CfnOutput(this, "UsersTableName", {
      value: dynamo.usersTable.tableName,
      exportName: `TechRound-${stage}-UsersTableName`,
    });

    new cdk.CfnOutput(this, "SubscriptionsTableName", {
      value: dynamo.subscriptionsTable.tableName,
      exportName: `TechRound-${stage}-SubscriptionsTableName`,
    });

    new cdk.CfnOutput(this, "SessionsBucketName", {
      value: s3.sessionsBucket.bucketName,
      exportName: `TechRound-${stage}-SessionsBucketName`,
    });

    // TODO(M5): add SQS + Lambda scoring worker construct
    //           -> pass the queue and fn to ApiRenderUser so the API can publish/invoke
    // TODO(M5): add S3 artifacts bucket construct
    //           -> pass the bucket to ApiRenderUser with grantReadWrite
  }
}
