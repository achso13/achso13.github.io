import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
} from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface ContactViewProps {
  profile: ProfileData;
}

type ContactTab = 'direct' | 'form';
type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactView({ profile }: ContactViewProps) {
  const [tab, setTab] = useState<ContactTab>('direct');
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setValidationError('Please fill in your name, email, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    setValidationError('');
    setSubmitState('submitting');

    try {
      const formData = new FormData();
      formData.append('name', trimmedName);
      formData.append('email', trimmedEmail);
      formData.append('message', trimmedMessage);

      const res = await fetch(profile.contactEndpoint, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setSubmitState('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setSubmitState('error');
    }
  };

  return (
    <div className="panel-enter flex h-full flex-col justify-between gap-5">
      <div className="space-y-5">
        <div className="flex items-end justify-between border-b border-white/10 pb-3">
          <h2 className="text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
            Contact
          </h2>
          <div className="flex items-center gap-4" role="tablist" aria-label="Contact options">
            <button
              id="contact-tab-direct"
              type="button"
              role="tab"
              aria-selected={tab === 'direct'}
              onClick={() => setTab('direct')}
              className={`border-b-2 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                tab === 'direct'
                  ? 'border-red-700 text-white'
                  : 'border-transparent text-neutral-500 hover:text-neutral-200'
              }`}
            >
              Direct
            </button>
            <button
              id="contact-tab-form"
              type="button"
              role="tab"
              aria-selected={tab === 'form'}
              onClick={() => setTab('form')}
              className={`border-b-2 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                tab === 'form'
                  ? 'border-red-700 text-white'
                  : 'border-transparent text-neutral-500 hover:text-neutral-200'
              }`}
            >
              Message Form
            </button>
          </div>
        </div>

        {tab === 'direct' ? (
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Start a conversation.
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
              {profile.availability}
            </p>

            <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
              <div className="flex items-center justify-between gap-3 py-3.5">
                <a
                  href={`mailto:${profile.email}`}
                  className="min-w-0 flex-1 text-white transition-colors hover:text-red-400"
                >
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    Email
                  </span>
                  <span className="block truncate text-sm font-semibold">{profile.email}</span>
                </a>
                <button
                  id="contact-copy-email"
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex shrink-0 items-center gap-1 border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-300 transition-colors hover:border-red-600 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-3.5 text-white transition-colors hover:text-red-400"
              >
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    LinkedIn
                  </span>
                  <span className="text-sm font-semibold">linkedin.com/in/achso13</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-500" />
              </a>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-3.5 text-white transition-colors hover:text-red-400"
              >
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    GitHub
                  </span>
                  <span className="text-sm font-semibold">github.com/achso13</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-500" />
              </a>

              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-3.5 text-white transition-colors hover:text-red-400"
              >
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    WhatsApp
                  </span>
                  <span className="text-sm font-semibold">{profile.phoneDisplay}</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-500" />
              </a>
            </div>
          </div>
        ) : submitState === 'success' ? (
          <div className="py-10">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            <h3 className="mt-4 text-xl font-extrabold text-white">Message Sent</h3>
            <p className="mt-2 text-sm text-neutral-400">
              Thanks for reaching out. I will reply via email shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitState('idle')}
              className="mt-6 border border-white/20 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-white transition-colors hover:border-red-600"
            >
              Send Another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400"
              >
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full border border-white/15 bg-[#1c1c1c] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-red-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400"
              >
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-white/15 bg-[#1c1c1c] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-red-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me briefly about your project or role..."
                className="w-full resize-none border border-white/15 bg-[#1c1c1c] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-red-600 focus:outline-none"
              />
            </div>

            {validationError && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {validationError}
              </p>
            )}

            {submitState === 'error' && (
              <p role="alert" className="text-xs font-medium text-red-400">
                Could not send right now. Email directly at{' '}
                <a href={`mailto:${profile.email}`} className="underline hover:text-white">
                  {profile.email}
                </a>
                .
              </p>
            )}

            <button
              id="contact-submit"
              type="submit"
              disabled={submitState === 'submitting'}
              className="inline-flex items-center gap-2 bg-red-700 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitState === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-600">
        © {new Date().getFullYear()} {profile.name}
      </p>
    </div>
  );
}
