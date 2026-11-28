import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// O card ultrapassado escurece conforme o próximo sobe e o encobre na pilha.
export function attachProjectCardShade(root: HTMLElement) {
  const context = gsap.context(() => {
    const cards = gsap.utils.toArray<HTMLElement>('.project-list > *', root);
    cards.forEach((card, index) => {
      const incoming = cards[index + 1];
      if (!incoming) return;

      const shade = { value: 0 };
      gsap.to(shade, {
        value: 1,
        ease: 'none',
        onUpdate: () => card.style.setProperty('--card-shade', shade.value.toFixed(3)),
        scrollTrigger: {
          trigger: incoming,
          start: 'top 60%',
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
      });
    },
  };
}
