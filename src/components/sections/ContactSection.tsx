import { useState } from 'react';
import {
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface ContactSectionProps {
  profile: ProfileData;
  onOpenContact: () => void;
}

export default function ContactSection({ profile, onOpenContact }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section
      id="contact"
      className="pointer-events-none relative px-5 pb-28 pt-20 sm:px-8 lg:pt-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="pointer-events-auto hud-panel rounded-2xl p-7 sm:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-red-500">
                04 / Contact Hub
              </p>
              <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
                Let&apos;s Build Reliable Systems.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-300">
                {profile.availability}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  id="contact-open-modal"
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-2 rounded-md bg-red-700 px-6 py-3 text-sm font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-red-800"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </button>
                <button
                  id="contact-copy-email"
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-neutral-900/75 px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-neutral-200 transition-colors hover:border-red-700 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <a
                href={`mailto:${profile.email}`}
                className="flex items-start gap-3.5 rounded-xl bg-neutral-900/75 p-4 transition-colors hover:bg-neutral-800"
              >
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    Email
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-white">
                    {profile.email}
                  </p>
                </div>
              </a>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 rounded-xl bg-neutral-900/75 p-4 transition-colors hover:bg-neutral-800"
              >
                <Linkedin className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    LinkedIn
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-white">
                    linkedin.com/in/achso13
                  </p>
                </div>
              </a>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 rounded-xl bg-neutral-900/75 p-4 transition-colors hover:bg-neutral-800"
              >
                <Github className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    GitHub
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-white">
                    github.com/achso13
                  </p>
                </div>
              </a>

              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 rounded-xl bg-neutral-900/75 p-4 transition-colors hover:bg-neutral-800"
              >
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    WhatsApp
                  </p>
                  <p className="mt-1 truncate text-xs font-semibold text-white">
                    {profile.phoneDisplay}
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
