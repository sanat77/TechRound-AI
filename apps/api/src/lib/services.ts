/**
 * Composition root — wires repositories and services once.
 * All route handlers and middleware import from here.
 */
import { mongoProblemRepository } from "../modules/problems/problem.repository.mongo.js";
import { createProblemService } from "../modules/problems/problem.service.js";
import { dynamoSessionRepository } from "../modules/sessions/session.repository.dynamo.js";
import { createSessionService } from "../modules/sessions/session.service.js";

export const problemService = createProblemService(mongoProblemRepository);
export const sessionService = createSessionService(dynamoSessionRepository, problemService);
