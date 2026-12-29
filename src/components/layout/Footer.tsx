import { ArrowUp } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface FooterProps {
  profile: ProfileData;
}

export default function Footer({ profile }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#141414]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-7 text-center sm:flex-row sm:px-8 sm:text-left">
        <div>
          <p className="text-sm font-medium text-neutral-300">
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
            Fullstack Systems · Built with React, TypeScript &amp; R3F
          </p>
        </div>

        <a
          id="back-to-top"
          href="#top"
          className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-neutral-900 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-neutral-300 transition-colors hover:border-red-700 hover:text-white"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>Top</span>
        </a>
      </div>
    </footer>
  );
}
