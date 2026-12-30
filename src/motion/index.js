import Lenis from 'lenis';
import { gsap } from 'gsap';
import { motion } from './tokens';

// Loaded dynamically after the page is idle (see main.jsx), and never for
// reduced-motion visitors. Content is fully visible without it. Three rules
// keep it from breaking the page (tests/motion.spec.js checks them):
//   1. anything already on screen when this starts is left alone, so it never
//      disappears and fades back in;
//   2. following a link moves keyboard focus as well as the scroll position;
//   3. GSAP and CSS transitions never animate the same property.
export default function initMotion() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const html = document.documentElement;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cleanups = [];

    // ---- smooth scroll: Lenis, driven by the GSAP ticker ----
    const lenis = new Lenis({
      ...motion.scroll,
      autoRaf: false,
      syncTouch: false, // native momentum on touch screens
      anchors: false,
    });
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // the menu overlay locks the page; Navbar announces it
    const onLock = (e) => (e.detail ? lenis.stop() : lenis.start());
    window.addEventListener('scroll-lock', onLock);

    // In-page links glide. Lenis already subtracts scroll-padding-top (96px,
    // index.css), so no extra offset is passed.
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(id === 'hero' ? 0 : el);
      history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
      // the browser would move focus itself, but preventDefault stopped it
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    // ---- reveals ----
    // Below the fold only: hide, then bring in once as each enters the viewport.
    const reveal = (selector, from, to) => {
      const waiting = gsap.utils
        .toArray(selector)
        .filter((el) => el.getBoundingClientRect().top >= window.innerHeight);
      gsap.set(waiting, from);
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            observer.unobserve(target);
            gsap.to(target, { ...to, ease: motion.ease, clearProps: 'all' });
          });
        },
        // The top margin makes everything above the viewport count as reached: a
        // fast scroll or a jump can pass an element between two frames, and it
        // must not stay hidden.
        { rootMargin: '1000000px 0px -10% 0px' }
      );
      waiting.forEach((el) => observer.observe(el));
      cleanups.push(() => observer.disconnect());
    };
    reveal(
      '.section-title, .contact-title, .contact-sub, .stat, .ledger-row, .feature-body, .index-title',
      { y: motion.rise, opacity: 0 },
      { y: 0, opacity: 1, duration: motion.d.base }
    );
    reveal(
      '.feature-media, .about-photo',
      { clipPath: 'inset(10% 0% 0% 0% round 6px)', opacity: 0 },
      { clipPath: 'inset(0% 0% 0% 0% round 6px)', opacity: 1, duration: motion.d.slow }
    );

    // the native scroll-timeline reveals in index.css step aside from here on
    html.classList.add('motion-js');

    // ---- gentle parallax: the screenshot drifts inside its frame ----
    // The scale must be set through GSAP: it writes an inline "scale: none",
    // which silently cancels a scale set in the stylesheet.
    const inView = new Set();
    const drift = () => {
      const vh = window.innerHeight;
      inView.forEach((frame) => {
        const r = frame.getBoundingClientRect();
        const progress = gsap.utils.clamp(0, 1, (vh - r.top) / (vh + r.height));
        gsap.set(frame.querySelector('img'), {
          scale: 1 + (motion.parallax + 1) / 100,
          yPercent: (progress - 0.5) * motion.parallax,
        });
      });
    };
    const frames = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      drift();
    });
    gsap.utils.toArray('.feature-media').forEach((frame) => frames.observe(frame));
    lenis.on('scroll', drift);
    cleanups.push(() => frames.disconnect());

    // ---- magnetic buttons, fine pointers only ----
    // Only the target is set here; the CSS transition on .btn-primary moves it,
    // so hover lift and press keep working.
    if (finePointer) {
      document.querySelectorAll('.btn-primary').forEach((btn) => {
        const move = (e) => {
          const r = btn.getBoundingClientRect();
          btn.style.setProperty('--mx', `${(e.clientX - (r.left + r.width / 2)) * motion.magnet}px`);
          btn.style.setProperty('--my', `${(e.clientY - (r.top + r.height / 2)) * motion.magnet}px`);
        };
        const leave = () => {
          btn.style.removeProperty('--mx');
          btn.style.removeProperty('--my');
        };
        btn.addEventListener('pointermove', move);
        btn.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          btn.removeEventListener('pointermove', move);
          btn.removeEventListener('pointerleave', leave);
          leave();
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll-lock', onLock);
      gsap.ticker.remove(tick);
      lenis.destroy();
      html.classList.remove('motion-js');
    };
  });
}
