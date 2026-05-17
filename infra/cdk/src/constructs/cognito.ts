import * as cdk from "aws-cdk-lib";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as path from "path";
import type { Construct } from "constructs";

export interface CognitoConstructProps {
  stage: string;
  usersTable: dynamodb.Table;
}

export class CognitoConstruct extends cdk.NestedStack {
  public readonly userPool: cognito.UserPool;
  public readonly userPoolClient: cognito.UserPoolClient;
  public readonly agentClient: cognito.UserPoolClient;
  public readonly lambdaClient: cognito.UserPoolClient;

  constructor(scope: Construct, id: string, props: CognitoConstructProps) {
    super(scope, id);

    const { stage, usersTable } = props;

    // ── Post Confirmation Lambda ──────────────────────────────────────────────
    const postConfirmationFn = new lambda.Function(this, "PostConfirmationFn", {
      functionName: `techround-${stage}-post-confirmation`,
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "post-confirmation.handler",
      code: lambda.Code.fromAsset(path.join(__dirname, "../../dist/lambdas")),
      environment: {
        USERS_TABLE_NAME: usersTable.tableName,
      },
    });

    usersTable.grantWriteData(postConfirmationFn);

    // ── User Pool ─────────────────────────────────────────────────────────────
    this.userPool = new cognito.UserPool(this, "UserPool", {
      userPoolName: `techround-${stage}`,
      selfSignUpEnabled: true,
      signInAliases: { email: true },
      autoVerify: { email: true },
      userVerification: {
        emailSubject: "Verify your Intervue AI account",
        emailBody: "Welcome to Intervue AI!\n\nClick the link below to verify your email and start practicing.\n\n{##Verify Email##}",
        emailStyle: cognito.VerificationEmailStyle.LINK,
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: false,
        requireDigits: true,
        requireSymbols: false,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      lambdaTriggers: {
        postConfirmation: postConfirmationFn,
      },
    });

    // ── Domain (required for LINK-style email verification) ──────────────────
    this.userPool.addDomain("CognitoDomain", {
      cognitoDomain: {
        domainPrefix: `techround-${stage}`,
      },
    });

    // ── App Client ────────────────────────────────────────────────────────────
    this.userPoolClient = this.userPool.addClient("WebClient", {
      userPoolClientName: `techround-${stage}-web`,
      authFlows: {
        userSrp: true,
        userPassword: true,
      },
      accessTokenValidity: cdk.Duration.hours(1),
      refreshTokenValidity: cdk.Duration.days(7),
      preventUserExistenceErrors: true,
    });

    // ── Resource Server (defines scopes for machine-to-machine auth) ─────────
    const resourceServer = this.userPool.addResourceServer("ResourceServer", {
      identifier: `techround-${stage}`,
      scopes: [{ scopeName: "internal", scopeDescription: "Internal service access" }],
    });

    // ── Agent App Client (client credentials grant) ──────────────────────────
    this.agentClient = this.userPool.addClient("AgentClient", {
      userPoolClientName: `techround-${stage}-agent`,
      generateSecret: true,
      oAuth: {
        flows: { clientCredentials: true },
        scopes: [cognito.OAuthScope.custom(`techround-${stage}/internal`)],
      },
      accessTokenValidity: cdk.Duration.hours(1),
    });
    this.agentClient.node.addDependency(resourceServer);

    // ── Lambda App Client (client credentials grant for all Lambdas) ─────────
    this.lambdaClient = this.userPool.addClient("LambdaClient", {
      userPoolClientName: `techround-${stage}-lambda`,
      generateSecret: true,
      oAuth: {
        flows: { clientCredentials: true },
        scopes: [cognito.OAuthScope.custom(`techround-${stage}/internal`)],
      },
      accessTokenValidity: cdk.Duration.hours(1),
    });
    this.lambdaClient.node.addDependency(resourceServer);
  }
}
