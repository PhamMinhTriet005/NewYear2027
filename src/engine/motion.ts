import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

export interface MotionHandle {
  readonly scrollTo: (target: string | number) => void;
  readonly destroy: () => void;
}

/**
 * Silky 100% native-compositor scroll choreography (zero Lenis wheel-hijacking lag,
 * zero per-frame scrub clipPath repaints, pure GPU transform/opacity reveals).
 */
export function initObservatoryMotion(): MotionHandle {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scroll-progress');
  let progressRafPending = false;

  const updateScrollProgress = (): void => {
    progressRafPending = false;
    if (!progressBar) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const onScroll = (): void => {
    if (!progressRafPending) {
      progressRafPending = true;
      requestAnimationFrame(updateScrollProgress);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollProgress();

  if (!reducedMotion) {
    // 1. Lightweight GPU-only Desktop Brass Reticle Cursor (no width/margin layout thrash)
    const cursorEl = document.getElementById('brass-cursor');
    if (cursorEl && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let curX = -100;
      let curY = -100;
      let cursorInteractive = false;
      let cursorPending = false;

      const paintCursor = (): void => {
        cursorPending = false;
        const scale = cursorInteractive ? 1.48 : 1;
        cursorEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(${scale})`;
      };

      window.addEventListener(
        'pointermove',
        (e) => {
          curX = e.clientX;
          curY = e.clientY;
          const target = e.target as Element | null;
          cursorInteractive = Boolean(
            target?.closest('a, button, input, textarea, canvas, .museum-vitrine, summary'),
          );
          cursorEl.classList.add('is-visible');
          cursorEl.classList.toggle('is-interactive', cursorInteractive);
          if (!cursorPending) {
            cursorPending = true;
            requestAnimationFrame(paintCursor);
          }
        },
        { passive: true },
      );

      document.addEventListener('pointerleave', () => {
        cursorEl.classList.remove('is-visible');
      });
    }

    // 2. Sculpted SplitText entrance on Hero display headline (plays once after preloader unveils)
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) {
      try {
        const split = new SplitText(heroTitle, { type: 'lines,words' });
        gsap.from(split.words, {
          y: 22,
          opacity: 0,
          duration: 0.78,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      } catch {
        // Ignore gracefully
      }
    }

    // 3. Lightweight GPU-composited once-on-enter museum plate reveals (zero scrub jank!)
    const museumPlates = document.querySelectorAll<HTMLElement>('.museum-plate');
    museumPlates.forEach((plate, idx) => {
      gsap.from(plate, {
        y: 24,
        opacity: 0,
        duration: 0.68,
        delay: (idx % 3) * 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: plate,
          start: 'top 90%',
          once: true,
        },
      });
    });

    // 4. DrawSVG constellation trace on Act IV Winter Sky chart (plays once)
    const constellationPaths = document.querySelectorAll<SVGPathElement>('.draw-constellation');
    if (constellationPaths.length > 0) {
      gsap.fromTo(
        constellationPaths,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          duration: 1.35,
          stagger: 0.14,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#constellations-mount',
            start: 'top 84%',
            once: true,
          },
        },
      );
    }

    // 5. Crisp once-on-enter reveals for act headers
    document
      .querySelectorAll<HTMLElement>('.act-header, .folio-intro-grid, .belfry-header')
      .forEach((header) => {
        gsap.from(header, {
          y: 20,
          opacity: 0,
          duration: 0.62,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: header,
            start: 'top 88%',
            once: true,
          },
        });
      });
  }

  // Native smooth anchor scrolling cleanly offset for the fixed masthead
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      event.preventDefault();
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 62);
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  });

  return {
    scrollTo(target: string | number): void {
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior });
        return;
      }
      const el = document.querySelector<HTMLElement>(target);
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 62);
      window.scrollTo({ top, behavior });
    },
    destroy(): void {
      window.removeEventListener('scroll', onScroll);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    },
  };
}
