import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Cada novo card acrescenta profundidade aos cards que já estão atrás dele.
export function attachProjectCardShade(root: HTMLElement) {
  const context = gsap.context(() => {
    const cards = gsap.utils.toArray<HTMLElement>('.project-list > *', root);
    const passes = cards.slice(1).map(() => ({ value: 0 }));
    cards.forEach((card, index) => {
      const incoming = cards[index + 1];
      if (!incoming) return;

      gsap.to(passes[index], {
        value: 1,
        ease: 'power1.out',
        onUpdate: () => {
          card.style.setProperty('--card-shade', passes[index].value.toFixed(3));
          for (let position = 0; position <= index; position++) {
            const depth = passes.slice(position + 1).reduce((sum, pass) => sum + pass.value, 0);
            cards[position].style.setProperty('--card-depth', depth.toFixed(3));
          }
        },
        scrollTrigger: {
          trigger: incoming,
          start: () => {
            const stickyTop = parseFloat(getComputedStyle(card).top) || 0;
            return `top ${stickyTop + card.getBoundingClientRect().height}px`;
          },
          end: 'top 10%',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });
  }, root);

  return {
    refresh: () => ScrollTrigger.refresh(),
    detach: () => {
      context.revert();
      root.querySelectorAll<HTMLElement>('.project-list > *').forEach(card => {
        card.style.removeProperty('--card-shade');
        card.style.removeProperty('--card-depth');
      });
    },
  };
}
