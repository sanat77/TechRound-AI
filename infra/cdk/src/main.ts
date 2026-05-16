import "dotenv/config"; // loads .env locally, no-op in CI
import * as cdk from "aws-cdk-lib";
import { TechRoundStack } from "./techround-stack";

/**
 * Stage resolution — maps AWS account ID to stage name.
 *
 *   AWS_PROFILE=default          pnpm cdk deploy → TechRound-dev  (management/sandbox)
 *   AWS_PROFILE=techround-beta   pnpm cdk deploy → TechRound-beta
 *   AWS_PROFILE=techround-prod   pnpm cdk deploy → TechRound-prod
 */
const ACCOUNT_STAGE_MAP: Record<string, string> = {
  ...(process.env["AWS_ACCOUNT_ID_BETA"] && { [process.env["AWS_ACCOUNT_ID_BETA"]]: "beta" }),
  ...(process.env["AWS_ACCOUNT_ID_PROD"] && { [process.env["AWS_ACCOUNT_ID_PROD"]]: "prod" }),
};

const account = process.env["CDK_DEFAULT_ACCOUNT"];
const region = process.env["CDK_DEFAULT_REGION"] ?? "us-east-1";
const stage = (account && ACCOUNT_STAGE_MAP[account]) || "dev";

const app = new cdk.App();

new TechRoundStack(app, `TechRound-${stage}`, {
  stage,
  env: { ...(account ? { account } : {}), region },
});
