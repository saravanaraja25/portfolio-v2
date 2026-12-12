'use client';
import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';

// One orchestrated entrance for the home hero.
// Every step checks its target exists, since CMS content can remove
// stickers, socials or the lede.
export default function HeroIntro() {
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      const step = (selector: string | string[], vars: gsap.TweenVars, at: number) => {
        const targets = gsap.utils.toArray<Element>(selector);
        if (targets.length) tl.from(targets, vars, at);
      };
      step('.hello', { y: 20, opacity: 0, duration: 0.5 }, 0.05);
      step('.hero-name .char', { yPercent: 115, duration: 0.85, stagger: 0.035 }, 0.1);
      step('.portrait .disc', { scale: 0.4, opacity: 0, duration: 0.7, ease: 'back.out(1.8)' }, 0.15);
      step('.portrait .pop img', { yPercent: 40, opacity: 0, duration: 0.8, ease: 'back.out(1.4)' }, 0.35);
      step('.hero-role', { y: 16, opacity: 0, rotate: -6, duration: 0.5, ease: 'back.out(2)' }, 0.55);
      step(['.hero-lede', '.hero .socials .icon-btn'], { y: 16, opacity: 0, duration: 0.5, stagger: 0.05 }, 0.65);
      step('.portrait .sticker', { scale: 0, duration: 0.5, stagger: 0.12, ease: 'back.out(3)' }, 0.85);
    });
    return () => ctx.revert();
  }, []);
  return null;
}
