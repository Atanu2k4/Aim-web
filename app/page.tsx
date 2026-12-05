"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { ArrowUpRightIcon, BentoGrid, Footer, Hero, HowItWorks, Navbar, Preview } from "@/components/landing/LandingSections";
import { landingTranslations, type LandingLocale } from "@/lib/landingTranslations";
import "./landing.css";

export default function HomePage() {
  const [locale, setLocale] = useState<LandingLocale>("en");
  const [scrolled, setScrolled] = useState(false);
  const t = landingTranslations[locale];

  useEffect(() => {
    const saved = window.localStorage.getItem("aim-landing-language");
    if (saved === "bn") window.setTimeout(() => setLocale("bn"), 0);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rafId = window.requestAnimationFrame(() => setScrolled(window.scrollY > 12));

    const revealTargets = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".landing .section-intro, .landing .bento-card, .landing .step, .landing .landing-cta"
      )
    );

    let observer: IntersectionObserver | null = null;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      revealTargets.forEach((el) => el.classList.add("is-revealed"));
    } else {
      revealTargets.forEach((el) => el.classList.add("reveal-ready"));
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
      revealTargets.forEach((el) => observer?.observe(el));
    }

    if (reducedMotion) {
      const onScroll = () => setScrolled(window.scrollY > 12);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", onScroll);
        observer?.disconnect();
      };
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      anchors: { offset: -88 },
    });

    const onLenisScroll = ({ scroll }: { scroll: number }) => {
      setScrolled(scroll > 12);
    };
    lenis.on("scroll", onLenisScroll);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem("aim-landing-language", locale);
  }, [locale]);
  return (
    <div className="landing" lang={locale}>
      <Navbar t={t.nav} locale={locale} setLocale={setLocale} scrolled={scrolled} />
      <main>
        <Hero t={t.hero} />
        <Preview t={t.preview} />
        <BentoGrid t={t.features} />
        <HowItWorks t={t.how} />
        <section className="landing-cta-wrap" aria-labelledby="landing-cta-title">
          <div className="landing-cta">
            <div className="landing-cta-inner">
              <h2 id="landing-cta-title">{t.cta.title}</h2>
              <p>{t.cta.description}</p>
              <a className="pill pill-light" href="/login"><span className="button-label">{t.cta.button}</span><span className="button-arrow"><ArrowUpRightIcon size={16} /></span></a>
            </div>
            <div className="cta-logo-art" aria-hidden="true">
              <div className="cta-logo-grid" />
              <div className="cta-logo-plate">
                <Image src="/HV_logo_TM_nobg.png" width={1762} height={1578} sizes="(max-width: 760px) 154px, 196px" alt="" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer t={t.footer} />
    </div>
  );
}
