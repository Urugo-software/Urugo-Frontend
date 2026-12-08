import { AgreementFinancials } from "@/types/agreement.types";
import {
  formatCurrencyRwf,
  formatDate,
  getConfiguredUtilityContributionRwf,
  hasConfiguredSecurityDeposit,
} from "@/utils/agreement-utils";
import type { AgreementUtilityConfiguration } from "@/types/agreement.types";
import {
  formatAgreedDueDayDisplay,
  formatCommencementDisplay,
} from "@/utils/rent-schedule-utils";

interface Props {
  financials: AgreementFinancials;
  utilities?: AgreementUtilityConfiguration;
  tenancyStartDate: string;
  tenancyEndDate?: string;
  tenancyDurationMonths?: number;
  commencementStatus?: "pending_first_payment" | "confirmed";
  firstPaymentConfirmedAt?: string;
  isKinyarwanda: boolean;
  isTemplatePreview?: boolean;
  templateFeatures?: {
    hasSecurityDepositClause: boolean;
    hasUtilityClause: boolean;
    hasOtherChargesClause: boolean;
  };
}

interface ScheduleRow {
  labelEn: string;
  labelRw: string;
  value: string;
  isBold?: boolean;
  isPending?: boolean;
  note?: string;
}

export function DocumentFinancialSchedule({
  financials,
  utilities,
  tenancyStartDate,
  tenancyEndDate,
  tenancyDurationMonths,
  commencementStatus,
  firstPaymentConfirmedAt,
  isKinyarwanda,
  isTemplatePreview = false,
  templateFeatures,
}: Props) {
  const lang = isKinyarwanda ? "rw" : "en";
  const label = (en: string, rw: string) => (isKinyarwanda ? `[${rw}]` : `[${en}]`);
  const commencement = formatCommencementDisplay({
    startDate: tenancyStartDate,
    commencementStatus,
    confirmedPaymentDate: firstPaymentConfirmedAt,
    language: lang,
  });

  const hasDeposit = isTemplatePreview
    ? Boolean(templateFeatures?.hasSecurityDepositClause)
    : hasConfiguredSecurityDeposit({ financials });
  const utilityContributionRwf = getConfiguredUtilityContributionRwf({
    financials,
    utilities,
  });
  const showUtilitiesRow = isTemplatePreview
    ? Boolean(templateFeatures?.hasUtilityClause)
    : utilityContributionRwf !== undefined;
  const hasOtherCharges = isTemplatePreview
    ? Boolean(templateFeatures?.hasOtherChargesClause)
    : (financials.otherChargesRwf ?? 0) > 0;
  const computedInitialTotal =
    financials.totalAdvanceRwf +
    (hasDeposit ? financials.securityDepositRwf : 0) +
    (financials.otherChargesRwf ?? 0);

  const initialDuePartsEn = ["Advance rent"];
  const initialDuePartsRw = ["Ubukode bw'integuza"];
  if (hasDeposit) {
    initialDuePartsEn.push("Security deposit");
    initialDuePartsRw.push("Ingwate y'inzu");
  }
  if (hasOtherCharges) {
    initialDuePartsEn.push("Other initial charges");
    initialDuePartsRw.push("Andi mafarangay'intangiriro");
  }

  const durationDisplay = isTemplatePreview
    ? label("Configured Tenancy Duration", "Igihe cy'Ubukode Cyagenwe")
    : tenancyDurationMonths == null
      ? isKinyarwanda
        ? "Nta gihe cyo kurangira"
        : "Open-ended (no fixed end date)"
      : `${tenancyDurationMonths} ${isKinyarwanda ? "Amezi" : "Months"}`;

  const scheduleRows: ScheduleRow[] = [
    {
      labelEn: "Lease Commencement Date",
      labelRw: "Itariki yo Gutangira",
      value: isTemplatePreview
        ? label("Commencement Date", "Itariki yo Gutangira")
        : commencement.display,
      isPending: !isTemplatePreview && commencement.isPending,
    },
    ...(tenancyEndDate
      ? [
          {
            labelEn: "Scheduled Lease End Date",
            labelRw: "Itariki yo Kurangiriraho",
            value: formatDate(tenancyEndDate, lang),
          },
        ]
      : []),
    {
      labelEn: "Lease Duration / Term",
      labelRw: "Igihe Amasezerano Azamara",
      value: durationDisplay,
    },
    {
      labelEn: "Agreed Monthly Rent",
      labelRw: "Ubukode bwa Buri Kwezi",
      value: isTemplatePreview
        ? label("Monthly Rent (RWF)", "Ubukode bw'Ukwezi (RWF)")
        : formatCurrencyRwf(financials.monthlyRentRwf),
      isBold: true,
    },
    ...(showUtilitiesRow
      ? [
          {
            labelEn: "Monthly Utility Contribution",
            labelRw: "Umusanzu w'Amazi n'Amashanyarazi",
            value:
              isTemplatePreview || utilityContributionRwf === undefined
                ? label("Configured Utility Terms", "Amabwiriza y'Amazi n'Amashanyarazi")
                : formatCurrencyRwf(utilityContributionRwf),
          },
        ]
      : []),
    {
      labelEn: "Rent Payment Due Date",
      labelRw: "Itariki y'Ubwishyu ya Buri Kwezi",
      value: isTemplatePreview
        ? label("Monthly Payment Due Day", "Itariki yo Kwishyura Buri Kwezi")
        : formatAgreedDueDayDisplay(financials.paymentDueDay, lang),
    },
    ...(hasDeposit
      ? [
          {
            labelEn: "Refundable Security Deposit",
            labelRw: "Ingwate y'Ubukode Isubizwa",
            value: isTemplatePreview
              ? label("Security Deposit (RWF)", "Ingwate y'Ubukode (RWF)")
              : formatCurrencyRwf(financials.securityDepositRwf),
          },
        ]
      : []),
    {
      labelEn: "Advance Rent Payment",
      labelRw: "Ubukode bw'Integuza",
      value: isTemplatePreview
        ? label("Configured Advance Rent", "Ubukode bw'Integuza Bwagenwe")
        : `${financials.advanceMonths} ${isKinyarwanda ? "Ukwezi / Amezi" : "Month(s)"} (${formatCurrencyRwf(financials.totalAdvanceRwf)})`,
    },
    ...(hasOtherCharges
      ? [
          {
            labelEn: "Other Initial Charges",
            labelRw: "Andi Mafarangay'Intangiriro",
            value: isTemplatePreview
              ? label("Other Initial Charges (RWF)", "Andi Mafaranga y'Intangiriro (RWF)")
              : formatCurrencyRwf(financials.otherChargesRwf ?? 0),
          },
        ]
      : []),
    {
      labelEn: "Total Initial Amount Due",
      labelRw: "Amafaranga Yose yo Gutangira",
      value: isTemplatePreview
        ? label("Calculated Total Initial Payment", "Igiteranyo cy'Amafaranga y'Intangiriro")
        : formatCurrencyRwf(
            financials.totalInitialAmountRwf || computedInitialTotal,
          ),
      isBold: true,
      note: `(${(isKinyarwanda ? initialDuePartsRw : initialDuePartsEn).join(" + ")})`,
    },
  ];

  return (
    <section className="mb-8 text-[12.5px] break-inside-avoid">
      <h2 className="mb-2 text-[12.5px] font-bold uppercase tracking-wider text-ink">
        {isKinyarwanda
          ? "Imbonerahamwe y'Iby'Ingenzi by'Ubukode n'Ubwishyu"
          : "Summary of Lease Terms & Financial Schedule"}
      </h2>

      <div className="border border-zinc-300">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <tbody>
            {scheduleRows.map((row, idx) => (
              <tr
                key={row.labelEn}
                className={
                  idx !== scheduleRows.length - 1
                    ? "border-b border-zinc-200"
                    : ""
                }
              >
                <td className="w-5/12 border-r border-zinc-200 bg-zinc-50/50 px-3 py-2.5 font-medium text-body">
                  {isKinyarwanda ? row.labelRw : row.labelEn}
                </td>
                <td
                  className={`px-3 py-2.5 text-ink ${row.isBold ? "font-bold" : "font-normal"}`}
                >
                  <span className={row.isPending ? "italic text-amber-900" : ""}>
                    {row.value}
                  </span>
                  {row.note && (
                    <span className="mt-0.5 block text-[12.5px] font-normal text-faint">
                      {row.note}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
