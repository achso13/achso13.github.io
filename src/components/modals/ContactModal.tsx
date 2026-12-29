import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send, X } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface ContactModalProps {
  open: boolean;
  profile: ProfileData;
  onClose: () => void;
}

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactModal({ open, profile, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setValidationError('');
      setSubmitState('idle');
    }
  }, [open]);

  if (!open) return null;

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

      const response = await fetch(profile.contactEndpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setSubmitState('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setSubmitState('error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#1c1c1c] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-red-400">
              Direct Inquiry
            </p>
            <h3 id="contact-modal-title" className="mt-1 text-2xl font-extrabold text-white">
              Contact Me
            </h3>
          </div>
          <button
            id="contact-modal-close"
            type="button"
            aria-label="Close contact dialog"
            onClick={onClose}
            className="rounded-md bg-neutral-800 p-2 text-neutral-300 transition-colors hover:bg-red-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitState === 'success' ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
            <h4 className="mt-4 text-lg font-bold text-white">Message Sent</h4>
            <p className="mt-2 text-sm text-neutral-400">
              Thanks for reaching out. I will reply via email shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-md bg-red-700 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-red-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-neutral-300"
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
                className="w-full rounded-md border border-white/10 bg-neutral-800 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-neutral-300"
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
                className="w-full rounded-md border border-white/10 bg-neutral-800 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-neutral-300"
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
                className="w-full resize-none rounded-md border border-white/10 bg-neutral-800 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600"
              />
            </div>

            {validationError && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {validationError}
              </p>
            )}

            {submitState === 'error' && (
              <p role="alert" className="text-xs font-medium text-red-400">
                Could not send right now. Please email directly at{' '}
                <a
                  href={`mailto:${profile.email}`}
                  className="underline hover:text-white"
                >
                  {profile.email}
                </a>
                .
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                id="contact-submit"
                type="submit"
                disabled={submitState === 'submitting'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-red-700 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {submitState === 'submitting' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Mail</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
