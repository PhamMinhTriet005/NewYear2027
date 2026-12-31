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
 * Coordinates GSAP 3.15 (SplitText, DrawSVGPlugin, ScrollTrigger), Lenis smooth scroll,
 * scroll-scrubbed astrolabe rotation, clip-path museum plate reveals, and desktop brass reticle cursor.
 */
export function initObservatoryMotion(): MotionHandle {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scroll-progress');
  let lenis: Lenis | null = null;
  let tickFn: ((time: number) => void) | null = null;

  const updateScrollProgress = (): void => {
    if (!progressBar) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    progressBar.style.width = `${pct.toFixed(2)}%`;
  };

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if (!reducedMotion) {
    lenis = new Lenis({
      duration: 1.08,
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

    // 1. Desktop Brass Reticle Cursor
    const cursorEl = document.getElementById('brass-cursor');
    if (cursorEl && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const moveX = gsap.quickTo(cursorEl, 'x', { duration: 0.24, ease: 'power3.out' });
      const moveY = gsap.quickTo(cursorEl, 'y', { duration: 0.24, ease: 'power3.out' });
      window.addEventListener('pointermove', (e) => {
        cursorEl.classList.add('is-visible');
        moveX(e.clientX);
        moveY(e.clientY);
        const target = e.target as Element | null;
        const interactive = Boolean(
          target?.closest('a, button, input, textarea, canvas, .museum-vitrine, summary'),
        );
        cursorEl.classList.toggle('is-interactive', interactive);
      });
      document.addEventListener('pointerleave', () => {
        cursorEl.classList.remove('is-visible');
      });
    }

    // 2. Sculpted SplitText entrance on Hero display headline
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) {
      try {
        const split = new SplitText(heroTitle, { type: 'lines,words' });
        gsap.from(split.words, {
          y: 26,
          opacity: 0,
          duration: 0.9,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      } catch {
        // Ignore if SplitText cannot split prior to layout
      }
    }

    // 3. Scroll-scrubbed astrolabe halo rotation behind Act I regulator
    const halo = document.getElementById('astrolabe-halo');
    if (halo) {
      gsap.to(halo, {
        rotation: 55,
        ease: 'none',
        scrollTrigger: {
          trigger: '#act-overture',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    }

    // 4. Asymmetric Museum Plate clip-path curtain reveals + gentle parallax drift
    const museumPlates = document.querySelectorAll<HTMLElement>('.museum-plate');
    museumPlates.forEach((plate, idx) => {
      const frame = plate.querySelector<HTMLElement>('.museum-plate-frame');
      if (frame) {
        gsap.fromTo(
          frame,
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.3 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'clipPath,opacity',
            scrollTrigger: {
              trigger: plate,
              start: 'top 86%',
              once: true,
            },
          },
        );
      }

      const drift = idx % 2 === 0 ? -18 : 18;
      gsap.to(plate, {
        y: drift,
        ease: 'none',
        scrollTrigger: {
          trigger: '#act-pyrotechnics',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    });

    // 5. DrawSVG constellation trace on Act IV Winter Sky chart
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

    // 6. Editorial section headers entrance
    document
      .querySelectorAll<HTMLElement>('.act-header, .folio-intro-grid, .belfry-header')
      .forEach((header) => {
        gsap.from(header, {
          y: 24,
          opacity: 0,
          duration: 0.75,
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

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -62 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  return {
    scrollTo(target: string | number): void {
      if (lenis) {
        lenis.scrollTo(target, { offset: -62 });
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
      if (tickFn) gsap.ticker.remove(tickFn);
      lenis?.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    },
  };
}
