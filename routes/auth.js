import express from "express";
import { db } from "../db.js";
import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";

const router = express.Router();


// REGISTER
router.post("/register", async (req, res) => {

  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Missing fields" });

  const existing = await db.collection("users").findOne({ email });

  if (existing)
    return res.status(400).json({ error: "Email exists" });

  const hashed = await bcrypt.hash(password, 10);

  const result = await db.collection("users").insertOne({
    email,
    password: hashed,
    createdAt: new Date()
  });

  res.json({
    userId: result.insertedId
  });

});


// LOGIN
router.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await db.collection("users").findOne({ email });

  if (!user)
    return res.status(400).json({ error: "Invalid login" });

  const valid = await bcrypt.compare(password, user.password);

  if (!valid)
    return res.status(400).json({ error: "Invalid login" });

  res.json({
    userId: user._id
  });

});

export default router;