import express from "express";
import { db } from "../db.js";
import { ObjectId } from "mongodb";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// ----------------------
// Members Routes
// ----------------------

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

// GET all members
router.get("/", requireAuth,async (req, res) => {

  const { systemId } = req.query;

  const members = await db.collection("members")
    .find({ systemId: new ObjectId(systemId) })
    .toArray();

  res.json(members);

});

// POST create member
router.post("/",requireAuth, async (req, res) => {
  try {
    const {
      systemId,
      name,
      displayName,
      avatar,
      color,
      tags,
      folderId
    } = req.body;

    if (!systemId || !name) {
      return res.status(400).json({ error: "systemId and name are required" });
    }

    const member = {
      systemId: new ObjectId(systemId),
      name: name.trim(),
      displayName: displayName?.trim() || name,
      avatar: avatar || "",
      color: color || "#a855f7",
      tags: Array.isArray(tags) ? tags : [],
      folderId: folderId ? new ObjectId(folderId) : null,
      createdAt: new Date()
    };

    const result = await db.collection("members").insertOne(member);
    const createdMember = await db.collection("members").findOne({ _id: result.insertedId });
    res.json(createdMember);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create member" });
  }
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

export default router;
