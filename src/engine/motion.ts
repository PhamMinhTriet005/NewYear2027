import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

export interface MotionHandle {
  readonly scrollTo: (target: string | number) => void;
  readonly destroy: () => void;
}

/**
 * Coordinates GSAP 3.15 (SplitText, DrawSVGPlugin, ScrollTrigger) and Lenis smooth scroll
 * with automatic fallback under prefers-reduced-motion: reduce.
 */
export function initObservatoryMotion(): MotionHandle {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scroll-progress');
  let lenis: Lenis | null = null;
  let tickFn: ((time: number) => void) | null = null;

  const updateScrollProgress = (): void => {
    if (!progressBar) {
      return;
    }
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    progressBar.style.width = `${pct.toFixed(2)}%`;
  };

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if (!reducedMotion) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      updateScrollProgress();
    });

    tickFn = (time: number): void => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickFn);
    gsap.ticker.lagSmoothing(0);

    // Subtle hero display typography reveal
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) {
      try {
        const split = new SplitText(heroTitle, { type: 'lines,words' });
        gsap.from(split.words, {
          y: 20,
          opacity: 0,
          duration: 0.85,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      } catch {
        // Fallback silently if fonts are not yet ready
      }
    }

    // DrawSVG constellation trace on scroll into Act IV
    const constellationPaths = document.querySelectorAll<SVGPathElement>('.draw-constellation');
    if (constellationPaths.length > 0) {
      gsap.fromTo(
        constellationPaths,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          duration: 1.5,
          stagger: 0.18,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#constellations-mount',
            start: 'top 82%',
            once: true,
          },
        },
      );
    }

    // Subtle entrance on editorial headers
    const actHeaders = document.querySelectorAll<HTMLElement>('.act-header');
    actHeaders.forEach((header) => {
      gsap.from(header, {
        y: 24,
        opacity: 0,
        duration: 0.72,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: header,
          start: 'top 86%',
          once: true,
        },
      });
    });
  }

  // Wire smooth in-page anchor navigation cleanly
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') {
        return;
      }
      const target = document.querySelector<HTMLElement>(href);
      if (!target) {
        return;
      }
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -64 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  return {
    scrollTo(target: string | number): void {
      if (lenis) {
        lenis.scrollTo(target, { offset: -64 });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
      } else {
        document.querySelector<HTMLElement>(target)?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    destroy(): void {
      window.removeEventListener('scroll', updateScrollProgress);
      if (tickFn) {
        gsap.ticker.remove(tickFn);
      }
      lenis?.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    },
  };
}
