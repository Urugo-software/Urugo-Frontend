"use client";

import Script from "next/script";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityApi {
  accounts: {
    id: {
      initialize(options: {
        client_id: string;
        callback(response: GoogleCredentialResponse): void;
      }): void;
      renderButton(element: HTMLElement, options: Record<string, unknown>): void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentityApi;
    __urugoGoogleIdentityInstances?: Map<string, GoogleIdentityInstance>;
  }
}

type GoogleIdentityInstance = {
  initialized: boolean;
  onCredential?: (idToken: string) => void;
};

function getGoogleIdentityInstance(clientId: string): GoogleIdentityInstance {
  const instances = window.__urugoGoogleIdentityInstances ??= new Map();
  const existing = instances.get(clientId);
  if (existing) return existing;
  const instance = { initialized: false };
  instances.set(clientId, instance);
  return instance;
}

interface GoogleIdentityButtonProps {
  mode: "signin_with";
  onCredential: (idToken: string) => void;
  disabled?: boolean;
}

export function GoogleIdentityButton({ mode, onCredential, disabled = false }: GoogleIdentityButtonProps) {
  const t = useTranslations("auth.google");
  const containerRef = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  const disabledRef = useRef(disabled);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

  useLayoutEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useLayoutEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  const renderGoogleButton = useCallback(() => {
    if (!scriptLoaded || !clientId || !window.google || !containerRef.current) return;
    const instance = getGoogleIdentityInstance(clientId);
    instance.onCredential = (idToken) => {
      if (!disabledRef.current) onCredentialRef.current(idToken);
    };
    if (!instance.initialized) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (typeof response.credential === "string" && response.credential) {
            instance.onCredential?.(response.credential);
          }
        },
      });
      instance.initialized = true;
    }
    const container = containerRef.current;
    container.replaceChildren();
    window.google.accounts.id.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: mode,
      width: Math.max(240, Math.floor(container.getBoundingClientRect().width)),
      logo_alignment: "left",
    });
  }, [clientId, mode, scriptLoaded]);

  useEffect(() => {
    renderGoogleButton();
    const container = containerRef.current;
    return () => {
      container?.replaceChildren();
      if (clientId) {
        const instance = window.__urugoGoogleIdentityInstances?.get(clientId);
        if (instance) instance.onCredential = undefined;
      }
    };
  }, [clientId, renderGoogleButton]);

  if (!clientId) {
    return <p role="status" className="text-center text-xs text-faint">{t("notConfigured")}</p>;
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptLoaded(true)}
      />
      <div
        ref={containerRef}
        aria-label={t("buttonLabel")}
        aria-disabled={disabled || !scriptLoaded}
        className={`flex min-h-11 w-full justify-center ${disabled ? "pointer-events-none opacity-50" : ""}`}
      />
      {!scriptLoaded && <p className="text-center text-xs text-faint">{t("loading")}</p>}
    </>
  );
}
