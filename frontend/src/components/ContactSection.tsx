import { FormEvent, useState } from "react";
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send, AlertCircle } from "lucide-react";
import { portfolioApi } from "../api";
import type { Language, PortfolioData } from "../types";

interface ContactSectionProps {
  data: PortfolioData;
  lang: Language;
  apiOnline: boolean;
}

export function ContactSection({ data, lang, apiOnline }: ContactSectionProps) {
  const { contact, hero } = data;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [statusState, setStatusState] = useState<"idle" | "success" | "fallback" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const buildMailtoHref = () => {
    const mailSubject = encodeURIComponent(subject || `Contacto Portafolio — ${name}`);
    const mailBody = encodeURIComponent(`Nombre: ${name}\nEmail: ${email}\n\n${message}`);
    return `mailto:${hero.links.email}?subject=${mailSubject}&body=${mailBody}`;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2 || !email.includes("@") || message.trim().length < 10) {
      setStatusState("error");
      setStatusMessage(contact.form.error_required);
      return;
    }

    setSubmitting(true);
    setStatusState("idle");
    setStatusMessage("");

    try {
      await portfolioApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || "Portfolio Inquiry",
        message: message.trim(),
        lang,
        website,
      });
      setStatusState("success");
      setStatusMessage(contact.form.success_msg);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      const errText = (err as Error).message;
      if (!apiOnline || errText.includes("404") || errText.includes("Failed to fetch")) {
        setStatusState("fallback");
        setStatusMessage(contact.form.fallback_msg);
      } else {
        setStatusState("error");
        setStatusMessage(errText);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-20 py-14">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400">
          <Mail className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {contact.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{contact.subtitle}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/95 lg:col-span-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {contact.direct_title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {contact.response_note}
            </p>

            <div className="mt-6 space-y-3">
              <a
                href={`mailto:${hero.links.email}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-sky-500 dark:border-slate-800 dark:bg-obsidian/60 dark:text-slate-200"
              >
                <Mail className="h-4 w-4 text-sky-500" />
                <span>{hero.links.email}</span>
              </a>
              <a
                href={hero.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-sky-500 dark:border-slate-800 dark:bg-obsidian/60 dark:text-slate-200"
              >
                <Linkedin className="h-4 w-4 text-sky-500" />
                <span>linkedin.com/in/angel-sandoval-76a806137</span>
              </a>
              <a
                href={hero.links.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-sky-500 dark:border-slate-800 dark:bg-obsidian/60 dark:text-slate-200"
              >
                <Github className="h-4 w-4 text-sky-500" />
                <span>github.com/AngelSandovalL</span>
              </a>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <MapPin className="h-4 w-4 text-sky-500" />
            <span>
              <strong className="text-slate-700 dark:text-slate-200">{contact.location_label}:</strong>{" "}
              {hero.location}
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm dark:border-slate-800 dark:bg-panel/95 lg:col-span-7"
          noValidate
        >
          {/* Honeypot anti-spam field */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {contact.form.name_label}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={contact.form.name_placeholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-500 dark:border-slate-700 dark:bg-obsidian dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {contact.form.email_label}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={contact.form.email_placeholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-500 dark:border-slate-700 dark:bg-obsidian dark:text-slate-100"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {contact.form.subject_label}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={contact.form.subject_placeholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-500 dark:border-slate-700 dark:bg-obsidian dark:text-slate-100"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {contact.form.message_label}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={contact.form.message_placeholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-500 dark:border-slate-700 dark:bg-obsidian dark:text-slate-100"
            />
          </div>

          {statusState === "success" && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {statusState === "error" && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {statusState === "fallback" && (
            <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-hexGoldBright">
              <p className="font-medium">{statusMessage}</p>
              <a
                href={buildMailtoHref()}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{contact.form.open_mailto_btn}</span>
              </a>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? contact.form.sending_btn : contact.form.submit_btn}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
