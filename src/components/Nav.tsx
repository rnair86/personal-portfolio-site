"use client";

import { useState } from "react";
import { profile } from "@/data/profile";

const links = [
  { href: "#about", label: "About" },
  { href: "#journey", label: "Journey" },
  { href: "#portfolio", label: "Projects" },
  { href: "#contact", label: "Contact" },
  { href: profile.linkedin, label: "LinkedIn" },
  { href: profile.github, label: "GitHub" },
];

const external = (href: string) =>
  href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" };

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg pt-[env(safe-area-inset-top,0px)]"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <nav className="section-pad mx-auto flex h-16 max-w-7xl items-center justify-between">
        <a href="#top" className="flex min-h-11 items-center font-display text-xl">
          {profile.name}
        </a>

        <div className="hidden gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...external(link.href)}
              className="text-sm font-medium tracking-wide text-ink-muted transition-colors hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="btn px-4 md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <ul id="mobile-menu" className="section-pad border-t border-line md:hidden">
          {links.map((link) => (
            <li key={link.label} className="border-b border-line last:border-b-0">
              <a
                href={link.href}
                {...external(link.href)}
                className="flex min-h-12 items-center font-medium active:text-accent"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
