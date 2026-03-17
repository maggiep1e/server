import express from "express";
import { db } from "../db.js";
import { ObjectId } from "mongodb";

const router = express.Router();


// GET systems for user
router.get("/:userId", async (req, res) => {

  const { userId } = req.params;

  const systems = await db.collection("systems")
    .find({ userId: new ObjectId(userId) })
    .toArray();

  res.json(systems);

});


// CREATE system
router.post("/", async (req, res) => {

  const { userId, name, avatar } = req.body;

  if (!userId || !name)
    return res.status(400).json({ error: "Missing fields" });

  const system = {
    userId: new ObjectId(userId),
    name,
    avatar: avatar || "",
    createdAt: new Date()
  };

  const result = await db.collection("systems").insertOne(system);

  const created = await db.collection("systems")
    .findOne({ _id: result.insertedId });

  res.json(created);

});

export default router;