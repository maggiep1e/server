export const systemJournalSchema = {
  $jsonSchema: {
    bsonType: "object",
    required: ["systemId", "content", "createdAt"],
    properties: {

      systemId: { bsonType: "objectId" },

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