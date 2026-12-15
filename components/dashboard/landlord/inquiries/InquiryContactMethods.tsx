import { Mail, MessageSquareText, Phone } from "lucide-react";

interface InquiryContactMethodsProps {
  showPublicContact: boolean;
  phoneNumber: string | null;
  email: string | null;
  labels: {
    settings: string;
    phone: string;
    email: string;
    platformOnly: string;
  };
}

export function InquiryContactMethods({
  showPublicContact,
  phoneNumber,
  email,
  labels,
}: InquiryContactMethodsProps) {
  const phoneHref = (phoneNumber ?? "").trim().replace(/[^\d+]/g, "");
  const cleanEmail = (email ?? "").trim();
  const hasVisibleContact =
    showPublicContact && (Boolean(phoneHref) || Boolean(cleanEmail));

  return (
    <div className="inline-flex items-center gap-2 border border-line bg-white px-3 py-1.5 text-xs font-medium text-body">
      <span className="text-faint">{labels.settings}</span>
      {hasVisibleContact ? (
        <span className="inline-flex items-center gap-2.5 text-ink">
          {phoneHref && (
            <a
              href={`tel:${phoneHref}`}
              aria-label={labels.phone}
              className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
            >
              <Phone aria-hidden="true" className="size-3.5 text-brand-blue" />
              <span>{labels.phone}</span>
            </a>
          )}
          {cleanEmail && (
            <a
              href={`mailto:${cleanEmail}`}
              aria-label={labels.email}
              className="inline-flex items-center gap-1 hover:text-brand-blue hover:underline"
            >
              <Mail aria-hidden="true" className="size-3.5 text-brand-blue" />
              <span>{labels.email}</span>
            </a>
          )}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-ink">
          <MessageSquareText aria-hidden="true" className="size-3.5 text-faint" />
          <span>{labels.platformOnly}</span>
        </span>
      )}
    </div>
  );
}
