import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);

export let db;

export async function connectDB() {
  await client.connect();

  db = client.db("pluralapp");

  console.log("Connected to MongoDB Atlas");
}
