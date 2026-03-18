export const memberJournalSchema = {
  $jsonSchema: {
    bsonType: "object",
    required: ["systemId", "memberId", "content", "createdAt"],
    properties: {

      systemId: { bsonType: "objectId" },

      memberId: { bsonType: "objectId" },

      title: { bsonType: "string" },

      content: { bsonType: "string" },

      mood: { bsonType: "string" },

      tags: {
        bsonType: "array",
        items: { bsonType: "string" }
      },

      createdAt: { bsonType: "date" }

    }
  }
};