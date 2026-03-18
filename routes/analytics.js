import express from "express";
import { db } from "../db.js";
import { ObjectId } from "mongodb";

const router = express.Router();


router.get("/front-time/:systemId", async (req, res) => {

  const { systemId } = req.params;

  const logs = await db.collection("frontLogs").find({
    systemId: new ObjectId(systemId)
  }).toArray();

  const totals = {};

  logs.forEach(log => {

    if (!log.end) return;

    const duration = new Date(log.end) - new Date(log.start);

    if (!totals[log.memberId]) {
      totals[log.memberId] = 0;
    }

    totals[log.memberId] += duration;

  });

  res.json(totals);

});


export default router;