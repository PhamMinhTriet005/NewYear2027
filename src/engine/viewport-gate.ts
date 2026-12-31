export interface VisibilityGateHandle {
  readonly isActive: () => boolean;
  readonly destroy: () => void;
}

/**
 * Combines IntersectionObserver (with generous pre-entry margin) and Page Visibility
 * so off-screen canvases and animation loops consume zero CPU/GPU while scrolling.
 */
export function observeElementVisibility(
  element: Element,
  onChange: (active: boolean) => void,
  rootMargin = '140px 0px',
): VisibilityGateHandle {
  let inViewport = true;
  let tabVisible = typeof document === 'undefined' ? true : !document.hidden;
  let lastActive = true;

  const emit = (): void => {
    const nextActive = inViewport && tabVisible;
    if (nextActive !== lastActive) {
      lastActive = nextActive;
      onChange(nextActive);
    }
  };

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    inViewport = false;
    lastActive = false;
    observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit !== inViewport) {
          inViewport = hit;
          emit();
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    observer.observe(element);
  }

  const handleDocVisibility = (): void => {
    tabVisible = !document.hidden;
    emit();
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleDocVisibility);
  }

  return {
    isActive: () => inViewport && tabVisible,
    destroy: (): void => {
      observer?.disconnect();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleDocVisibility);
      }
    },
  };
}
