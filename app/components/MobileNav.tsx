
"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";

export default function MobileNav() {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <div className="mobile-nav">
      <button
        className="mobile-menu-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>

      {open && (
        <>
          <div className="mobile-nav-overlay" onClick={closeMenu} />

          <nav className="mobile-nav-panel" aria-label="Mobile navigation">
            <Link href="#features" onClick={closeMenu}>
              Features
            </Link>
            <Link href="#screenshots" onClick={closeMenu}>
              App preview
            </Link>
            <Link href="/contact" onClick={closeMenu}>
              Contact Us
            </Link>
            <Link href="/privacy-policy" onClick={closeMenu}>
              Privacy Policy
            </Link>

            <Link
              className="mobile-nav-cta"
              href="#download"
              onClick={closeMenu}
            >
              Get the app <ArrowUpRight size={16} />
            </Link>
          </nav>
        </>
      )}
    </div>
  );
}
