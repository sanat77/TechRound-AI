import { MongoClient, type Db } from "mongodb";
import { env } from "./env.js";

let _client: MongoClient | null = null;
let _db: Db | null = null;

export async function getDb(): Promise<Db> {
  if (!_db) {
    _client = new MongoClient(env.MONGO_URI);
    await _client.connect();
    _db = _client.db();
  }
  return _db;
}

export async function closeMongo(): Promise<void> {
  await _client?.close();
  _client = null;
  _db = null;
}
