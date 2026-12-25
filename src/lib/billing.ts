import { ApplicationStatus, FlightStatus } from "@prisma/client";
import { formatMoneyAmount, parseMoneyAmount } from "./format";

export interface PricedAppItem {
  id: string;
  trackingCode: string;
  title: string;
  status: ApplicationStatus;
  invoiceAmount: string | null;
  invoiceCurrency: string;
  invoiceReference: string | null;
  invoiceUrl: string | null;
  paymentInstructions: string | null;
  showPassportVisual: boolean;
  passportVisualPath: string | null;
}

export interface PricedFlightItem {
  id: string;
  trackingCode: string;
  origin: string;
  destination: string;
  status: FlightStatus;
  invoiceAmount: string | null;
  invoiceCurrency: string;
  invoiceReference: string | null;
  invoiceUrl: string | null;
  paymentInstructions: string | null;
}

export interface BillingPackageInput {
  packageCode: string;
  bundleOverrideAmount: string | null;
  currency: string;
  paymentInstructions: string | null;
  invoiceUrl: string | null;
  approvalSummary: string | null;
  isPaid: boolean;
}

export interface CombinedLineItem {
  kind: "application" | "flight";
  id: string;
  trackingCode: string;
  label: string;
  sublabel: string;
  status: string;
  isApproved: boolean;
  amountNumber: number | null;
  amountDisplay: string | null;
  currency: string;
  href: string;
}

export interface CombinedBillingSummary {
  hasAnyBillingOrApproval: boolean;
  items: CombinedLineItem[];
  currency: string;
  autoSum: number;
  hasOverride: boolean;
  finalTotalNumber: number | null;
  finalTotalDisplay: string | null;
  isFullyApproved: boolean;
  isPaid: boolean;
  packageCode: string | null;
  approvalSummary: string | null;
  paymentInstructions: string | null;
  invoiceUrl: string | null;
  passportPreviewPath: string | null;
}

const APPROVED_APP_STATUSES = new Set<ApplicationStatus>([
  ApplicationStatus.APPROVED,
  ApplicationStatus.PROCESSING,
  ApplicationStatus.READY_FOR_DELIVERY,
  ApplicationStatus.COMPLETED,
]);

const APPROVED_FLIGHT_STATUSES = new Set<FlightStatus>([
  FlightStatus.APPROVED,
  FlightStatus.TICKETED,
  FlightStatus.COMPLETED,
]);

export function computeCombinedBilling(params: {
  applications: PricedAppItem[];
  flights: PricedFlightItem[];
  billingPackage: BillingPackageInput | null;
}): CombinedBillingSummary {
  const { applications, flights, billingPackage } = params;

  const openApps = applications.filter(
    (a) =>
      a.status !== ApplicationStatus.CANCELLED &&
      a.status !== ApplicationStatus.COMPLETED
  );
  const prioritizedApp =
    openApps.find((a) => APPROVED_APP_STATUSES.has(a.status)) ||
    openApps.find((a) => parseMoneyAmount(a.invoiceAmount) !== null) ||
    openApps[0];
  const activeApps = prioritizedApp ? [prioritizedApp] : [];

  const openFlights = flights.filter(
    (f) =>
      f.status !== FlightStatus.CANCELLED &&
      f.status !== FlightStatus.COMPLETED
  );
  const prioritizedFlight =
    openFlights.find((f) => APPROVED_FLIGHT_STATUSES.has(f.status)) ||
    openFlights.find((f) => parseMoneyAmount(f.invoiceAmount) !== null) ||
    openFlights[0];
  const activeFlights = prioritizedFlight ? [prioritizedFlight] : [];

  const items: CombinedLineItem[] = [];

  for (const app of activeApps) {
    const num = parseMoneyAmount(app.invoiceAmount);
    items.push({
      kind: "application",
      id: app.id,
      trackingCode: app.trackingCode,
      label: app.title,
      sublabel: app.trackingCode,
      status: app.status,
      isApproved: APPROVED_APP_STATUSES.has(app.status),
      amountNumber: num,
      amountDisplay: num !== null ? formatMoneyAmount(num) : null,
      currency: app.invoiceCurrency || "USD",
      href: `/portal/applications/${app.id}`,
    });
  }

  for (const fl of activeFlights) {
    const num = parseMoneyAmount(fl.invoiceAmount);
    items.push({
      kind: "flight",
      id: fl.id,
      trackingCode: fl.trackingCode,
      label: `Flight: ${fl.origin} → ${fl.destination}`,
      sublabel: fl.trackingCode,
      status: fl.status,
      isApproved: APPROVED_FLIGHT_STATUSES.has(fl.status),
      amountNumber: num,
      amountDisplay: num !== null ? formatMoneyAmount(num) : null,
      currency: fl.invoiceCurrency || "USD",
      href: `/portal/flights/${fl.id}`,
    });
  }

  const currency =
    billingPackage?.currency ||
    items.find((i) => i.currency)?.currency ||
    "USD";

  const pricedItems = items.filter((i) => i.amountNumber !== null);
  const autoSum = pricedItems.reduce((acc, i) => acc + (i.amountNumber || 0), 0);
  const overrideNum = parseMoneyAmount(billingPackage?.bundleOverrideAmount);
  const hasOverride = overrideNum !== null;

  const finalTotalNumber = hasOverride
    ? overrideNum
    : pricedItems.length > 0
    ? autoSum
    : null;

  const finalTotalDisplay =
    finalTotalNumber !== null ? formatMoneyAmount(finalTotalNumber) : null;

  const isFullyApproved =
    items.length > 0 && items.every((i) => i.isApproved);

  const isPaid =
    Boolean(billingPackage?.isPaid) ||
    (items.length > 0 &&
      items.every(
        (i) =>
          i.status === "PAYMENT_CONFIRMED" ||
          i.status === "COMPLETED" ||
          i.status === "TICKETED"
      ));

  const fallbackInstructions =
    billingPackage?.paymentInstructions ||
    activeApps.find((a) => a.paymentInstructions)?.paymentInstructions ||
    activeFlights.find((f) => f.paymentInstructions)?.paymentInstructions ||
    null;

  const fallbackInvoiceUrl =
    billingPackage?.invoiceUrl ||
    activeApps.find((a) => a.invoiceUrl)?.invoiceUrl ||
    activeFlights.find((f) => f.invoiceUrl)?.invoiceUrl ||
    null;

  const passportApp = activeApps.find(
    (a) => a.showPassportVisual && a.passportVisualPath
  );

  const hasAnyBillingOrApproval =
    items.length > 0 &&
    (finalTotalNumber !== null ||
      items.some((i) => i.isApproved) ||
      Boolean(billingPackage?.approvalSummary));

  return {
    hasAnyBillingOrApproval,
    items,
    currency,
    autoSum,
    hasOverride,
    finalTotalNumber,
    finalTotalDisplay,
    isFullyApproved,
    isPaid,
    packageCode: billingPackage?.packageCode || null,
    approvalSummary: billingPackage?.approvalSummary || null,
    paymentInstructions: fallbackInstructions,
    invoiceUrl: fallbackInvoiceUrl,
    passportPreviewPath: passportApp?.passportVisualPath || null,
  };
}
