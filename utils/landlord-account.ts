export type LandlordNotificationCategory =
  | "payment"
  | "dispute"
  | "tenancy"
  | "inquiry"
  | "viewing"
  | "system";

export const LANDLORD_PASSWORD_POLICY_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export function mapNotificationTypeToCategory(
  type: string,
): LandlordNotificationCategory {
  switch (type) {
    case "PAYMENT_DUE":
    case "PAYMENT_OVERDUE":
    case "GRACE_ENDING":
      return "payment";
    case "LEASE_EXPIRING":
    case "RENTER_REGISTERED":
      return "tenancy";
    case "VIEWING_REQUESTED":
    case "VIEWING_CONFIRMED":
    case "VIEWING_REJECTED":
    case "VIEWING_RESCHEDULED":
    case "VIEWING_CANCELLED":
      return "viewing";
    case "RENTER_DEBT_REPORTED":
    case "RENTER_DEBT_DISPUTED":
    case "RENTER_DEBT_RESOLVED":
    case "BLACKLIST_ALERT":
      return "dispute";
    default:
      return "system";
  }
}
