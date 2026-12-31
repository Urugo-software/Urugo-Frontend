"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error.name, error.digest ?? "no-digest");
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f8fafc", color: "#0f172a" }}>
        <main
          role="alert"
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div style={{ maxWidth: "420px", width: "100%", background: "#ffffff", border: "1px solid #e2e8f0", padding: "24px" }}>
            <h1 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
              Something went wrong / Habaye ikibazo
            </h1>
            <p style={{ margin: "8px 0 0", fontSize: "13px", lineHeight: 1.5, color: "#475569" }}>
              We encountered an unexpected error. Please try again. / Habaye ikibazo kitari cyitezwe. Ongera ugerageze.
            </p>
            {error.digest ? (
              <p style={{ margin: "12px 0 0", fontSize: "12px", fontFamily: "monospace", color: "#64748b" }}>
                Ref: {error.digest}
              </p>
            ) : null}
            <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={reset}
                style={{
                  height: "36px",
                  padding: "0 14px",
                  background: "#0f172a",
                  color: "#ffffff",
                  border: "1px solid #0f172a",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Try again / Gerageza
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
