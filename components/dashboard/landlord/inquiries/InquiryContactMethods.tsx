import Link from "next/link";
import { Mail, MessageSquareText, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import type {
  ContactVisibilitySettings,
  LandlordProfileSettings,
} from "@/types/landlord";

interface InquiryContactMethodsProps {
  visibility: ContactVisibilitySettings;
  profile: LandlordProfileSettings;
  labels: {
    settings: string;
    phone: string;
    whatsapp: string;
    email: string;
    platformOnly: string;
  };
}

export function InquiryContactMethods({
  visibility,
  profile,
  labels,
}: InquiryContactMethodsProps) {
  const phoneHref = profile.phone.trim().replace(/[^\d+]/g, "");
  const whatsappNumber = profile.phone.replace(/\D/g, "");
  const email = profile.email.trim();
  const hasVisibleContact =
    (visibility.showPhone && Boolean(phoneHref)) ||
    (visibility.showWhatsApp && Boolean(whatsappNumber)) ||
    (visibility.showEmail && Boolean(email));

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 inline-flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-background/95 px-2 py-1.5 text-xs font-semibold text-body shadow-lg backdrop-blur-sm sm:left-auto sm:right-4 sm:max-w-none sm:translate-x-0 sm:px-3 sm:py-2">
      <span
        role="group"
        aria-label={labels.settings}
        className="inline-flex items-center gap-0.5 sm:gap-1"
      >
        {visibility.showWhatsApp && whatsappNumber && (
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            aria-label={labels.whatsapp}
            title={labels.whatsapp}
            className="group inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[#25D366] transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] sm:size-9"
          >
            <FaWhatsapp
              aria-hidden="true"
              className="size-5 transition-transform duration-300 ease-out motion-safe:group-hover:-rotate-12 motion-reduce:transform-none"
            />
          </a>
        )}
        {visibility.showPhone && phoneHref && (
          <a
            href={`tel:${phoneHref}`}
            aria-label={labels.phone}
            title={labels.phone}
            className="group inline-flex size-9 items-center justify-center rounded-full text-blue-600 transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Phone
              aria-hidden="true"
              className="size-5 transition-transform duration-300 ease-out motion-safe:group-hover:rotate-12 motion-reduce:transform-none"
            />
          </a>
        )}
        {visibility.showEmail && email && (
          <a
            href={`mailto:${email}`}
            aria-label={labels.email}
            title={labels.email}
            className="inline-flex size-9 items-center justify-center rounded-full text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Mail aria-hidden="true" className="size-5" />
          </a>
        )}
        {!hasVisibleContact && (
          <span
            role="img"
            aria-label={labels.platformOnly}
            title={labels.platformOnly}
            className="mx-2 inline-flex"
          >
            <MessageSquareText
              aria-hidden="true"
              className="size-5 text-faint"
            />
          </span>
        )}
      </span>
    </div>
  );
}
