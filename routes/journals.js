import express from "express";
import { db } from "../db.js";
import { ObjectId } from "mongodb";

const router = express.Router();


// system journal

router.post("/system", async (req, res) => {

  const entry = {
    ...req.body,
    systemId: new ObjectId(req.body.systemId),
    createdAt: new Date()
  };

  const result = await db.collection("systemJournals").insertOne(entry);

  res.json(result);

});


router.get("/system/:systemId", async (req, res) => {

  const entries = await db.collection("systemJournals").find({
    systemId: new ObjectId(req.params.systemId)
  }).sort({ createdAt: -1 }).toArray();

  res.json(entries);

});


// member journal

router.post("/member", async (req, res) => {

  const entry = {
    ...req.body,
    systemId: new ObjectId(req.body.systemId),
    memberId: new ObjectId(req.body.memberId),
    createdAt: new Date()
  };

  const result = await db.collection("memberJournals").insertOne(entry);

  res.json(result);

});


router.get("/member/:memberId", async (req, res) => {

  const entries = await db.collection("memberJournals").find({
    memberId: new ObjectId(req.params.memberId)
  }).sort({ createdAt: -1 }).toArray();

  res.json(entries);

});

export default router;