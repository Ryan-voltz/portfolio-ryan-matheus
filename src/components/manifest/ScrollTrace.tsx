'use client';

import { useRef } from 'react';
import { gsap, registerGsap, useGSAP, prefersReducedMotion } from '@/lib/motion';

/** A cobalt hairline along the top edge that records how far the visitor has read. */
export default function ScrollTrace() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    registerGsap();
    if (!ref.current || prefersReducedMotion()) return;
    gsap.to(ref.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
  });

  return <div ref={ref} aria-hidden className="mf-trace" />;
}
