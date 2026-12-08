# Landlord Tenancies — Implementation & User Manual Reference

This document explains how the **Landlord Tenancies** feature works in the Urugo frontend, including step-by-step user workflows for future manual creation, status meanings, written lease agreement visibility, lease time extension/reactivation, and Server-first architecture rules.

---

## 1. User Manual Reference (Workflows & Concepts)

### 1.1 Tenancies Portfolio (`/landlord/tenancies`)
- Displays all real landlord leases fetched from `GET /api/landlord/leases` (no mock data).
- Landlords can:
  - **Search** by renter name, email, phone number, property name/number, or unit name.
  - **Filter** by lease status (`All`, `Pending`, `Active`, `Grace Period`, `Inactive`, `Expired`, `Terminated`).
  - **Paginate** through results in the default listing layout using the shared `Pagination` component (reused from the public `/properties` page).
  - See each tenancy's cover photo, property/unit title, renter details, start date, monthly rent, lease status badge, and linked **written lease agreement reference & status** (clicking the reference opens `/landlord/agreements/[agreementId]`).
  - Click **New Tenancy / Add Renter** (`/landlord/renters/add`) or **Manage Tenancy** (`/landlord/tenancies/[id]`).

### 1.2 Property & Multi-Unit Tenancy View (`/landlord/tenancies?property=[propertyId]`)
- **Multi-unit properties (`MULTI_UNIT`):** Displays property summary metrics (occupancy rate, occupied/vacant/inactive unit counts, monthly rent roll), unit search & filters, and per-unit cards paired with their active lease and historical lease count.
- **Standalone properties (`STANDALONE`):** Displays the current active/pending/grace-period lease card (or vacant prompt to add a renter) plus past historical leases.

### 1.3 Tenancy Detail Page (`/landlord/tenancies/[id]`)
Organized into five clear sections from top to bottom:

1. **Tenancy Header (`TenancyHeader.tsx`):** Property photo, title, unit label, location, renter avatar & contact details, start date, monthly rent, and current lease status badge.
2. **Lease Terms & Utilities (`TenancyTermsCard.tsx`):** Start date, end date (or Open-ended), monthly rent, security deposit, initial payment, payment frequency, rent due day, included utilities (water/electricity), lease notes, and an **Extend Lease Period** (or **Extend & Reactivate**) button for eligible leases.
3. **Written Lease Agreement (`TenancyAgreementCard.tsx`):** Shows the formal agreement between landlord and renter:
   - Agreement **Reference Number**, **Version**, and **Language** (`EN` / `RW`).
   - Current **Agreement Status** (`Draft`, `Sent for Review`, `Changes Requested`, `Approved by Both Sides`).
   - **Landlord side** progress (draft prepared vs. date sent for review) and **Renter side** progress (awaiting review, changes requested + renter note, or approval date).
   - Direct buttons to **View Full Agreement** (`/landlord/agreements/[id]`) and **Edit Agreement** (`/landlord/agreements/[id]/edit`, hidden once `APPROVED`).
   - If no written agreement is attached yet, displays a clear notice and a link to **View Agreements** (`/landlord/agreements`).
4. **Tenancy Lifecycle Actions (`TenancyLifecycleActions.tsx`):**
   - Renders only the backend-permitted status transition buttons for the current status, with a confirmation dialog (`TenancyStatusConfirmModal.tsx`) supporting optional audit notes.
   - For **`EXPIRED`** leases, explains that the term ended and provides a direct **Extend & Reactivate Lease** action if both parties agree to continue the stay, alongside a link to **Report Unpaid Obligation** (`/landlord/renter-history`).
5. **Lease Payment History (`TenancyPaymentsSection.tsx`):** Lists real lease payments from `GET /api/landlord/payments?leaseId=...` with summary totals (Total Paid, Outstanding Balance, Paid/Total record count).

### 1.4 Lease Status Meanings (Quick Table for User Guides)

| Status | Plain-Language Explanation | Can Extend Time? |
| :--- | :--- | :---: |
| **Pending** | Tenancy is scheduled/assigned and holding the unit, not yet activated. | Yes |
| **Active** | Tenancy is live; renter currently occupies the property/unit. | Yes |
| **Grace Period** | Renter still holds the property/unit during a temporary grace window. | Yes (returns to Active) |
| **Inactive** | Paused or cancelled; releases occupancy. Can be reopened to Pending. | No (reopen first) |
| **Expired** | Reached its allocated end date; releases occupancy. | **Yes (reactivates to Active)** |
| **Terminated** | Permanently ended early; releases occupancy. Read-only history. | No |

### 1.5 How to Expand / Extend Lease Allocated Time
1. Open the tenancy at `/landlord/tenancies/[id]`.
2. Click **Extend Lease Period** (in the Lease Terms card) — or **Extend & Reactivate Lease** (for an Expired tenancy).
3. Choose a new end date using quick presets (`+3 mo`, `+6 mo`, `+12 mo`) or the date picker (must be strictly after the current end date, and in the future if reactivating an expired lease).
4. Optionally adjust **Grace period days** (`0–365`) and add an **Extension note** recording the mutual agreement.
5. Click **Save Extended Period** / **Extend & Reactivate**:
   - Calls `PATCH /api/landlord/leases/:id/extend`.
   - For **Expired** leases, the backend re-verifies renter eligibility and ensures no other active tenancy occupies the property/unit before reactivating the lease to **Active** and marking standalone properties **Occupied**.
   - If written contract clauses changed, click **View Full Agreement** / **Edit Agreement** in the Written Lease Agreement card to keep the contract aligned.

---

## 2. Frontend Architecture & Engineering Rules

### 2.1 Server-First Component Boundaries
- Route shells (`app/(dashboard)/landlord/tenancies/page.tsx` and `app/(dashboard)/landlord/tenancies/[id]/page.tsx`) and static headings (`TenanciesPortfolioHeader.tsx` using `next-intl/server`) are **Server Components**.
- Because authenticated backend calls use cross-origin `httpOnly` cookies (`withCredentials: true` against `NEXT_PUBLIC_API_URL`), only the **3 interactive data-fetching entry islands** declare `"use client"`:
  1. `components/dashboard/landlord/tenancies/TenanciesPortfolioView.tsx`
  2. `components/dashboard/landlord/tenancies/property-view/PropertyTenanciesView.tsx`
  3. `components/dashboard/landlord/tenancies/TenancyDetailView.tsx`
- All **16** presentational and controlled subcomponents (including `TenancyAgreementCard.tsx` and `TenancyExtendModal.tsx`) have **no `"use client"` directive**.

### 2.2 Strict 120-Line Limit & Automated Enforcement
- Every Tenancies `.tsx` file is strictly `<= 120` lines.
- Permanent rules are codified in `AGENTS.md` and enforced automatically by `pnpm test`:
  - `tests/frontend-architecture.test.mjs` + `tests/architecture-baseline.json`: enforces `<= 120` lines on all new/non-legacy `.tsx` files across `app/` and `components/`, forbids `"use client"` on any `app/**/page.tsx`, and audits `"use client"` directives for genuine client requirements.
  - `tests/landlord-tenancies.test.mjs`: verifies lifecycle transition parity, extension date/status helpers, occupancy & payment math, zero mock usage, strict Server-first boundaries, and 100% EN/RW translation parity under `landlord.tenancies`.

---

## 3. Key Frontend Files

- **Routes:** `app/(dashboard)/landlord/tenancies/page.tsx`, `app/(dashboard)/landlord/tenancies/[id]/page.tsx`
- **API & Query Hooks:** `lib/api/landlord-leases.api.ts`, `lib/api/landlord-payments.api.ts`, `hooks/query/landlord-leases.hooks.ts`, `hooks/query/landlord-payments.hooks.ts`
- **Feature Hooks & Helpers:** `hooks/useLandlordTenanciesPortfolio.ts`, `hooks/usePropertyTenancies.ts`, `hooks/useLandlordTenancyDetail.ts`, `utils/landlord-tenancies.ts`
- **Components:** `components/dashboard/landlord/tenancies/**` (including `TenancyAgreementCard.tsx` and `TenancyExtendModal.tsx`)
- **Translations:** `messages/en/landlord.json` & `messages/rw/landlord.json` (`landlord.tenancies.*`)
