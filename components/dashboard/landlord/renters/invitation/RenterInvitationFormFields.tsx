import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { FieldGroup } from "@/components/ui/field";
import type { LandlordRenterInvitationFormInput } from "@/utils/renter-invitation";
import { RenterInvitationDetailsFields } from "./RenterInvitationDetailsFields";
import { RenterNationalIdField } from "./RenterNationalIdField";

interface RenterInvitationFormFieldsProps {
  register: UseFormRegister<LandlordRenterInvitationFormInput>;
  errors: FieldErrors<LandlordRenterInvitationFormInput>;
  disabled: boolean;
  showRegistrationDetails: boolean;
}

export function RenterInvitationFormFields({
  register,
  errors,
  disabled,
  showRegistrationDetails,
}: RenterInvitationFormFieldsProps) {
  return (
    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <RenterNationalIdField register={register} error={errors.nationalId?.message} disabled={disabled} />
      <AnimatePresence initial={false}>
        {showRegistrationDetails && (
          <motion.div
            key="renter-details"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="col-span-full grid grid-cols-1 gap-4 overflow-hidden sm:grid-cols-2"
          >
            <RenterInvitationDetailsFields register={register} errors={errors} disabled={disabled} />
          </motion.div>
        )}
      </AnimatePresence>
    </FieldGroup>
  );
}
