'use client';

import * as React from 'react';

export function RevealSection({
  className,
  children,
  ...props
}: React.ComponentProps<'section'>) {
  const ref = React.useRef<HTMLElement>(null);
  const [revealed, setRevealed] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (!('IntersectionObserver' in window)) {
      node.dataset.revealed = 'true';
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRevealed(true);
        observer.disconnect();
      }
    }, { threshold: 0.08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <section ref={ref} className={`marketing-reveal ${className ?? ''}`} data-revealed={revealed} {...props}>{children}</section>;
}
