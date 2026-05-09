import "dotenv/config";
import * as cdk from "aws-cdk-lib";
import { TechRoundStack } from "./techround-stack";

/**
 * Stage resolution:
 *   - If the AWS account the CDK CLI is pointed at matches AWS_ACCOUNT_ID_PROD,
 *     stage = "prod". Otherwise stage = "dev".
 *
 * AWS_ACCOUNT_ID_PROD lives in an env var (see `.env.example`) so it's
 * configurable without code changes. Keep it OUT of git.
 *
 * Single command, right env auto-picked:
 *   AWS_PROFILE=dev  pnpm cdk deploy   -> TechRound-dev  in the dev account
 *   AWS_PROFILE=prod pnpm cdk deploy   -> TechRound-prod in the prod account
 */
const AWS_ACCOUNT_ID_PROD = process.env["AWS_ACCOUNT_ID_PROD"];
const account = process.env["CDK_DEFAULT_ACCOUNT"];
const region = process.env["CDK_DEFAULT_REGION"] ?? "us-east-1";

const stage =
  account && AWS_ACCOUNT_ID_PROD && account === AWS_ACCOUNT_ID_PROD
    ? "prod"
    : "dev";

// Safety log — catches the footgun of deploying to a brand-new account
// without having configured AWS_ACCOUNT_ID_PROD yet.
if (account && !AWS_ACCOUNT_ID_PROD) {
  console.warn(
    `[cdk] AWS_ACCOUNT_ID_PROD is not set. Defaulting to stage="dev" for account ${account}. ` +
      `Set AWS_ACCOUNT_ID_PROD in your env/.env to enable prod deploys.`,
  );
}

const app = new cdk.App();

new TechRoundStack(app, `TechRound-${stage}`, {
  stage,
  env: { ...(account ? { account } : {}), region },
});
