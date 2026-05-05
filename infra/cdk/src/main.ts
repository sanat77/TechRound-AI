import * as cdk from "aws-cdk-lib";
import { TechRoundStack } from "./techround-stack";

const app = new cdk.App();

// Stage is passed via --context stage=dev|gamma|prod
// e.g. cdk deploy --context stage=dev
const stage = app.node.tryGetContext("stage") ?? "dev";

  const account = process.env["CDK_DEFAULT_ACCOUNT"];
  const region = process.env["CDK_DEFAULT_REGION"] ?? "us-east-1";

new TechRoundStack(app, `TechRound-${stage}`, {
  stage,
  env: { ...(account ? { account } : {}), region },
});
