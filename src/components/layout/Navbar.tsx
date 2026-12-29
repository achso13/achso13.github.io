import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface NavbarProps {
  profile: ProfileData;
  onOpenContact: () => void;
}

const NAV_LINKS = [
  { href: '#architecture', label: 'Architecture' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar({ profile, onOpenContact }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#171717]/90 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#top"
          className="flex items-center gap-3 text-white transition-opacity hover:opacity-90"
        >
          <img
            src={profile.logoUrl}
            alt={profile.name}
            className="h-9 w-9 rounded-full object-contain"
          />
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-neutral-200">
            {profile.shortName}
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-300 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <button
            id="nav-contact-cta"
            type="button"
            onClick={onOpenContact}
            className="rounded-md bg-red-700 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-red-800"
          >
            Hire / Talk
          </button>
        </nav>

        <button
          id="nav-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="nav-mobile-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-white/10 bg-neutral-900/80 p-2 text-neutral-200 transition-colors hover:border-red-700 hover:text-white md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="nav-mobile-drawer"
          className="border-b border-white/10 bg-[#171717]/95 px-5 pb-6 pt-2 backdrop-blur-md md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-800 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenContact();
              }}
              className="mt-2 rounded-md bg-red-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-red-800"
            >
              Send Message
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
