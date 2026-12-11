import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Runs only for visitors who have not asked for reduced motion
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Home intro timeline (skipped on pages without a hero)
    if (document.querySelector('.hero')) {
        gsap.timeline({ defaults: { duration: 0.6, ease: 'power2.out' } })
            .from('.hero > *', { y: 30, autoAlpha: 0, stagger: 0.15 });
    }

    // Inner-page header reveal
    if (document.querySelector('.page-header')) {
        gsap.from('.page-header > *', { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.1 });
    }

    // Cards appear as they scroll into view
    gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.from(el, { y: 40, autoAlpha: 0, duration: 0.6, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });

    // Scroll progress bar
    gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
});
