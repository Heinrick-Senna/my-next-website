"use client"

import { ThemeContext } from "@/contexts/ThemeContext";
import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { pendingDrips, pickVisibleTarget, RainTarget, rainTargets } from "./rain";

const TARGETED_SHARE = 0.7; // parte da chuva que mira nos cards visíveis
const RAIN_SIZE = 100;
// Com "menos movimento" ligado no sistema, a chuva fica bem leve: poucas gotas, lentas e sem respingo
const CALM_RAIN_SIZE = 25;
const CALM_PACE = 0.4;
const FRAME_MS = 1000 / 60; // as velocidades são por quadro a 60 Hz
const MAX_CANVAS_PIXELS = 16_000_000; // limite de área de canvas em alguns celulares

const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    if (raining) insertAllDrops(0, (prefersCalm() ? CALM_RAIN_SIZE : RAIN_SIZE) - drops.current.length);
  }, [raining]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Em tela de toque o canvas fica em 1x: o da página inteira em alta densidade derruba os quadros
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(
      touch ? 1 : window.devicePixelRatio || 1,
      2,
      Math.sqrt(MAX_CANVAS_PIXELS / Math.max(width * height, 1)),
    );
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const calm = prefersCalm();

    const createSplash = (x: number, y: number) => {
      if (calm) return;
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
      ctx.clearRect(0, 0, width, height);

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

    const updateRainDrops = (step: number) => {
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
      drops.current = drops.current.filter((d) => !d.drip || (d.alpha > 0 && d.y < height));

      drops.current.forEach((drop, i) => {
        drop.y += drop.speed * step;
        if (drop.drip) {
          drop.speed += 0.08 * step;
          drop.alpha -= 0.012 * step;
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

        if (drop.y > height) {
          if (!raining) drops.current.splice(i, 1);
          createSplash(drop.x, height);
          aimDrop(drop);
        }
      });
    };

    const updateSplashes = (step: number) => {
      splashes.current.forEach((splash, index) => {
        splash.x += splash.velocityX * step;
        splash.y += splash.velocityY * step;
        splash.alpha -= 0.012 * step; // Gradualmente desaparecer
        splash.size -= 0.025 * step; // Gradualmente diminuir

        // Remover partículas que desapareceram
        if (splash.alpha <= 0 || splash.size <= 0) {
          splashes.current.splice(index, 1);
        }
      });
    };

    let last = performance.now();
    const animate = (now: number) => {
      // Quantos quadros de 60 Hz se passaram, com teto para a volta de uma aba parada
      const step = Math.min(Math.max(now - last, 0), 50) / FRAME_MS;
      last = now;
      if (!paused) {
        updateRainDrops(step * (calm ? CALM_PACE : 1));
        updateSplashes(step);
      }
      drawRainDrops();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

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