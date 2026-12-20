"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SocialContent } from "../lib/content";

type NavigationLabels = { home: string; about: string; services: string; portfolio: string; testimonials: string; contact: string; cta: string; ctaHref: string };
type VisibleSections = { about: boolean; services: boolean; portfolio: boolean; testimonials: boolean; contact: boolean };

const defaultNavigation: NavigationLabels = {
  home: "Home",
  about: "How I work",
  services: "Services",
  portfolio: "Portfolio",
  testimonials: "Testimonials",
  contact: "Contact",
  cta: "Let's Work Together",
  ctaHref: "#contact"
};

export default function SiteHeader({ navigation = defaultNavigation, sections, socials }: { navigation?: NavigationLabels; sections?: VisibleSections; socials?: SocialContent }) {
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const sectionHref = (href: string) => pathname === "/" ? href : `/${href}`;
  const ctaHref = pathname !== "/" && navigation.ctaHref.startsWith("#")
    ? `/${navigation.ctaHref}`
    : navigation.ctaHref;
  const allNavItems = [
    { id: "home", icon: "home", label: navigation.home, href: sectionHref("#home") },
    { id: "about", icon: "layers", label: navigation.about, href: sectionHref("#about"), visible: sections?.about !== false },
    { id: "services", icon: "code", label: navigation.services, href: sectionHref("#services"), visible: sections?.services !== false },
    { id: "portfolio", icon: "briefcase", label: navigation.portfolio, href: sectionHref("#portfolio"), visible: sections?.portfolio !== false },
    { id: "testimonials", icon: "message", label: navigation.testimonials, href: sectionHref("#testimonials"), visible: sections?.testimonials !== false },
    { id: "contact", icon: "mail", label: navigation.contact, href: sectionHref("#contact"), visible: sections?.contact !== false }
  ];
  const navItems = allNavItems.filter((item) => item.visible !== false);
  const socialItems = socials
    ? [
        { name: "GitHub", href: socials.github, icon: "github" },
        { name: "LinkedIn", href: socials.linkedin, icon: "linkedin" },
        { name: "X", href: socials.x, icon: "x" },
        { name: "Instagram", href: socials.instagram, icon: "instagram" }
      ].filter((item) => item.href)
    : [];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const activeSection = pathname === "/"
    ? active
    : pathname.startsWith("/services/")
      ? "services"
      : pathname.startsWith("/projects")
        ? "portfolio"
        : "";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = ["#home", "#about", "#services", "#portfolio", "#testimonials", "#contact"]
      .map((href) => document.querySelector(href))
      .filter(Boolean) as Element[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeButton = drawerRef.current?.querySelector<HTMLButtonElement>(".sh-close");
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const focusFrame = window.requestAnimationFrame(() => closeButton?.focus());
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")
      ).filter((element) => element.tabIndex >= 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawerRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawerRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", closeOnDesktop);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      <style>{`
        .sh {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 120;
          padding: 1.35rem 0;
          background: transparent;
          border-bottom: 1px solid transparent;
          transition: background .35s ease, padding .35s ease, border-color .35s ease, backdrop-filter .35s ease;
        }
        .sh-scrolled {
          padding: 0.85rem 0;
          background: #080808cc;
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid #ffffff0f;
        }

        .sh-inner {
          width: min(calc(100% - 96px), 1616px);
          margin: 0 auto;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
        }

        .sh-brand {
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          font-size: 1.2rem;
          font-weight: 800;
          color: #fff;
          text-decoration: none;
          letter-spacing: -0.01em;
          transition: letter-spacing 0.3s ease, opacity 0.2s ease;
        }
        .sh-brand:hover { letter-spacing: 0.01em; opacity: .9; }
        .sh-brand span { color: #f5a623; margin-right: 0.35rem; }

        .sh-nav { display: flex; gap: 2.1rem; }
        .sh-nav a {
          position: relative;
          color: #bbb;
          text-decoration: none;
          font-size: 0.87rem;
          font-weight: 500;
          padding: 0.3rem 0;
          transition: color 0.25s ease;
        }
        .sh-nav a::after {
          content: "";
          position: absolute;
          left: 0; bottom: -3px;
          height: 2px; width: 0;
          background: #f5a623;
          border-radius: 2px;
          transition: width 0.3s ease;
        }
        .sh-nav a:hover { color: #fff; }
        .sh-nav a:hover::after { width: 100%; }
        .sh-nav a.active { color: #f5a623; }
        .sh-nav a.active::after { width: 100%; }

        .sh-cta {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 0.6rem 1.4rem;
          border: 1px solid #f5a623;
          color: #f5a623;
          font-size: 0.82rem;
          font-weight: 700;
          border-radius: 6px;
          text-decoration: none;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.25s ease;
        }
        .sh-cta::before {
          content: "";
          position: absolute; inset: 0;
          background: #f5a623;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
          z-index: 0;
        }
        .sh-cta span { position: relative; z-index: 1; transition: color 0.25s ease; }
        .sh-cta:hover { transform: translateY(-2px); box-shadow: 0 8px 22px #f5a62330; }
        .sh-cta:hover::before { transform: scaleX(1); }
        .sh-cta:hover span { color: #080808; }

        /* hamburger */
        .sh-toggle {
          display: none;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 44px; height: 44px;
          background: transparent;
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          cursor: pointer;
        }
        .sh-toggle span {
          display: block;
          width: 16px; height: 1.6px;
          background: #eee;
          border-radius: 2px;
          transition: transform 0.3s ease, opacity 0.3s ease;
        }
        .sh-toggle.open span:nth-child(1) { transform: translateY(6.6px) rotate(45deg); }
        .sh-toggle.open span:nth-child(2) { opacity: 0; }
        .sh-toggle.open span:nth-child(3) { transform: translateY(-6.6px) rotate(-45deg); }

        .sh-backdrop {
          position: fixed; inset: 0;
          border: 0;
          background: rgba(0, 0, 0, .72);
          backdrop-filter: blur(5px);
          -webkit-backdrop-filter: blur(5px);
          z-index: 125;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity 280ms ease, visibility 280ms ease;
        }
        .sh-backdrop.open { opacity: 1; visibility: visible; pointer-events: auto; }

        .sh-mobile {
          position: fixed;
          top: 0; right: 0;
          height: 100vh;
          height: 100dvh;
          width: min(90vw, 480px);
          padding: calc(28px + env(safe-area-inset-top, 0px)) 26px calc(24px + env(safe-area-inset-bottom, 0px));
          border: 1px solid rgba(255, 255, 255, .10);
          border-right: 0;
          border-radius: 24px 0 0 24px;
          background:
            radial-gradient(ellipse at 100% 0%, rgba(255, 196, 0, .11), transparent 34%),
            radial-gradient(ellipse at 100% 100%, rgba(255, 196, 0, .07), transparent 32%),
            linear-gradient(160deg, #10100f 0%, #090909 50%, #0c0c0b 100%);
          box-shadow: -24px 0 80px rgba(0, 0, 0, .48);
          z-index: 130;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          transform: translateX(100%);
          visibility: hidden;
          transition: transform 360ms cubic-bezier(.22,.75,.22,1), visibility 360ms;
        }
        .sh-mobile.open { transform: translateX(0); visibility: visible; }

        .sh-mobile-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
        }
        .sh-mobile-brand {
          margin: 0;
          color: #fff;
          font-size: clamp(24px, 6vw, 30px);
          font-weight: 780;
          letter-spacing: -.045em;
          line-height: 1.15;
        }
        .sh-mobile-brand span { color: #ffc400; }
        .sh-mobile-subtitle {
          margin: 7px 0 0;
          color: #a0a0a0;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: .01em;
        }
        .sh-close {
          width: 48px;
          height: 48px;
          flex: 0 0 48px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255, 255, 255, .12);
          border-radius: 14px;
          background: rgba(255, 255, 255, .025);
          color: #f5f5f5;
          cursor: pointer;
          transition: border-color 220ms ease, background 220ms ease, transform 220ms ease;
        }
        .sh-close svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
        .sh-close:hover { border-color: rgba(255, 196, 0, .45); background: rgba(255, 196, 0, .07); transform: rotate(4deg); }
        .sh-mobile-nav {
          display: flex;
          flex-direction: column;
          margin-top: clamp(34px, 7vh, 58px);
        }
        .sh-mobile-nav a {
          position: relative;
          display: flex;
          min-height: 64px;
          align-items: center;
          gap: 18px;
          padding: 0 12px;
          border-bottom: 1px solid rgba(255, 255, 255, .075);
          border-radius: 0;
          color: #e8e8e8;
          font-size: 18px;
          font-weight: 620;
          letter-spacing: -.015em;
          text-decoration: none;
          transition: background 220ms ease, color 220ms ease, border-radius 220ms ease, transform 220ms ease;
        }
        .sh-mobile-nav a::before {
          position: absolute;
          top: 8px; bottom: 8px; left: 0;
          width: 3px;
          border-radius: 0 4px 4px 0;
          background: #ffc400;
          content: "";
          opacity: 0;
          transform: scaleY(.5);
          transition: opacity 220ms ease, transform 220ms ease;
        }
        .sh-mobile-nav a.active {
          min-height: 64px;
          margin: 0 0 4px;
          border: 1px solid rgba(255, 196, 0, .16);
          border-radius: 16px;
          background: linear-gradient(100deg, rgba(255, 196, 0, .12), rgba(255, 196, 0, .035));
          color: #ffc400;
        }
        .sh-mobile-nav a:active { transform: scale(.99); background: rgba(255, 196, 0, .08); }
        .sh-mobile-nav a.active::before { opacity: 1; transform: scaleY(1); }
        .sh-mobile-nav-icon { width: 24px; height: 24px; flex: 0 0 24px; color: #d6d6d6; transition: color 220ms ease, transform 220ms ease; }
        .sh-mobile-nav-icon svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .sh-mobile-nav a.active .sh-mobile-nav-icon { color: #ffc400; }
        .sh-mobile-nav a:hover { border-radius: 14px; background: rgba(255, 255, 255, .035); color: #fff; }
        .sh-mobile-nav a:hover .sh-mobile-nav-icon { color: #ffc400; transform: translateX(2px); }
        .sh-mobile-nav-label { flex: 1; }
        .sh-mobile-chevron { width: 18px; height: 18px; color: #898989; transition: transform 220ms ease, color 220ms ease; }
        .sh-mobile-chevron svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .sh-mobile-nav a.active .sh-mobile-chevron { color: #ffc400; }
        .sh-mobile-nav a:hover .sh-mobile-chevron { color: #ffc400; transform: translateX(3px); }
        .sh-mobile-nav a:focus-visible,
        .sh-close:focus-visible,
        .sh-mobile-cta:focus-visible,
        .sh-social-link:focus-visible {
          outline: 2px solid #ffc400;
          outline-offset: 3px;
        }

        .sh-mobile-cta {
          min-height: 68px;
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 28px;
          padding: 0 19px;
          border: 1px solid #e8b300;
          background: #ffc400;
          color: #080808;
          font-weight: 750;
          font-size: 16px;
          letter-spacing: -.015em;
          border-radius: 16px;
          text-decoration: none;
          box-shadow: 0 10px 24px rgba(255, 196, 0, .10);
          transition: transform 220ms ease, box-shadow 220ms ease, background 220ms ease;
        }
        .sh-mobile-cta svg { width: 22px; height: 22px; flex: 0 0 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .sh-mobile-cta-label { flex: 1; text-align: center; }
        .sh-mobile-cta:hover { transform: translateY(-2px); background: #ffd43a; box-shadow: 0 14px 28px rgba(255, 196, 0, .16); }
        .sh-mobile-cta:active { transform: scale(.99); }
        .sh-mobile-socials { margin-top: auto; padding-top: 28px; }
        .sh-mobile-socials-title { margin: 0 0 16px 2px; color: #a0a0a0; font-size: 15px; font-weight: 560; }
        .sh-mobile-social-links { display: flex; flex-wrap: wrap; gap: 12px; }
        .sh-social-link {
          width: 56px;
          height: 56px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255, 255, 255, .10);
          border-radius: 14px;
          background: rgba(255, 255, 255, .025);
          color: #d8d8d8;
          transition: transform 220ms ease, border-color 220ms ease, background 220ms ease, color 220ms ease;
        }
        .sh-social-link svg { width: 23px; height: 23px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .sh-social-link:hover { transform: translateY(-3px); border-color: rgba(255, 196, 0, .4); background: rgba(255, 196, 0, .06); color: #ffc400; }
        .sh-social-link:active { transform: scale(.96); }

        @media (max-width: 1023px) {
          .sh { position:absolute; background:transparent; border:0; backdrop-filter:none; }
          .sh-inner { width: calc(100% - 32px); }
          .sh-nav { display: none; }
          .sh-cta { display: none; }
          .sh-toggle { display: flex; }
        }
        @media (min-width: 901px) and (max-width: 1023px) {
          .sh { position: fixed; }
        }
        @media (min-width: 1024px) and (max-width: 1100px) {
          .sh-inner { width: calc(100% - 48px); gap: 1.25rem; }
          .sh-nav { gap: 1.2rem; }
          .sh-nav a { font-size: .8rem; }
          .sh-cta { padding-inline: 1rem; }
        }
        @media (max-width: 900px) and (max-height: 600px) {
          .sh-mobile { padding-top: max(20px, env(safe-area-inset-top, 0px)); }
        }
        @media (min-width: 1024px) {
          .sh-mobile, .sh-backdrop { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sh, .sh-mobile, .sh-backdrop, .sh-nav a::after, .sh-toggle span,
          .sh-mobile-nav a, .sh-mobile-nav a::before, .sh-mobile-nav-icon, .sh-mobile-cta,
          .sh-close, .sh-social-link, .sh-mobile-chevron, .sh-cta::before {
            transition: none !important;
          }
        }
      `}</style>

      <header className={`sh ${scrolled ? "sh-scrolled" : ""}`} data-header>
        <div className="sh-inner">
          <a className="sh-brand" href={sectionHref("#home")} aria-label="Deepak Sharma home">
            <span>Deepak</span> Sharma
          </a>

          <nav className="sh-nav" aria-label="Primary">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={activeSection === item.id ? "active" : ""}
                aria-current={activeSection === item.id ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a className="sh-cta" href={ctaHref}>
            <span>{navigation.cta}</span>
          </a>

          <button
            className={`sh-toggle ${menuOpen ? "open" : ""}`}
            type="button"
            ref={menuButtonRef}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      <div className={`sh-backdrop ${menuOpen ? "open" : ""}`} aria-hidden="true" onClick={() => setMenuOpen(false)} />

      <div
        id="mobile-navigation"
        ref={drawerRef}
        className={`sh-mobile ${menuOpen ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <div className="sh-mobile-header">
          <div>
            <p className="sh-mobile-brand"><span>Deepak</span> Sharma</p>
            <p className="sh-mobile-subtitle">Software Engineer · India</p>
          </div>
          <button
            className="sh-close"
            type="button"
            aria-label="Close navigation"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <nav className="sh-mobile-nav" aria-label="Mobile">
          {navItems.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              tabIndex={menuOpen ? 0 : -1}
              className={activeSection === item.id ? "active" : ""}
              aria-current={activeSection === item.id ? "page" : undefined}
              onClick={() => {
                setActive(item.id);
                setMenuOpen(false);
              }}
            >
              <span className="sh-mobile-nav-icon"><NavIcon name={item.icon} /></span>
              <span className="sh-mobile-nav-label">{item.label}</span>
              <span className="sh-mobile-chevron"><ChevronIcon /></span>
            </a>
          ))}
        </nav>
        <a className="sh-mobile-cta" href={ctaHref} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
          <SendIcon />
          <span className="sh-mobile-cta-label">{navigation.cta}</span>
          <ArrowIcon />
        </a>
        {socialItems.length ? (
          <div className="sh-mobile-socials">
            <p className="sh-mobile-socials-title">Connect with me</p>
            <div className="sh-mobile-social-links">
              {socialItems.map((item) => (
                <a
                  className="sh-social-link"
                  href={item.href}
                  key={item.name}
                  aria-label={item.name}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={menuOpen ? 0 : -1}
                >
                  <SocialIcon name={item.icon} />
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}

function NavIcon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };

  if (name === "home") {
    return <svg viewBox="0 0 24 24" {...common}><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></svg>;
  }
  if (name === "layers") {
    return <svg viewBox="0 0 24 24" {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
  }
  if (name === "code") {
    return <svg viewBox="0 0 24 24" {...common}><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></svg>;
  }
  if (name === "briefcase") {
    return <svg viewBox="0 0 24 24" {...common}><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>;
  }
  if (name === "message") {
    return <svg viewBox="0 0 24 24" {...common}><path d="M20 11.5a8 8 0 0 1-8 8 8.6 8.6 0 0 1-3.6-.8L4 20l1.2-3.7A7.7 7.7 0 0 1 4 11.5a8 8 0 0 1 16 0Z" /><path d="M9 10h.01M15 10h.01M9 14c1.7 1.5 4.3 1.5 6 0" /></svg>;
  }
  return <svg viewBox="0 0 24 24" {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
}

function ChevronIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>;
}

function SendIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>;
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;
}

function SocialIcon({ name }: { name: string }) {
  if (name === "github") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 19.5c-4.1 1.2-4.1-2.2-5.8-2.8m11.6 5v-3.1a2.7 2.7 0 0 0-.8-2.1c2.8-.3 5.7-1.4 5.7-6.2a4.8 4.8 0 0 0-1.3-3.3 4.4 4.4 0 0 0-.1-3.3s-1.1-.4-3.6 1.3a12.4 12.4 0 0 0-6.5 0C5 3.3 3.9 3.7 3.9 3.7a4.4 4.4 0 0 0-.1 3.3 4.8 4.8 0 0 0-1.3 3.3c0 4.8 2.9 5.9 5.7 6.2a2.7 2.7 0 0 0-.8 2.1v3.1" /></svg>;
  }
  if (name === "linkedin") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5v.1M10 19v-6c0-2 1.2-3.4 3.1-3.4s3.1 1.4 3.1 3.4v6M10 10v9M3 3h18v18H3z" /></svg>;
  }
  if (name === "x") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h4.5l11.5 18h-4.5L4 3ZM20 3 4 21M8.2 3H4l11.8 18H20" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></svg>;
}
