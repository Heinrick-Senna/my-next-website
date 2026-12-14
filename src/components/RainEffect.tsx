"use client"

import { ThemeContext } from "@/contexts/ThemeContext";
import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { pendingDrips, pickVisibleTarget, RainTarget, rainTargets } from "./rain";

const TARGETED_SHARE = 0.7; // parte da chuva que mira nos cards visíveis

interface Drop {
  x: number;
  y: number;
  speed: number;
  length: number;
  alpha: number;
  disabled: boolean;
  target?: RainTarget | null; // onde a gota vai bater; sem alvo, cai até o rodapé
  drip?: boolean; // pingo que caiu de um card: some no caminho e não renasce
}

interface SplashParticle {
  x: number;
  y: number;
  alpha: number;  // Para desvanecimento
  size: number; // Tamanho da partícula
  velocityX: number; // Velocidade horizontal
  velocityY: number; // Velocidade vertical
}

function useWindowSize() {
  const [size, setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    function updateSize() {
      const infos = document.body.getBoundingClientRect();
      setSize([infos.width, infos.height]);
    }
    // Acompanha também a troca de página, que muda a altura sem redimensionar a janela
    const observer = new ResizeObserver(updateSize);
    observer.observe(document.body);
    updateSize();
    return () => observer.disconnect();
  }, []);
  return size;
}

export default function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused] = useState(false);
  const drops = useRef<Drop[]>([]);
  const splashes = useRef<SplashParticle[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const { theme } = useContext(ThemeContext);
  const [rainColor, setRainColor] = useState<string>(theme == 'dark' ? '255, 255, 255' : '0, 0, 0');
  const [raining, setRaining] = useState<boolean>(true);
  const [width, height] = useWindowSize();

  /** Sorteia o destino da gota e a posiciona no começo do caminho até ele. */
  const aimDrop = (drop: Drop) => {
    drop.target = Math.random() < TARGETED_SHARE ? pickVisibleTarget() : null;
    // As mais rápidas são mais compridas, como se estivessem mais perto
    const depth = Math.random() ** 1.5;
    drop.speed = 1.8 + depth * 5 + Math.random() * 0.6;
    drop.length = 10 + depth * 18 + Math.random() * 4;
    drop.x = Math.random() * window.innerWidth;
    drop.y = -drop.length;
    if (!drop.target || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const rect = drop.target.el.getBoundingClientRect();
    drop.x = rect.left - canvasRect.left + Math.random() * rect.width;
    // Nasce logo acima da área visível, para não demorar a chegar com a página rolada
    drop.y = Math.max(0, -canvasRect.top) - drop.length - Math.random() * 100;
  };

  const insertAllDrops = (i: number, rainSize: number) => {
    const drop: Drop = {
      x: 0,
      y: 0,
      alpha: Math.random() * 1,
      speed: Math.random() * 2 + 2,
      length: Math.random() * 20 + 10,
      disabled: !raining
    };
    aimDrop(drop);
    drops.current.push(drop);

    if (i < rainSize) setTimeout(() => insertAllDrops(i + 1, rainSize), Math.random() * 200);
  }

  useEffect(() => {
    setRainColor(theme == 'dark' ? '255, 255, 255' : '0, 0, 0')
  }, [theme]);

  useEffect(() => {
    if (raining) insertAllDrops(0, 100 - drops.current.length);
  }, [raining]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const createSplash = (x: number, y: number) => {
      for (let i = 0; i < 5; i++) {
        splashes.current.push({
          x,
          y,
          alpha: 0.5,
          size: Math.random() * 1.4 + 0.6,
          velocityX: (Math.random() - 0.75) * 2, // Velocidade horizontal aleatória
          velocityY: Math.random() * -2.25, // Velocidade vertical para cima
        });
      }
    };

    const drawRainDrops = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Desenhar gotas de chuva
      drops.current.forEach((drop) => {
        if (drop.disabled) return;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x, drop.y + drop.length);
        ctx.strokeStyle = `rgba(${rainColor}, ${drop.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Desenhar partículas de impacto
      splashes.current.forEach((splash) => {
        ctx.beginPath();
        ctx.arc(splash.x, splash.y, splash.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rainColor}, ${splash.alpha})`;
        ctx.fill();
      });
    };

    const updateRainDrops = () => {
      const canvasRect = canvas.getBoundingClientRect();
      const targetRects = new Map([...rainTargets].map((t) => [t, t.el.getBoundingClientRect()]));

      pendingDrips.splice(0).forEach(({ x, y }) => {
        drops.current.push({
          x: x - canvasRect.left,
          y: y - canvasRect.top,
          speed: 2,
          length: 8,
          alpha: 0.8,
          disabled: false,
          drip: true,
        });
      });
      drops.current = drops.current.filter((d) => !d.drip || (d.alpha > 0 && d.y < canvas.height));

      drops.current.forEach((drop, i) => {
        drop.y += drop.speed;
        if (drop.drip) {
          drop.speed += 0.08;
          drop.alpha -= 0.012;
          return;
        }

        const rect = drop.target && targetRects.get(drop.target);
        if (drop.target && rect) {
          const impactY = rect.top - canvasRect.top;
          if (drop.y + drop.length < impactY) return;
          createSplash(drop.x, impactY);
          drop.target.hit((drop.x - (rect.left - canvasRect.left)) / rect.width);
          aimDrop(drop);
          return;
        }

        if (drop.y > canvas.height) {
          if (!raining) drops.current.splice(i, 1);
          createSplash(drop.x, canvas.height);
          aimDrop(drop);
        }
      });
    };

    const updateSplashes = () => {
      splashes.current.forEach((splash, index) => {
        splash.x += splash.velocityX;
        splash.y += splash.velocityY;
        splash.alpha -= 0.012; // Gradualmente desaparecer
        splash.size -= 0.025; // Gradualmente diminuir

        // Remover partículas que desapareceram
        if (splash.alpha <= 0 || splash.size <= 0) {
          splashes.current.splice(index, 1);
        }
      });
    };

    const animate = () => {
      if (!paused) {
        updateRainDrops();
        updateSplashes();
      }
      drawRainDrops();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [paused, rainColor, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        zIndex: 1,
        pointerEvents: 'none',
        position: 'absolute',
        top: '0',
        left: '0',
        display: "block"
      }} />
  );
};