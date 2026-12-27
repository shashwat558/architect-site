"use client";

import { motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { studio } from "../config/navigation";

const EASE = [0.16, 1, 0.3, 1] as const;

const PROJECT_TYPES = [
  "New home",
  "Interior design",
  "Renovation",
  "Modular kitchen",
  "Commercial space",
  "Landscape",
  "Something else",
] as const;

const EMPTY = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  projectType: PROJECT_TYPES[0] as string,
  message: "",
};

function Label({ htmlFor, children, optional }: { htmlFor: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="flex items-baseline justify-between t-eyebrow text-[#3D2B1F]/60">
      {children}
      {optional ? <span className="normal-case tracking-normal text-[#3D2B1F]/35">optional</span> : null}
    </label>
  );
}

export default function Contact() {
  const [formData, setFormData] = useState(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) =>
    setFormData((d) => ({ ...d, [key]: e.target.value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, honeypot, formStartedAt }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setFormData(EMPTY);
      setHoneypot("");
      setFormStartedAt(Date.now());
      setStatus("success");
    } catch (error) {
      console.error("Contact form submission failed:", error);
      setStatus("error");
    }
  };

  return (
    <main className="pt-32 pb-12 md:pt-44 md:pb-20">
      <div className="shell">
        <motion.header
          className="max-w-4xl"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="flex items-center gap-3 t-eyebrow text-[#B45309]">
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
            Contact
          </p>
          <h1 className="mt-6 t-h1 text-[#3D2B1F]">
            Tell us about <span className="t-accent text-[#B45309]">the place you imagine.</span>
          </h1>
          <p className="mt-6 max-w-[50ch] t-lead text-[#6B5B4F]">
            A new home, a kitchen, an office or a garden — share a few lines and we&rsquo;ll get back to you to set up a
            first conversation.
          </p>
        </motion.header>

        <div className="mt-16 grid grid-cols-1 gap-16 md:mt-24 lg:grid-cols-12 lg:gap-12">
          {/* Details */}
          <motion.aside
            className="lg:col-span-4"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
          >
            <dl className="divide-y divide-[#3D2B1F]/15 border-y border-[#3D2B1F]/15">
              <div className="py-6">
                <dt className="t-eyebrow text-[#3D2B1F]/50">Visit</dt>
                <dd className="mt-3">
                  <address className="not-italic t-body text-[#3D2B1F]">
                    {studio.addressLines.map((l) => (
                      <span key={l} className="block">{l}</span>
                    ))}
                  </address>
                  <a href={studio.mapsHref} target="_blank" rel="noopener noreferrer" className="link-draw mt-3 inline-block text-sm font-medium text-[#B45309]">
                    Open in Maps ↗
                  </a>
                </dd>
              </div>
              <div className="py-6">
                <dt className="t-eyebrow text-[#3D2B1F]/50">Write</dt>
                <dd className="mt-3">
                  <a href={`mailto:${studio.email}`} className="link-draw break-all t-body text-[#3D2B1F] hover:text-[#B45309]">
                    {studio.email}
                  </a>
                </dd>
              </div>
              <div className="py-6">
                <dt className="t-eyebrow text-[#3D2B1F]/50">Call</dt>
                <dd className="mt-3 space-y-1">
                  {studio.phones.map((p) => (
                    <a key={p.href} href={p.href} className="link-draw block w-fit tabular-nums t-body text-[#3D2B1F] hover:text-[#B45309]">
                      {p.label}
                    </a>
                  ))}
                </dd>
              </div>
              <div className="py-6">
                <dt className="t-eyebrow text-[#3D2B1F]/50">Follow</dt>
                <dd className="mt-3">
                  <a href={studio.instagram.href} target="_blank" rel="noopener noreferrer" className="link-draw t-body text-[#3D2B1F] hover:text-[#B45309]">
                    Instagram {studio.instagram.handle} ↗
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-8 bg-[#EDE5D8]/70 p-6">
              <p className="t-h4 text-[#3D2B1F]">Careers</p>
              <p className="mt-2 t-small text-[#6B5B4F]">
                Architects and designers who care about detail — send your portfolio to{" "}
                <a href={`mailto:${studio.email}`} className="link-draw font-medium text-[#B45309]">{studio.email}</a>.
              </p>
            </div>
          </motion.aside>

          {/* Form */}
          <motion.div
            className="lg:col-span-7 lg:col-start-6"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.25, ease: EASE }}
          >
            <form className="space-y-9" onSubmit={handleSubmit} noValidate={false}>
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <fieldset>
                <legend className="t-eyebrow text-[#3D2B1F]/60">Project type</legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {PROJECT_TYPES.map((type) => {
                    const active = formData.projectType === type;
                    return (
                      <label
                        key={type}
                        className={`cursor-pointer border px-4 py-2 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#D97706] ${
                          active
                            ? "border-[#3D2B1F] bg-[#3D2B1F] text-[#FAF6F1]"
                            : "border-[#3D2B1F]/15 text-[#3D2B1F]/75 hover:border-[#3D2B1F]/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="projectType"
                          value={type}
                          checked={active}
                          onChange={set("projectType")}
                          className="sr-only"
                        />
                        {type}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-9 md:grid-cols-2 md:gap-8">
                <div>
                  <Label htmlFor="firstName">First name</Label>
                  <input id="firstName" type="text" required autoComplete="given-name" className="field" placeholder="Aarav" value={formData.firstName} onChange={set("firstName")} />
                </div>
                <div>
                  <Label htmlFor="lastName">Last name</Label>
                  <input id="lastName" type="text" required autoComplete="family-name" className="field" placeholder="Sharma" value={formData.lastName} onChange={set("lastName")} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-9 md:grid-cols-2 md:gap-8">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <input id="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" value={formData.email} onChange={set("email")} />
                </div>
                <div>
                  <Label htmlFor="phone" optional>Phone</Label>
                  <input id="phone" type="tel" autoComplete="tel" inputMode="tel" className="field" placeholder="+91" value={formData.phone} onChange={set("phone")} />
                </div>
              </div>

              <div>
                <Label htmlFor="message">About the project</Label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  className="field resize-none leading-relaxed"
                  placeholder="Where is the site, what's the size, and how do you want it to feel?"
                  value={formData.message}
                  onChange={set("message")}
                />
              </div>

              <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-60">
                  {status === "sending" ? "Sending…" : "Send enquiry"}
                  {status !== "sending" ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M7 17L17 7M17 7H7M17 7V17" />
                    </svg>
                  ) : null}
                </button>
                <p role="status" aria-live="polite" className="t-small">
                  {status === "success" ? (
                    <span className="text-[#15803D]">Thank you — we&rsquo;ll be in touch shortly.</span>
                  ) : status === "error" ? (
                    <span className="text-[#B91C1C]">
                      Something went wrong. Please try again, or email{" "}
                      <a className="underline" href={`mailto:${studio.email}`}>{studio.email}</a>.
                    </span>
                  ) : (
                    <span className="text-[#3D2B1F]/45">All fields except phone are required.</span>
                  )}
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
