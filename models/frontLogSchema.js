export const frontLogSchema = {
  $jsonSchema: {
    bsonType: "object",
    required: ["systemId", "memberId", "start"],
    properties: {

      systemId: { bsonType: "objectId" },

      memberId: { bsonType: "objectId" },

      start: { bsonType: "date" },

      end: { bsonType: ["date", "null"] },

      notes: { bsonType: "string" }

    }
  }
};