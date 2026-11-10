'use client';

import { gsap } from './motion';

/**
 * Home → case transition. The case screenshot is lifted out of the page into a
 * fixed layer on <body> (which survives client navigation), grown to fill the
 * screen (a FLIP move on its box), and the route changes underneath it. On arrival the case
 * page flips the same layer down into its own screenshot and removes it.
 */
const ID = 'mf-flip';

const barH = () => {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) * 16;
  return Number.isFinite(v) ? v : 76;
};

export function departWithShot(img: HTMLImageElement, go: () => void) {
  document.getElementById(ID)?.remove();
  const r = img.getBoundingClientRect();

  const box = document.createElement('div');
  box.id = ID;
  box.className = 'mf-flip';
  box.setAttribute('aria-hidden', 'true');
  const clone = document.createElement('img');
  clone.src = img.currentSrc || img.src;
  clone.alt = '';
  box.appendChild(clone);
  document.body.appendChild(box);

  // First / Last / Invert / Play on one fixed layer: from the screenshot's
  // rect to the full screen under the header. The end rect stays inline, so
  // the case page can measure the layer and land it.
  gsap.fromTo(
    box,
    { left: r.left, top: r.top, width: r.width, height: r.height },
    {
      left: 0,
      top: barH(),
      width: window.innerWidth,
      height: window.innerHeight - barH(),
      duration: 0.7,
      ease: 'power3.inOut',
      onComplete: go,
    },
  );

  // Never strand the layer if the route change fails.
  window.setTimeout(() => {
    if (document.getElementById(ID) === box && box.dataset.landed !== 'true') {
      gsap.to(box, { autoAlpha: 0, duration: 0.3, onComplete: () => box.remove() });
    }
  }, 6000);
}

/** Returns true when an arriving layer was flipped into `target`. */
export function arriveWithShot(target: HTMLElement | null, onLanded?: () => void) {
  const box = document.getElementById(ID);
  if (!box) return false;
  box.dataset.landed = 'true';
  if (!target) {
    gsap.to(box, { autoAlpha: 0, duration: 0.3, onComplete: () => box.remove() });
    return false;
  }
  // Land on the target's box directly: start from where the layer is now,
  // end exactly on the screenshot's rect (no transform left behind).
  const from = box.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  gsap.killTweensOf(box);
  gsap.set(box, { clearProps: 'transform' });
  gsap.fromTo(
    box,
    { left: from.left, top: from.top, width: from.width, height: from.height },
    {
      left: to.left,
      top: to.top,
      width: to.width,
      height: to.height,
      duration: 0.95,
      ease: 'power3.inOut',
      delay: 0.05,
      onComplete: () => {
        box.remove();
        onLanded?.();
      },
    },
  );
  return true;
}
