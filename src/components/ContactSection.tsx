import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { personalInfo } from '../data/portfolioData';
import {
  buildMailtoHref,
  validateContactDraft,
  type ContactDraft,
} from '../utils/portfolioLogic';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState<ContactDraft>({
    name: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactDraft, string>>>({});
  const [openedMailClient, setOpenedMailClient] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateContactDraft(draft);

    if (!result.valid) {
      setErrors(result.errors);
      setOpenedMailClient(false);
      return;
    }

    setErrors({});
    setOpenedMailClient(true);
    const mailtoHref = buildMailtoHref(personalInfo.email, draft);
    window.location.href = mailtoHref;
  };

  return (
    <section
      id="contact"
      className="border-b border-border-subtle bg-bg-secondary/70 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Direct Channels */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs text-accent-primary">Get in Touch</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Have an Engineering Challenge in Mind?
            </h2>

            <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.75] text-text-secondary">
              I&apos;m interested in embedded systems, firmware development, robotics, IoT,
              and intelligent edge applications. Let&apos;s connect and explore opportunities
              to build something meaningful.
            </p>

            {/* Primary Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${personalInfo.email}`}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent-primary px-5 text-sm font-semibold text-[#0B0F14] whitespace-nowrap transition-colors duration-150 hover:bg-[#38DCFF]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send an Email</span>
              </a>

              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/[0.14] bg-surface-card px-4 text-sm font-medium text-text-primary whitespace-nowrap transition-colors duration-150 hover:border-accent-primary/50"
              >
                <Linkedin className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                <span>Connect on LinkedIn</span>
              </a>

              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/[0.14] bg-surface-card px-4 text-sm font-medium text-text-primary whitespace-nowrap transition-colors duration-150 hover:border-accent-primary/50"
              >
                <Github className="h-4 w-4 text-text-secondary" aria-hidden="true" />
                <span>Explore GitHub</span>
              </a>
            </div>

            {/* Direct Contact Details */}
            <dl className="mt-9 space-y-4 border-t border-border-subtle pt-7 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="flex items-center gap-2.5 text-text-secondary">
                  <Mail className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd className="flex items-center gap-2">
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="font-mono text-xs text-text-primary transition-colors hover:text-accent-primary sm:text-sm"
                  >
                    {personalInfo.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-surface-card px-2.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent-primary/40 hover:text-text-primary cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-accent-primary" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="flex items-center gap-2.5 text-text-secondary">
                  <Phone className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  <span>Phone</span>
                </dt>
                <dd>
                  <a
                    href={personalInfo.phoneHref}
                    className="font-mono text-xs text-text-primary tabular-nums transition-colors hover:text-accent-primary sm:text-sm"
                  >
                    {personalInfo.phoneDisplay}
                  </a>
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="flex items-center gap-2.5 text-text-secondary">
                  <MapPin className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  <span>Location</span>
                </dt>
                <dd className="font-mono text-xs text-text-primary sm:text-sm">
                  {personalInfo.location}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Genuine Mailto Draft Composer (never fakes server submission) */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-border-subtle bg-surface-card p-6 sm:p-7"
            >
              <h3 className="font-display text-lg font-semibold text-text-primary">
                Compose a Direct Email
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                Prepare your message below to open a pre-filled draft directly in your default
                email client addressed to {personalInfo.email}.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs text-text-primary"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={draft.name}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="e.g. Recruiter or Engineering Lead"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent-primary focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-xs text-amber-300">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-xs text-text-primary"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={draft.subject}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, subject: e.target.value }));
                      if (errors.subject) {
                        setErrors((prev) => ({ ...prev, subject: undefined }));
                      }
                    }}
                    placeholder="e.g. Embedded Firmware Internship / Collaboration"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent-primary focus:outline-none"
                  />
                  {errors.subject && (
                    <p role="alert" className="mt-1.5 text-xs text-amber-300">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-xs text-text-primary"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={draft.message}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder="Share role details, technical scope, or project context..."
                    className="mt-1.5 w-full resize-y rounded-lg border border-border-subtle bg-bg-primary px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent-primary focus:outline-none"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-amber-300">
                      {errors.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent-primary px-5 text-sm font-semibold text-[#0B0F14] whitespace-nowrap transition-colors duration-150 hover:bg-[#38DCFF] cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Open Email Draft</span>
                </button>

                {openedMailClient && (
                  <p className="font-mono text-xs text-text-secondary">
                    Draft handed off to your mail client.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
