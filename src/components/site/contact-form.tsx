"use client";
import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import { fmt } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";

type Props = { t: Dictionary["contactForm"]; vehicles: string[]; whatsappNumber: string };

const control =
  "w-full rounded-xs border border-ivory/25 bg-ink px-4 text-base text-ivory outline-none transition-colors placeholder:text-steel focus:border-gold aria-[invalid=true]:border-danger";

/** Prepares a WhatsApp message. Nothing is sent to or stored on our server. */
export function ContactForm({ t, vehicles, whatsappNumber }: Props) {
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (k: string) => String(data.get(k) ?? "").trim();
    const name = value("name");
    const message = value("message");
    const next = { name: name ? undefined : t.nameError, message: message ? undefined : t.messageError };
    setErrors(next);
    const firstInvalid = next.name ? "name" : next.message ? "message" : null;
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLElement).focus();
      return;
    }
    const vehicle = value("vehicle");
    const text = [fmt(t.intro, { name }), vehicle && fmt(t.vehicleLine, { vehicle }), message].filter(Boolean).join("\n");
    window.open(buildWhatsAppUrl(whatsappNumber, text), "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div>
        <label htmlFor="cf-name" className="mb-2 block text-sm font-semibold">{t.name}</label>
        <input id="cf-name" name="name" autoComplete="name" maxLength={80} aria-invalid={!!errors.name} aria-describedby={errors.name ? "cf-name-error" : undefined} className={`${control} h-12`} />
        {errors.name && <p id="cf-name-error" role="alert" className="mt-2 text-sm text-danger">{errors.name}</p>}
      </div>
      {vehicles.length > 0 && (
        <div>
          <label htmlFor="cf-vehicle" className="mb-2 block text-sm font-semibold">{t.vehicle}</label>
          <select id="cf-vehicle" name="vehicle" defaultValue="" className={`${control} h-12`}>
            <option value="">{t.vehicleAny}</option>
            {vehicles.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="cf-message" className="mb-2 block text-sm font-semibold">{t.message}</label>
        <textarea id="cf-message" name="message" rows={5} maxLength={1000} placeholder={t.placeholder} aria-invalid={!!errors.message} aria-describedby={errors.message ? "cf-message-error" : undefined} className={`${control} py-3 leading-relaxed`} />
        {errors.message && <p id="cf-message-error" role="alert" className="mt-2 text-sm text-danger">{errors.message}</p>}
      </div>
      <button type="submit" className={buttonClasses("whatsapp", "lg", "w-full sm:w-auto")}>
        <WhatsAppIcon className="size-5" />
        {t.submit}
      </button>
    </form>
  );
}
