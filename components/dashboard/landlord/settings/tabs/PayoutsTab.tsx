"use client";

import { PaymentDestinationsManager } from "../destinations/PaymentDestinationsManager";

export function PayoutsTab({ onSave }: { onSave: () => void }) {
  return <PaymentDestinationsManager onSave={onSave} />;
}
