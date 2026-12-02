"use client";

import React, { useEffect, useRef } from "react";
import { Dock } from "./_portfolio/Dock";
import { Hero } from "./_portfolio/Hero";
import { Testimonials } from "./_portfolio/sections/Testimonials";
import { Process, Services } from "./_portfolio/sections/Services";
import { Projects } from "./_portfolio/sections/Projects";
import { Contact } from "./_portfolio/sections/Contact";
import { TESTIMONIALS } from "./_portfolio/content";
import { BootIntro } from "./_portfolio/BootIntro";
import "./_portfolio/terminal.css";

export default function PortfolioClient() {
  const bgGlowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // --------------------------------------------------------------------------
    // 1. DYNAMIC MOUSE RADIAL GLOW EFFECT
    // --------------------------------------------------------------------------
    const bgGlow = bgGlowRef.current;
    
    const handleMouseMoveGlow = (e: MouseEvent) => {
      if (bgGlow) {
        const x = e.clientX;
        const y = e.clientY;
        bgGlow.style.background = `radial-gradient(600px circle at ${x}px ${y}px, rgba(0, 173, 181, 0.06), transparent 80%)`;
      }
    };

    if (bgGlow && window.matchMedia("(hover: hover)").matches) {
      document.addEventListener("mousemove", handleMouseMoveGlow);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMoveGlow);
    };
  }, []);

  useEffect(() => {
    // --------------------------------------------------------------------------
    // 2. INTERSECTION OBSERVER (NAVIGATION SYNC & IN-VIEW ANIMATIONS)
    // --------------------------------------------------------------------------
    const sections = document.querySelectorAll(".content-section");
    const navItems = document.querySelectorAll(".nav-item");

    // Reveal as soon as a section's top reaches the lower 85% of the viewport. Threshold 0 on purpose:
    // a ratio threshold never fires for sections much taller than the viewport (Projetos on a 375×667 phone).
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -15% 0px", threshold: 0 });

    // Active dock item: the last section whose top passed 40% of the viewport (short sections broke a fixed band);
    // sections without a dock item light up the one they belong to (data-nav)
    let frame = 0;
    const syncNav = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let current: HTMLElement | undefined;
        sections.forEach((s) => {
          if (s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = s as HTMLElement;
        });
        const id = current ? current.dataset.nav ?? current.id : "home";
        navItems.forEach((item) => item.classList.toggle("active", item.getAttribute("data-section") === id));
      });
    };
    window.addEventListener("scroll", syncNav, { passive: true });
    syncNav();

    sections.forEach(section => revealObserver.observe(section));

    return () => {
      revealObserver.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncNav);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
      targetSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      history.pushState(null, "", `#${sectionId}`);
    }
  };

  return (
    <div className="term">
      <BootIntro />
      {/* Subtle Dynamic Background Glow */}
      <div className="bg-glow" ref={bgGlowRef} id="bgGlow"></div>

      <div className="app-container">
        <Dock onNavigate={handleNavClick} />

        {/* Right Content Area */}
        <main className="content-area">
          
          <section id="home" className="content-section">
            <Hero onNavigate={handleNavClick} />
          </section>

          <section id="projetos" className="content-section">
            <Projects />
          </section>

          <section id="servicos" className="content-section">
            <Services />
          </section>

          <section id="processo" className="content-section" data-nav="servicos">
            <Process />
          </section>

          {TESTIMONIALS.length > 0 && (
            <section id="depoimentos" className="content-section" data-nav="servicos">
              <Testimonials />
            </section>
          )}

          <section id="contatos" className="content-section">
            <Contact />
          </section>
        </main>
      </div>
    </div>
  );
}
