/**
 * Composition root — wires repositories and services once.
 * All route handlers and middleware import from here.
 */
import { mongoProblemRepository } from "../modules/problems/problem.repository.mongo.js";
import { createProblemService } from "../modules/problems/problem.service.js";
import { dynamoSessionRepository } from "../modules/sessions/session.repository.dynamo.js";
import { s3SessionBlobStore } from "../modules/sessions/session.blob-store.s3.js";
import { createSessionService } from "../modules/sessions/session.service.js";
import { dynamoSubscriptionRepository } from "../modules/subscriptions/subscription.repository.dynamo.js";
import { createSubscriptionService } from "../modules/subscriptions/subscription.service.js";
import { userRepository } from "../modules/users/user.repository.js";

export const problemService = createProblemService(mongoProblemRepository);
export const subscriptionService = createSubscriptionService(dynamoSubscriptionRepository, dynamoSessionRepository, userRepository);
export const sessionService = createSessionService(dynamoSessionRepository, s3SessionBlobStore, problemService, subscriptionService);
