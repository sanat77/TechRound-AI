import type { Problem } from "@techround/shared";
import type { ProblemRepository } from "./problem.repository.js";
import { getDb } from "../../lib/mongo.js";

const COLLECTION = "problems";

export const mongoProblemRepository: ProblemRepository = {
  async findAll() {
    const db = await getDb();
    return db.collection<Problem>(COLLECTION).find().toArray();
  },

  async findById(id) {
    const db = await getDb();
    const doc = await db.collection<Problem>(COLLECTION).findOne({ id });
    return doc ?? undefined;
  },

  async findByDifficulty(difficulty) {
    const db = await getDb();
    return db.collection<Problem>(COLLECTION).find({ difficulty: difficulty as Problem["difficulty"] }).toArray();
  },
};
