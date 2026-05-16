import * as cdk from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

export interface GitHubOidcDeployProps {
  stage: string;
  /** GitHub repo in "owner/repo" format */
  repo: string;
  /** Branch that can assume this role */
  branch: string;
}

/**
 * IAM role for GitHub Actions to deploy via CDK.
 * Assumes the OIDC provider already exists in the account (created manually).
 * Scoped to a specific repo + branch.
 */
export class GitHubOidcDeploy extends Construct {
  public readonly role: iam.Role;

  constructor(scope: Construct, id: string, props: GitHubOidcDeployProps) {
    super(scope, id);

    const { stage, repo, branch } = props;
    const account = cdk.Stack.of(this).account;
    const providerArn = `arn:aws:iam::${account}:oidc-provider/token.actions.githubusercontent.com`;

    const provider = iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(
      this, "GitHubProvider", providerArn,
    );

    this.role = new iam.Role(this, "DeployRole", {
      roleName: `github-actions-cdk-deploy-${stage}`,
      assumedBy: new iam.OpenIdConnectPrincipal(provider, {
        StringEquals: {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        },
        StringLike: {
          "token.actions.githubusercontent.com:sub": `repo:${repo}:ref:refs/heads/${branch}`,
        },
      }),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName("AdministratorAccess"),
      ],
    });

    new cdk.CfnOutput(this, "DeployRoleArn", {
      value: this.role.roleArn,
      exportName: `TechRound-${stage}-GitHubDeployRoleArn`,
    });
  }
}
