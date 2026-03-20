import express from "express";
import { db } from "../db.js";
import { ObjectId } from "mongodb";
import { requireAuth } from "../middleware/auth.js";
import { getUser } from "./auth.js";

const router = express.Router();

// ----------------------
// Members Routes
// ----------------------

router.get("/", async (req, res) => {

  const user = await getUser(req);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const members = await db.collection("members")
    .find({ userId: user.id })
    .toArray();

  res.json(members);
});

// SEARCH members
router.get("/members/search", requireAuth, async (req, res) => {
  try {
    const q = req.query.q;

    const members = await db.collection("members").find({
      name: { $regex: q, $options: "i" }
    }).toArray();

    res.json(members);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Search failed" });
  }
});



// POST create member
router.post("/", async (req, res) => {

  const user = await getUser(req);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const member = {
    ...req.body,
    userId: user.id, // 🔥 FORCE this
    createdAt: new Date()
  };

  const result = await db.collection("members").insertOne(member);

  res.json({ ...member, _id: result.insertedId });
});

// ----------------------
// Folders Routes
// ----------------------

// GET all folders
router.get("/folders",requireAuth, async (req, res) => {
  try {
    const folders = await db.collection("folders").find().toArray();
    res.json(folders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch folders" });
  }
});

// POST create folder
router.post("/folders", requireAuth,async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Folder name is required" });

    const folder = { name: name.trim(), createdAt: new Date() };
    const result = await db.collection("folders").insertOne(folder);
    const createdFolder = await db.collection("folders").findOne({ _id: result.insertedId });
    res.json(createdFolder);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create folder" });
  }
});

// DELETE folder
router.delete("/folders/:folderId",requireAuth, async (req, res) => {
  try {
    const { folderId } = req.params;
    await db.collection("folders").deleteOne({ _id: new ObjectId(folderId) });

    // Optionally, remove folderId from members
    await db.collection("members").updateMany(
      { folderId: new ObjectId(folderId) },
      { $set: { folderId: null } }
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete folder" });
  }
});

// GET members in folder
router.get("/folders/:folderId/members",requireAuth, async (req, res) => {
  try {
    const { folderId } = req.params;
    const members = await db.collection("members").find({ folderId: new ObjectId(folderId) }).toArray();
    res.json(members);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch members in folder" });
  }
});

// POST add member to folder
router.post("/folders/:folderId/members",requireAuth, async (req, res) => {
  try {
    const { folderId } = req.params;
    const { memberId } = req.body;
    if (!memberId) return res.status(400).json({ error: "memberId is required" });

    await db.collection("members").updateOne(
      { _id: new ObjectId(memberId) },
      { $set: { folderId: new ObjectId(folderId) } }
    );

    const updatedMember = await db.collection("members").findOne({ _id: new ObjectId(memberId) });
    res.json(updatedMember);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add member to folder" });
  }
});

// DELETE remove member from folder
router.delete("/folders/:folderId/members/:memberId",requireAuth, async (req, res) => {
  try {
    const { folderId, memberId } = req.params;

    await db.collection("members").updateOne(
      { _id: new ObjectId(memberId), folderId: new ObjectId(folderId) },
      { $set: { folderId: null } }
    );

    const updatedMember = await db.collection("members").findOne({ _id: new ObjectId(memberId) });
    res.json(updatedMember);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove member from folder" });
  }
});

router.put("/members/:id", async (req, res) => {
  try {

    const user = await getUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    await db.collection("members").updateOne(
      { _id: new ObjectId(id), userId: user.id },
      { $set: req.body }
    );

    const updated = await db.collection("members").findOne({
      _id: new ObjectId(id),
    });

    res.json(updated);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update member" });
  }
});

export default router;
