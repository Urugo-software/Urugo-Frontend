export const landlordPropertyStatusFilters = {
  all: "All statuses",
  DRAFT: "Draft",
  PENDING_APPROVAL: "Pending approval",
  REJECTED: "Rejected",
  AVAILABLE: "Published",
  RESERVED: "Reserved",
  OCCUPIED: "Occupied",
  MAINTENANCE: "Paused",
  OFF_MARKET: "Archived",
} satisfies Record<string, string>;