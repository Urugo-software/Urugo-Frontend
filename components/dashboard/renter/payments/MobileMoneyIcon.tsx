export function MobileMoneyIcon({ method }: { method: "mtn_momo" | "airtel_money" }) {
  if (method === "mtn_momo") {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-[#FFCB05]"
      >
        <svg viewBox="0 0 40 20" className="h-5 w-9" role="img">
          <ellipse cx="20" cy="10" rx="18" ry="8.5" fill="none" stroke="#111827" strokeWidth="2" />
          <text
            x="20"
            y="13.5"
            textAnchor="middle"
            fill="#111827"
            fontSize="9.5"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            letterSpacing="0.4"
          >
            MTN
          </text>
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-[#E40000]"
    >
      <svg viewBox="0 0 40 20" className="h-5 w-9" role="img">
        <text
          x="20"
          y="13.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10.5"
          fontWeight="800"
          fontFamily="Arial, sans-serif"
          letterSpacing="-0.2"
        >
          airtel
        </text>
      </svg>
    </span>
  );
}
