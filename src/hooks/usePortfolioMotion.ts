import { useEffect, type RefObject } from 'react';
import { attachProjectCardShade } from './projectCardShade';

const revealItems = [
  '.project-title',
  '.contributions li',
  '.tech-list > li',
  '.recognition-group h3',
  '.recognition-group li',
  '.working-summary__copy h3',
  '.working-summary__copy p',
].join(', ');

const revealGroup = '.project-copy, .recognition-groups, .working-summary__copy';

export function usePortfolioMotion(main: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = main.current;
    if (!root) return;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let cleanup: (() => void) | undefined;
    function update() {
      cleanup?.();
      if (!motion.matches || !root) return;
      let active = true;
      const reveals = new Set<Animation>();
      const observer = new IntersectionObserver(entries => {
        const groups = new Map<Element, Element[]>();
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          const group = target.closest(revealGroup) ?? target;
          const elements = groups.get(group) ?? [];
          elements.push(target);
          groups.set(group, elements);
        }

        for (const elements of groups.values()) {
          const delayStep = Math.min(76, 240 / Math.max(1, (elements.length - 1) ** .82));
          elements.forEach((element, index) => {
            const heading = element.matches('h3');
            const animation = element.animate([
              { opacity: 0, transform: `translateY(${heading ? 10 : 6}px)` },
              { opacity: 1, transform: 'none' },
            ], {
              duration: heading ? 420 : 340,
              delay: Math.round(index ** .82 * delayStep),
              fill: 'backwards',
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            });
            reveals.add(animation);
            animation.onfinish = () => reveals.delete(animation);
          });
        }
      });
      root.querySelectorAll(revealItems).forEach(el => observer.observe(el));
      const list = root.querySelector<HTMLElement>('.project-list')!;
      const cards = Array.from(list.children) as HTMLElement[];
      // Em telas baixas, o projeto permanece no fluxo para permitir a leitura até o fim.
      const updateStack = () => {
        const fits = cards.every((card, index) =>
          card.offsetHeight + 14 + index * 10 + 12 <= document.documentElement.clientHeight);
        list.toggleAttribute('data-stack', fits);
      };
      updateStack();
      const shade = attachProjectCardShade(root);
      const sizes = new ResizeObserver(() => {
        updateStack();
        shade.refresh();
      });
      cards.forEach(card => sizes.observe(card));
      window.addEventListener('resize', updateStack);
      void document.fonts.ready.then(() => {
        if (active) {
          updateStack();
          shade.refresh();
        }
      });
      let detach: (() => void) | undefined;
      if (!CSS.supports('animation-timeline: view()')) {
        void import('./scrollFallback').then(({ attachScrollFallback }) => {
          if (active) detach = attachScrollFallback(root);
        });
      }
      cleanup = () => {
        active = false;
        shade.detach();
        detach?.();
        sizes.disconnect();
        window.removeEventListener('resize', updateStack);
        list.removeAttribute('data-stack');
        observer.disconnect();
        reveals.forEach(animation => animation.cancel());
      };
    }
    update();
    motion.addEventListener('change', update);
    return () => {
      motion.removeEventListener('change', update);
      cleanup?.();
    };
  }, [main]);
}
