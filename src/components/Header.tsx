"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Merge PDF" },
  { href: "/split", label: "Split PDF" },
  { href: "/edit", label: "Edit PDF" },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-0.5 text-xl font-bold tracking-tight">
      <span className="text-foreground">P</span>
      <span className="relative mx-0.5 flex h-7 w-7 items-center justify-center rounded-md bg-accent text-white">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2 5 5h-5V4zM8 12h8v2H8v-2zm0 4h5v2H8v-2z" />
        </svg>
      </span>
      <span className="text-foreground">DF</span>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="flex items-center gap-4 md:gap-6">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-semibold tracking-wider transition-colors ${
                  active ? "text-accent" : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {item.label.toUpperCase()}
              </Link>
            );
          })}
        </nav>

        <div className="w-[72px]" aria-hidden="true" />
      </div>
    </header>
  );
}
