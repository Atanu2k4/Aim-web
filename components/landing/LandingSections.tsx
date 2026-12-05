"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BatteryLow, Check, ChevronDown, Download, Globe, Mail, MapPin, Menu, Radio, X } from "lucide-react";
import { landingBrand, landingTranslations, type LandingLocale } from "@/lib/landingTranslations";

export function ArrowUpRightIcon({ size = 16 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
      <path d="M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z" />
    </svg>
  );
}

function PlantIcon({ size = 26 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
      <path d="M247.63,47.89a8,8,0,0,0-7.52-7.52c-51.76-3-93.32,12.74-111.18,42.22-11.8,19.49-11.78,43.16-.16,65.74a71.34,71.34,0,0,0-14.17,27L98.33,159c7.82-16.33,7.52-33.35-1-47.49-13.2-21.79-43.67-33.47-81.5-31.25a8,8,0,0,0-7.52,7.52c-2.23,37.83,9.46,68.3,31.25,81.5A45.82,45.82,0,0,0,63.44,176,54.58,54.58,0,0,0,87,170.33l25,25V224a8,8,0,0,0,16,0V194.51a55.61,55.61,0,0,1,12.27-35,73.91,73.91,0,0,0,33.31,8.4,60.9,60.9,0,0,0,31.83-8.86C234.89,141.21,250.67,99.65,247.63,47.89ZM47.81,155.6C32.47,146.31,23.79,124.32,24,96c28.32-.24,50.31,8.47,59.6,23.81,4.85,8,5.64,17.33,2.46,26.94L61.65,122.34a8,8,0,0,0-11.31,11.31l24.41,24.41C65.14,161.24,55.82,160.45,47.81,155.6Zm149.31-10.22c-13.4,8.11-29.15,8.73-45.15,2l53.69-53.7a8,8,0,0,0-11.31-11.31L140.65,136c-6.76-16-6.15-31.76,2-45.15,13.94-23,47-35.82,89.33-34.83C232.94,98.34,220.14,131.44,197.12,145.38Z" />
    </svg>
  );
}

function BroadcastIcon({ size = 26 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
      <path d="M128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,152Zm73.71,7.14a80,80,0,0,1-14.08,22.2,8,8,0,0,1-11.92-10.67,63.95,63.95,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67,80.08,80.08,0,0,1,14.08,84.47ZM69,103.09a64,64,0,0,0,11.26,67.58,8,8,0,0,1-11.92,10.67,79.93,79.93,0,0,1,0-106.67A8,8,0,1,1,80.29,85.34,63.77,63.77,0,0,0,69,103.09ZM248,128a119.58,119.58,0,0,1-34.29,84,8,8,0,1,1-11.42-11.2,103.9,103.9,0,0,0,0-145.56A8,8,0,1,1,213.71,44,119.58,119.58,0,0,1,248,128ZM53.71,200.78A8,8,0,1,1,42.29,212a119.87,119.87,0,0,1,0-168,8,8,0,1,1,11.42,11.2,103.9,103.9,0,0,0,0,145.56Z" />
    </svg>
  );
}

type Copy = typeof landingTranslations.en;
type Localized<T extends keyof Copy> = Copy[T] | typeof landingTranslations.bn[T];

function Brand() {
  const goHome = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname !== "/") return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return <Link className="landing-brand" href="/" onClick={goHome} aria-label={`${landingBrand.fullName} home`}><Image className="landing-brand-logo" src="/HV_logo_TM_nobg.png" width={42} height={42} alt="" priority /><span className="brand-name">{landingBrand.name}<span className="brand-divider" /> <small>{landingBrand.byline}</small></span></Link>;
}

function LanguageDropdown({ locale, onSelect, label }: { locale: LandingLocale; onSelect: (next: LandingLocale) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const options: { value: LandingLocale; label: string }[] = [
    { value: "en", label: "English" },
    { value: "bn", label: "বাংলা" },
  ];

  return (
    <div className="lang-dropdown" ref={wrapRef}>
      <button
        type="button"
        className={`lang-trigger${open ? " is-open" : ""}`}
        aria-label={label || "Language"}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Globe size={14} aria-hidden="true" />
        <span>{locale === "en" ? "English" : "বাংলা"}</span>
        <ChevronDown size={13} className="lang-chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="lang-menu" role="listbox" aria-label={label || "Language"}>
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={locale === opt.value}
              className={`lang-option${locale === opt.value ? " is-selected" : ""}`}
              onClick={() => {
                onSelect(opt.value);
                setOpen(false);
              }}
            >
              <span>{opt.label}</span>
              {locale === opt.value && <Check size={14} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Navbar({ t, locale, setLocale, scrolled }: { t: Localized<"nav">; locale: LandingLocale; setLocale: (locale: LandingLocale) => void; scrolled: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const switchLocale = (next: LandingLocale) => { setLocale(next); setMenuOpen(false); };
  return <header className={`landing-header${scrolled ? " is-scrolled" : ""}`} id="top">
    <nav className="landing-nav" aria-label={t.mainLabel}>
      <Brand />
      <div className="nav-center"><a href="#features">{t.features}</a><a href="#how-it-works">{t.how}</a><a href="#support">{t.support}</a></div>
      <div className="nav-actions"><LanguageDropdown locale={locale} onSelect={switchLocale} label={t.languageLabel} /><a className="nav-signin" href="/login"><span>{t.signIn}</span></a></div>
      <a className="mobile-signin" href="/login"><span>{t.signIn}</span></a>
      <button className="mobile-menu-button" type="button" aria-label={menuOpen ? t.closeMenu : t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
    </nav>
    {menuOpen && <div className="mobile-menu"><a href="#features" onClick={() => setMenuOpen(false)}>{t.features}</a><a href="#how-it-works" onClick={() => setMenuOpen(false)}>{t.how}</a><a href="#support" onClick={() => setMenuOpen(false)}>{t.support}</a><div className="mobile-menu-bottom"><LanguageDropdown locale={locale} onSelect={switchLocale} label={t.languageLabel} /></div></div>}
  </header>;
}

function HeroProduct() {
  return <div className="hero-doodles"><div className="hero-probe-sticker"><Image src="/aim-probe-cutout.png" width={1040} height={1413} sizes="(max-width: 900px) 225px, 280px" alt="AIM field probe with a white hexagonal sensor head, two displays, and a ground stem" priority /></div></div>;
}

export function Hero({ t }: { t: Localized<"hero"> }) {
  return <section className="landing-hero" aria-labelledby="hero-title"><div className="hero-halftone" aria-hidden="true" /><div className="hero-copy"><h1 id="hero-title">{t.title}</h1><p>{t.description}</p><div className="hero-actions"><a className="pill pill-dark" href="/login"><span className="button-label">{t.primary}</span><span className="button-arrow"><ArrowUpRightIcon size={16} /></span></a><a className="pill pill-outline" href="https://www.harit-vikas.com/contact">{t.secondary}</a></div></div><HeroProduct /><a className="hero-scroll" href="#dashboard">{t.scroll}<ChevronDown size={16} aria-hidden="true" /></a></section>;
}

export function Preview({ t }: { t: Localized<"preview"> }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const themeSwitch = (className: string) => <div className={className} role="group" aria-label={t.themeLabel}><button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>{t.themeLight}</button><button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>{t.themeDark}</button></div>;
  return <section className="preview-section" id="dashboard" aria-labelledby="preview-title">
    <div className="dashboard-stage">
      <div className="browser-frame screenshot-frame">
        <div className="browser-top"><div className="browser-dots" aria-hidden="true"><i /><i /><i /></div><span className="browser-url">{t.browserBar}</span>{themeSwitch("preview-theme-switch")}</div>
        <Image className="dashboard-screenshot" src={theme === "light" ? "/aim-dashboard-light.webp" : "/aim-dashboard-dark.webp"} width={1732} height={908} sizes="(max-width: 480px) 900px, (max-width: 700px) 700px, (max-width: 1020px) 100vw, 1020px" alt={theme === "light" ? t.imageLightAlt : t.imageDarkAlt} priority />
      </div>
      {themeSwitch("preview-theme-switch preview-theme-switch-mobile")}
      <div className="dashboard-fade" />
    </div>
    <div className="section-intro"><span className="eyebrow"><span className="eyebrow-dot" />{t.caption}</span><h2 id="preview-title">{t.title}</h2><p>{t.description}</p><span className="preview-disclaimer">{t.demo}</span></div>
  </section>;
}

function FeatureVisual({ index, t }: { index: number; t: Localized<"features"> }) {
  if (index === 0) return <div className="visual-metrics">{["42.5%", "26.4°C", "6.85", "1.42"].map((value, i) => <div key={value}><span>{t.metricLabels[i]}</span><strong>{value}</strong><span className="visual-mini-line" /></div>)}</div>;
  if (index === 1) return <div className="visual-npk">{[65, 42, 81].map((height, i) => <div key={i}><span className="npk-bar-wrap"><span style={{ height: `${height}%` }} /></span><strong>{["N", "P", "K"][i]}</strong><small>{t.nutrientLabels[i]}</small></div>)}</div>;
  if (index === 2) return <div className="visual-map"><svg className="field-map-drawing" viewBox="0 0 700 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="700" height="230" fill="#e6edde" /><path d="M0 0h240l-47 96-193 19Z" fill="#cbdcba" /><path d="M246 0h264l-104 112-217-12Z" fill="#b7d2aa" /><path d="M515 0h185v122l-292-7Z" fill="#d3e3c4" /><path d="M0 120l190-15 214 16-86 109H0Z" fill="#aeca9c" /><path d="M412 121l288 6v103H323Z" fill="#c4dab3" /><path d="M0 119l191-16 214 16 295 7M242 0l-52 103M510 0L405 119M321 230l84-111" fill="none" stroke="#f8faf4" strokeWidth="7" /><path d="M-24 210C161 146 314 169 470 86 556 41 626 46 724 17" fill="none" stroke="#dfd1b0" strokeWidth="24" /><path d="M-24 210C161 146 314 169 470 86 556 41 626 46 724 17" fill="none" stroke="#f9f5e9" strokeWidth="3" strokeDasharray="8 11" /><path d="M272 27l188 15-40 101-178-19Z" fill="none" stroke="#5f9b71" strokeWidth="3" strokeDasharray="8 6" /></svg><span className="feature-map-pin"><MapPin size={23} fill="currentColor" /></span><span className="map-coordinate">{t.mapLabel}</span><span className="map-online"><span className="online-dot" />{t.online}</span></div>;
  if (index === 3) return <div className="visual-trend"><div className="trend-tabs"><span>{t.trendDay}</span><span>{t.trendMonth}</span><span>{t.trendYear}</span></div><svg viewBox="0 0 480 155" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110 C35 112 60 96 88 105 S145 78 180 90 S235 53 275 68 S340 50 375 63 S440 24 480 38" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><path d="M0 110 C35 112 60 96 88 105 S145 78 180 90 S235 53 275 68 S340 50 375 63 S440 24 480 38 L480 155 L0 155 Z" fill="currentColor" opacity=".08" /></svg><div className="trend-ticks"><i /><i /><i /><i /><i /></div></div>;
  if (index === 4) return <div className="visual-health"><div className="health-main"><span>{t.battery}</span><strong>18<small>%</small></strong><div className="battery-track"><span /></div></div><span className="health-chip amber"><BatteryLow size={16} />{t.lowBatt}</span><span className="health-chip rose"><Radio size={16} />{t.noSignal}</span></div>;
  return <div className="visual-data"><div className="csv-sheet"><span className="csv-corner" /><span className="csv-icon">CSV</span><span className="csv-lines"><i /><i /><i /></span></div><span className="export-chip"><Download size={16} />{t.export}</span><span className="data-language">EN <span>/</span> বাংলা</span></div>;
}

export function BentoGrid({ t }: { t: Localized<"features"> }) {
  return <section className="features-section" id="features" aria-labelledby="features-title"><div className="section-intro"><span className="eyebrow"><span className="eyebrow-dot" />{t.eyebrow}</span><h2 id="features-title">{t.title}</h2><p>{t.description}</p></div><div className="bento-grid">{t.cards.map((card, i) => <article className={`bento-card bento-${i}`} key={i}><div className="bento-visual"><FeatureVisual index={i} t={t} /></div><div className="bento-copy"><h3>{card.title}</h3><p>{card.description}</p></div></article>)}</div></section>;
}

export function HowItWorks({ t }: { t: Localized<"how"> }) {
  return <section className="how-section" id="how-it-works" aria-labelledby="how-title"><div className="section-intro"><span className="eyebrow"><span className="eyebrow-dot" />{t.eyebrow}</span><h2 id="how-title">{t.title}</h2></div><div className="steps"><span className="steps-track" aria-hidden="true" />{t.steps.map((step, i) => <div className="step" key={i}><div className="step-number">0{i + 1}</div><div className="step-icon">{i === 0 ? <PlantIcon size={26} /> : i === 1 ? <BroadcastIcon size={26} /> : <Check size={26} />}</div><h3>{step.title}</h3><p>{step.description}</p></div>)}</div></section>;
}

export function Footer({ t }: { t: Localized<"footer"> }) {
  return <footer className="landing-footer" id="support"><div className="footer-content"><div className="footer-top"><div className="footer-brand-block"><Brand /><p>{t.tagline}</p><div className="footer-social" aria-label={t.social}><a href="https://www.harit-vikas.com/contact" aria-label={t.contactLabel}><Mail size={16} aria-hidden="true" /></a><a href="https://in.linkedin.com/company/harit-vikas" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><span aria-hidden="true">in</span></a></div><div className="footer-status"><span className="online-dot" />{t.status}</div></div><div className="footer-links"><div><h3>{t.product}</h3><a href="#how-it-works">{t.how}</a><a href="#features">{t.features}</a><a href="#dashboard">{t.dashboard}</a></div><div><h3>{t.company}</h3><a href="https://www.harit-vikas.com/about-us" target="_blank" rel="noopener noreferrer">{t.about}</a><a href="https://www.harit-vikas.com/contact">{t.contact}</a></div><div><h3>{t.legal}</h3><a href="mailto:info@harit-vikas.com?subject=Privacy%20Policy%20Request" target="_blank" rel="noopener noreferrer">{t.privacy}</a><a href="mailto:info@harit-vikas.com?subject=Terms%20of%20Service%20Request" target="_blank" rel="noopener noreferrer">{t.terms}</a></div></div></div><div className="footer-bottom"><span>{t.copyright}</span><div><a href="/login">{t.login}</a><a href="/login">{t.dashboardLink}</a></div></div></div><div className="footer-landscape" aria-hidden="true"><Image src="/rice-fields-footer.webp" alt="" fill sizes="100vw" /></div></footer>;
}
