import { gameSchema, messageSchema } from "@/lib/validation";

describe("Validation Schemas", () => {
  describe("gameSchema", () => {
    it("validates valid game data", () => {
      const validGame = {
        title: "Bowling Night",
        activity_type: "bowling",
        description: "Fun bowling session",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(validGame)).not.toThrow();
    });

    it("validates game with optional description empty", () => {
      const validGame = {
        title: "Tennis Match",
        activity_type: "tennis",
        description: "",
        location_name: "Central Park",
        location_lat: 40.785,
        location_lng: -73.968,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 2,
        skill_level: "beginner",
      };
      expect(() => gameSchema.parse(validGame)).not.toThrow();
    });

    it("rejects empty title", () => {
      const invalidGame = {
        title: "",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects title shorter than 3 characters", () => {
      const invalidGame = {
        title: "Hi",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects invalid activity type", () => {
      const invalidGame = {
        title: "Game Night",
        activity_type: "invalid",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects max_players less than 2", () => {
      const invalidGame = {
        title: "Game Night",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 1,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects max_players more than 20", () => {
      const invalidGame = {
        title: "Game Night",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 21,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects invalid skill level", () => {
      const invalidGame = {
        title: "Game Night",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "expert",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects invalid latitude", () => {
      const invalidGame = {
        title: "Game Night",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 100, // Invalid: > 90
        location_lng: -74.006,
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects invalid longitude", () => {
      const invalidGame = {
        title: "Game Night",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        location_lat: 40.7128,
        location_lng: -200, // Invalid: < -180
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });
  });

  describe("messageSchema", () => {
    it("validates valid message", () => {
      const validMessage = { content: "Hello!" };
      expect(() => messageSchema.parse(validMessage)).not.toThrow();
    });

    it("validates message at max length (1000 chars)", () => {
      const validMessage = { content: "a".repeat(1000) };
      expect(() => messageSchema.parse(validMessage)).not.toThrow();
    });

    it("rejects empty message", () => {
      const invalidMessage = { content: "" };
      expect(() => messageSchema.parse(invalidMessage)).toThrow();
    });

    it("rejects message over 1000 chars", () => {
      const invalidMessage = { content: "a".repeat(1001) };
      expect(() => messageSchema.parse(invalidMessage)).toThrow();
    });
  });
});
