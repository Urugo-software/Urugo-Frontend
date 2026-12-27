/**
 * Isolated Phase 1 mock fixtures for report-based property moderation.
 * All reports, decisions, and email previews below are simulated locally.
 * No backend property-reporting API exists yet.
 */

export type PropertyReportStatus = "Open" | "Under Review" | "Escalated" | "Resolved" | "Dismissed";

export type PropertyReportCategory =
  | "Misleading Information"
  | "Duplicate Listing"
  | "Fraud / Scam"
  | "Inappropriate Content"
  | "Unavailable Property";

export type ModerationListingStatus = "Published" | "Paused" | "Removed";

export type ModerationDecisionAction =
  | "DISMISS"
  | "REQUEST_CLARIFICATION"
  | "PAUSE_LISTING"
  | "REMOVE_LISTING";

export interface PropertyReportEvidence {
  id: string;
  label: string;
  fileType: "image" | "document";
}

export interface ModerationHistoryEntry {
  id: string;
  action: ModerationDecisionAction;
  actorName: string;
  reason: string;
  timestamp: string;
}

export interface PropertyModerationReport {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyType: string;
  propertyLocation: string;
  propertyRentRwf: number;
  landlordName: string;
  landlordAccountStatus: "Active" | "Restricted" | "Suspended";
  listingStatus: ModerationListingStatus;
  category: PropertyReportCategory;
  description: string;
  /** Privacy-safe masked reporter label; raw contact details are never displayed. */
  reporterLabel: string;
  isPossibleDuplicate: boolean;
  status: PropertyReportStatus;
  submittedAt: string;
  evidence: PropertyReportEvidence[];
  history: ModerationHistoryEntry[];
  lastAction?: ModerationDecisionAction;
}

export const INITIAL_MODERATION_REPORTS: PropertyModerationReport[] = [
  {
    id: "RP-4201",
    propertyId: "UR-10234",
    propertyTitle: "Gisozi Court",
    propertyType: "House",
    propertyLocation: "Gasabo, Kigali",
    propertyRentRwf: 210_000,
    landlordName: "Claude Habimana",
    landlordAccountStatus: "Active",
    listingStatus: "Published",
    category: "Misleading Information",
    description: "Listing advertises 4 bedrooms and parking, but the property only has 2 bedrooms and no compound parking.",
    reporterLabel: "Verified renter · #R-48",
    isPossibleDuplicate: false,
    status: "Open",
    submittedAt: "26 Dec 2026",
    evidence: [
      { id: "ev-1", label: "Exterior photo showing street parking only", fileType: "image" },
      { id: "ev-2", label: "Listing screenshot comparison", fileType: "document" },
    ],
    history: [
      {
        id: "mh-1",
        action: "REQUEST_CLARIFICATION",
        actorName: "Urugo Development Admin",
        reason: "Initial check requested updated bedroom photos from owner.",
        timestamp: "20 Dec 2026, 14:10",
      },
    ],
  },
  {
    id: "RP-4202",
    propertyId: "UR-10234",
    propertyTitle: "Gisozi Court",
    propertyType: "House",
    propertyLocation: "Gasabo, Kigali",
    propertyRentRwf: 210_000,
    landlordName: "Claude Habimana",
    landlordAccountStatus: "Active",
    listingStatus: "Published",
    category: "Misleading Information",
    description: "Second renter reported the same bedroom count discrepancy during a viewing.",
    reporterLabel: "Verified renter · #R-71",
    isPossibleDuplicate: true,
    status: "Under Review",
    submittedAt: "25 Dec 2026",
    evidence: [],
    history: [],
  },
  {
    id: "RP-4203",
    propertyId: "UR-10234",
    propertyTitle: "Gisozi Court",
    propertyType: "House",
    propertyLocation: "Gasabo, Kigali",
    propertyRentRwf: 210_000,
    landlordName: "Claude Habimana",
    landlordAccountStatus: "Active",
    listingStatus: "Published",
    category: "Unavailable Property",
    description: "Owner stated during viewing inquiry that this house was already rented last month.",
    reporterLabel: "Public visitor",
    isPossibleDuplicate: false,
    status: "Open",
    submittedAt: "24 Dec 2026",
    evidence: [],
    history: [],
  },
  {
    id: "RP-4204",
    propertyId: "UR-10235",
    propertyTitle: "Nyamirambo Flats",
    propertyType: "Apartment",
    propertyLocation: "Nyarugenge, Kigali",
    propertyRentRwf: 120_000,
    landlordName: "Beatrice Mutesi",
    landlordAccountStatus: "Active",
    listingStatus: "Published",
    category: "Duplicate Listing",
    description: "Same apartment photos appear under another listing in Nyamirambo at a different monthly rent.",
    reporterLabel: "Verified renter · #R-19",
    isPossibleDuplicate: false,
    status: "Escalated",
    submittedAt: "23 Dec 2026",
    evidence: [{ id: "ev-3", label: "Side-by-side listing URL capture", fileType: "document" }],
    history: [],
  },
  {
    id: "RP-4205",
    propertyId: "UR-10231",
    propertyTitle: "Kimironko Heights",
    propertyType: "Apartment",
    propertyLocation: "Gasabo, Kigali",
    propertyRentRwf: 180_000,
    landlordName: "Emmanuel Ntaganda",
    landlordAccountStatus: "Active",
    listingStatus: "Published",
    category: "Inappropriate Content",
    description: "Flagged phone watermark text on one listing photo. Watermark was later cropped out.",
    reporterLabel: "Public visitor",
    isPossibleDuplicate: false,
    status: "Resolved",
    submittedAt: "18 Dec 2026",
    evidence: [],
    lastAction: "DISMISS",
    history: [
      {
        id: "mh-2",
        action: "DISMISS",
        actorName: "Urugo Development Admin",
        reason: "Photo watermark removed by landlord; listing complies with policy.",
        timestamp: "19 Dec 2026, 09:42",
      },
    ],
  },
];

export function countReportsByProperty(
  reports: readonly PropertyModerationReport[],
  propertyId: string,
): number {
  return reports.filter((r) => r.propertyId === propertyId).length;
}
