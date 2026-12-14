/** Ponte entre a chuva do fundo (RainEffect) e as superfícies que ela molha (WetGlass). */

export interface RainTarget {
  el: HTMLElement;
  /** Uma gota bateu na borda de cima, em `position` (0 = esquerda, 1 = direita). */
  hit: (position: number) => void;
}

export const rainTargets = new Set<RainTarget>();

/** Pingos que caíram da borda de baixo de um alvo, em coordenadas da janela. */
export const pendingDrips: { x: number; y: number }[] = [];

export function pickVisibleTarget(): RainTarget | null {
  const visible = [...rainTargets].filter(({ el }) => {
    const { top } = el.getBoundingClientRect();
    return top > 0 && top < window.innerHeight;
  });
  return visible[Math.floor(Math.random() * visible.length)] ?? null;
}
