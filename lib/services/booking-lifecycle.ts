import type { BookingStatus } from "@prisma/client";

export const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  REQUESTED: ["ACCEPTED", "REJECTED", "CANCELLED", "EXPIRED"],
  ACCEPTED: ["CONFIRMED", "CANCELLED", "REJECTED"],
  CONFIRMED: ["ON_THE_WAY", "CANCELLED", "REJECTED"],
  ON_THE_WAY: ["ARRIVED", "CANCELLED"],
  ARRIVED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED", "DISPUTED"],
  COMPLETED: ["DISPUTED"],
  REJECTED: [],
  CANCELLED: [],
  EXPIRED: [],
  DISPUTED: [],
};

export function canTransition(from: BookingStatus, to: BookingStatus) {
  return allowedTransitions[from].includes(to);
}
