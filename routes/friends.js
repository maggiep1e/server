import express from "express";
import { db } from "../db.js";

const router = express.Router();


// send request

router.post("/request", async (req, res) => {

  const { requesterId, receiverId, requesterSystemId } = req.body;

  const result = await db.collection("friends").insertOne({
    requesterId,
    receiverId,
    requesterSystemId,
    status: "pending",
    createdAt: new Date()
  });

  res.json(result);

});


// accept request

router.post("/accept/:id", async (req, res) => {

  const result = await db.collection("friends").updateOne(
    { _id: req.params.id },
    { $set: { status: "accepted" } }
  );

  res.json(result);

});


// list friends

router.get("/:userId", async (req, res) => {

  const friends = await db.collection("friends").find({
    $or: [
      { requesterId: req.params.userId },
      { receiverId: req.params.userId }
    ],
    status: "accepted"
  }).toArray();

  res.json(friends);

});


// list requests

router.get("/requests/:userId", async (req, res) => {

  const requests = await db.collection("friends").find({
    receiverId: req.params.userId,
    status: "pending"
  }).toArray();

  res.json(requests);

});

export default router;