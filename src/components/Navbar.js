"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  if (pathname === "/studio" || pathname.startsWith("/studio/")) return null;
  return (
    <header className="document-header portfolio-header !mx-[20%] !w-[60%]">
      <a className="skip-link" href="#top">
        Skip to content
      </a>
      <Link
        className="portfolio-logo font-[var(--font-heading)] text-[32px] leading-none tracking-[-.06em] no-underline text-[var(--ink)]"
        href="/"
      >
        May Aung
      </Link>
      <nav aria-label="Page sections">
        <Link href="/#experiments">Work</Link>
        <Link href="/#about">About</Link>
        <Link href="/#journey">Journey</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <div className="header-actions flex items-center gap-3">
        <ThemeToggle />
        <a
          className="resume-pill"
          href="/MayAung_resume.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Résumé ↗
        </a>
      </div>
    </header>
  );
}
