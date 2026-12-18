"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Dict } from "@/content/site";
import { countries, DEFAULT_COUNTRY, flag, toE164 } from "@/lib/booking/phone";
import { Button } from "./button";
import { Select, type SelectOption } from "./ui/select";

const apiUrl = () =>
  (process.env.NEXT_PUBLIC_BOOKING_API_URL || process.env.NEXT_PUBLIC_CHAT_API_URL || "http://localhost:4000").replace(/\/$/, "");

/** Footer offers sign-up by mobile number. Stored on the backend; admins see the list under Subscribers. */
export function SubscribeForm({ locale, t }: { locale: Locale; t: Dict }) {
  const f = t.footer;
  const b = t.booking;
  const countryOptions: SelectOption<string>[] = countries.map((c) => ({
    value: c.iso,
    label: `${c[locale]} (+${c.dial})`,
    icon: <span className="text-lg leading-none">{flag(c.iso)}</span>,
    keywords: `${c.en} ${c.ar} ${c.dial}`,
  }));
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [local, setLocal] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const phone = toE164(country, local);
    if (!phone) {
      setError(f.phoneInvalid);
      return;
    }
    setState("sending");
    setError("");
    try {
      const res = await fetch(`${apiUrl()}/api/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, locale }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
    } catch {
      setState("error");
      setError(f.subscribeFailed);
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="max-w-md text-sm text-gold">
        {f.subscribed}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md" noValidate>
      {/* Phone numbers read left-to-right in Arabic too: code first, then the number. */}
      <div dir="ltr" className="flex">
        <Select
          value={country}
          onChange={(iso) => {
            setCountry(iso);
            setError("");
          }}
          options={countryOptions}
          label={f.country}
          searchable
          searchPlaceholder={b.searchCountry}
          noResults={b.noMatch}
          closeLabel={b.close}
          renderValue={() => (
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="text-base leading-none">{flag(country)}</span>
              <span className="tabular-nums">+{countries.find((c) => c.iso === country)?.dial}</span>
            </span>
          )}
          className="h-11 w-auto shrink-0 gap-1 border border-e-0 border-white/20 px-3 text-white focus-visible:border-gold"
        />
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          placeholder={country === "SA" ? "5X XXX XXXX" : f.mobile}
          aria-label={f.mobile}
          value={local}
          onChange={(e) => {
            setLocal(e.target.value.replace(/[^\d٠-٩۰-۹\s()+-]/g, "").slice(0, 20));
            setError("");
          }}
          className="h-11 min-w-0 flex-1 border border-white/20 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-gold"
        />
        <Button type="submit" disabled={state === "sending"}>
          {f.subscribe}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}
