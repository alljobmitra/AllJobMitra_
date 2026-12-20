import test from "node:test";
import assert from "node:assert/strict";
import { canTransition } from "../lib/services/booking-lifecycle";
import { realtimeEventSchema } from "../lib/realtime/events";

test("allows normal booking progression", () => {
  assert.equal(canTransition("REQUESTED", "ACCEPTED"), true);
  assert.equal(canTransition("ACCEPTED", "CONFIRMED"), true);
  assert.equal(canTransition("CONFIRMED", "ON_THE_WAY"), true);
  assert.equal(canTransition("IN_PROGRESS", "COMPLETED"), true);
});

test("validates a structured realtime event payload", () => {
  const parsed = realtimeEventSchema.safeParse({
    eventType: "LOCATION_UPDATED",
    entityType: "BOOKING",
    entityId: "booking_1",
    recipientId: "user_1",
    payload: { latitude: 18.52, longitude: 73.85 },
  });
  assert.equal(parsed.success, true);
});

test("rejects invalid realtime event types", () => {
  const parsed = realtimeEventSchema.safeParse({
    eventType: "RANDOM_EVENT",
    entityType: "BOOKING",
    entityId: "booking_1",
    recipientId: "user_1",
  });
  assert.equal(parsed.success, false);
});

test("rejects invalid booking transitions", () => {
  assert.equal(canTransition("REQUESTED", "COMPLETED"), false);
  assert.equal(canTransition("COMPLETED", "CONFIRMED"), false);
  assert.equal(canTransition("CANCELLED", "ACCEPTED"), false);
});
