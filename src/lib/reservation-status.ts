export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "cancelled"
  | "completed"
  | "no_show";

export type ReservationAction = {
  to: ReservationStatus;
  label: string;
  danger?: boolean;
};

export const RESERVATION_ACTIVE: ReservationStatus[] = ["pending", "confirmed"];

export function reservationActions(
  status: ReservationStatus,
): ReservationAction[] {
  switch (status) {
    case "pending":
      return [
        { to: "confirmed", label: "Confirm" },
        { to: "declined", label: "Decline", danger: true },
      ];
    case "confirmed":
      return [
        { to: "completed", label: "Arrived" },
        { to: "no_show", label: "No-show", danger: true },
        { to: "cancelled", label: "Cancel", danger: true },
      ];
    default:
      return [];
  }
}

export const RESERVATION_TEXT: Record<ReservationStatus, string> = {
  pending:
    "Waiting for the restaurant to confirm. We'll call you on the number you gave.",
  confirmed: "Confirmed. We look forward to seeing you!",
  declined:
    "Sorry, we couldn't take this booking. Please call us or try another time.",
  cancelled: "This reservation was cancelled.",
  completed: "Thank you for dining with us!",
  no_show: "This reservation was marked as a no-show.",
};
