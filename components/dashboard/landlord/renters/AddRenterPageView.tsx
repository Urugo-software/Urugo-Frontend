import { AddRenterPageHeader } from "./AddRenterPageHeader";
import { RenterRegistrationWizard } from "./RenterRegistrationWizard";

export function AddRenterPageView() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="max-w-7xl space-y-8">
        <AddRenterPageHeader />
        <RenterRegistrationWizard />
      </div>
    </div>
  );
}
