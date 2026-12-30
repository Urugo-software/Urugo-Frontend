"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Mail, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendAdminUserMessageMutation } from "@/hooks/query/admin-user-profile.hooks";

function makeKey() { return `adm-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`; }

export function isValidRwandaOrE164Phone(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const c = raw.replace(/[\s().-]/g, "");
  return /^\+2507\d{8}$/.test(c) || /^2507\d{8}$/.test(c) || /^07\d{8}$/.test(c) || /^\+[1-9]\d{7,14}$/.test(c);
}

export function AdminUserContactPanel({ userId, email, phoneNumber }: { userId: string; email: string; phoneNumber: string | null }) {
  const t = useTranslations("admin.userProfile");
  const send = useSendAdminUserMessageMutation(userId);
  const [channel, setChannel] = useState<"EMAIL" | "SMS">("EMAIL");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false);
  const keyRef = useRef<{ sig: string; key: string }>({ sig: "", key: makeKey() });
  const [lastResult, setLastResult] = useState<{ status: string; provider: string; ref: string | null } | null>(null);

  const hasValidEmail = Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  const hasValidPhone = isValidRwandaOrE164Phone(phoneNumber);
  const recipient = channel === "EMAIL" ? email : phoneNumber ?? "";
  const isBlockedAmbiguous = lastResult?.status === "UNKNOWN" || lastResult?.status === "IN_PROGRESS";
  const canStartNewAfterFail = lastResult?.status === "FAILED";
  const canSubmit = !isBlockedAmbiguous && !canStartNewAfterFail && (channel === "EMAIL" ? hasValidEmail && subject.trim().length >= 2 : hasValidPhone) && message.trim().length >= 5 && message.trim().length <= (channel === "EMAIL" ? 2000 : 480);

  const handleStartNewAttempt = () => {
    keyRef.current = { sig: "", key: makeKey() };
    setLastResult(null);
    setConfirming(false);
  };

  const getKeyForPayload = (sig: string) => {
    if (keyRef.current.sig !== sig) keyRef.current = { sig, key: makeKey() };
    return keyRef.current.key;
  };

  const handleConfirmSend = async () => {
    const trimmedSubject = channel === "EMAIL" ? subject.trim() : "";
    const trimmedMessage = message.trim();
    const idempotencyKey = getKeyForPayload(`${channel}|${trimmedSubject}|${trimmedMessage}`);
    try {
      const res = await send.mutateAsync({ channel, subject: channel === "EMAIL" ? trimmedSubject : undefined, message: trimmedMessage, idempotencyKey });
      setLastResult({ status: res.status, provider: res.provider, ref: res.providerMessageId });
      toast.success(t("messageAcceptedToast", { channel, provider: res.provider }));
      setConfirming(false);
      setSubject("");
      setMessage("");
      keyRef.current = { sig: "", key: makeKey() };
    } catch (err: unknown) {
      const payload = (err as { response?: { data?: { data?: { status?: string; provider?: string; providerMessageId?: string | null }; message?: string } } })?.response?.data;
      const status = payload?.data?.status ?? "UNKNOWN";
      setLastResult({ status, provider: payload?.data?.provider ?? (channel === "EMAIL" ? "resend" : "pindo"), ref: payload?.data?.providerMessageId ?? null });
      toast.error(payload?.message ?? (err instanceof Error ? err.message : t("sendFailed")));
      setConfirming(false);
    }
  };

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("contactTitle")}</h3>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => { setChannel("EMAIL"); setConfirming(false); }} className={`h-8 rounded-none px-3 text-xs font-semibold ${channel === "EMAIL" ? "border-ink bg-surface text-ink" : "border-line bg-white text-body hover:bg-surface"}`}><Mail aria-hidden="true" className="mr-1.5 size-3.5" />{t("channelEmail")}</Button>
          <Button type="button" variant="outline" onClick={() => { setChannel("SMS"); setConfirming(false); }} className={`h-8 rounded-none px-3 text-xs font-semibold ${channel === "SMS" ? "border-ink bg-surface text-ink" : "border-line bg-white text-body hover:bg-surface"}`}><MessageSquare aria-hidden="true" className="mr-1.5 size-3.5" />{t("channelSms")}</Button>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div className="text-xs text-body"><span className="font-semibold text-ink">{t("recipient")}:</span> {recipient || t("unavailable")}</div>
        {channel === "SMS" ? <p className="border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">{t("smsCostWarning")}</p> : null}
        {channel === "EMAIL" && !hasValidEmail ? <p className="text-xs text-rose-700">{t("missingEmailError")}</p> : null}
        {channel === "SMS" && !hasValidPhone ? <p className="text-xs text-rose-700">{t("missingPhoneError")}</p> : null}
        {channel === "EMAIL" ? <Input value={subject} onChange={(e) => { setSubject(e.target.value); setConfirming(false); }} placeholder={t("subjectPlaceholder")} className="h-9 rounded-none border-line bg-white text-sm" /> : null}
        <textarea value={message} onChange={(e) => { setMessage(e.target.value); setConfirming(false); }} rows={3} maxLength={channel === "EMAIL" ? 2000 : 480} placeholder={t("messagePlaceholder")} className="w-full border border-line bg-white p-3 text-sm text-ink focus:border-ink/40 focus:outline-none" />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-body">
          <span>{message.length} / {channel === "EMAIL" ? 2000 : 480}</span>
          {canStartNewAfterFail ? (
            <Button type="button" variant="outline" onClick={handleStartNewAttempt} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">{t("startNewAttempt")}</Button>
          ) : !confirming ? (
            <Button type="button" variant="outline" disabled={!canSubmit || send.isPending} onClick={() => setConfirming(true)} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">{channel === "EMAIL" ? t("reviewEmail") : t("reviewSms")}</Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-ink">{t("confirmPrompt", { channel, recipient })}</span>
              <Button type="button" variant="outline" onClick={() => setConfirming(false)} className="h-8 rounded-none border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface">{t("cancel")}</Button>
              <Button type="button" variant="outline" disabled={send.isPending} onClick={() => void handleConfirmSend()} className="h-8 rounded-none border-ink bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface/80">{t("confirmSend")}</Button>
            </div>
          )}
        </div>
        {lastResult?.status === "UNKNOWN" ? <p className="border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">{t("unknownWarning")}</p> : null}
        {lastResult ? <p className={`text-xs ${lastResult.status === "FAILED" ? "text-rose-700" : lastResult.status === "UNKNOWN" || lastResult.status === "IN_PROGRESS" ? "text-amber-800" : "text-emerald-800"}`}>{t("providerStatusNote", { status: lastResult.status, provider: lastResult.provider, ref: lastResult.ref ?? "—" })}</p> : null}
      </div>
    </section>
  );
}
