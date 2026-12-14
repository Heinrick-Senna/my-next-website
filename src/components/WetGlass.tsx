"use client";

import { ThemeContext } from "@/contexts/ThemeContext";
import { useContext, useEffect, useRef } from "react";
import { pendingDrips, RainTarget, rainTargets } from "./rain";

/** Contorno irregular da gota: multiplicadores do raio ao longo da volta. */
type Shape = number[];

interface Drop {
  shape: Shape;
  x: number;
  y: number;
  size: number; // raio que a gota deve ter
  r: number; // raio desenhado, que se aproxima de `size` aos poucos
  lean: number; // inclinação lateral do trajeto
  jolt: number; // força da tremida após um impacto ou junção
  joltAge: number;
}

interface Bead extends Drop {
  age: number;
  ttl: number;
  wait: number; // idade em que se solta e escorre; Infinity = seca no lugar
}

interface Runner extends Drop {
  pace: number; // ritmo próprio da gota, em px/s
  speed: number;
  targetSpeed: number;
  targetLean: number;
  nextChange: number; // segundos até mudar de velocidade e direção
  settling: boolean; // perdeu força e vai parar de vez
}

/** Gota sendo puxada para dentro de outra. */
interface Absorbed {
  drop: Drop;
  into: Runner;
  progress: number;
}

const MAX_BEADS = 10;
const STICK_CHANCE = 0.3; // parte dos impactos que deixa uma gota no vidro
const RUN_SIZE = 8.5; // a partir deste raio a gota pesa e escorre
const MAX_SIZE = 11;
const SHAPE_POINTS = 28;
const LENS = 0.78; // menor que 1 = amplia de leve o que está embaixo da gota
const ABSORB_TIME = 0.18; // segundos para uma gota ser engolida por outra
const HOVER_SCALE = 1.15; // zoom do card em Card.tsx: o canvas já nasce com essa folga
const POINTER_REACH = 14; // distância, além do raio, em que o cursor solta uma gota

const random = (min: number, max: number) => min + Math.random() * (max - min);

/** Junta um corpo e alguns lóbulos desiguais, para a gota ficar torta como água no vidro. */
function createShape(): Shape {
  const lobes = [{ x: 0, y: 0, r: 0.75 }];
  const extra = Math.random() < 0.45 ? 1 : 2;
  for (let i = 0; i < extra; i++) {
    // Os lóbulos saem mais para cima ou para baixo do que para os lados
    const angle = (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2) + random(-0.9, 0.9);
    const distance = random(0.55, 1);
    lobes.push({ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, r: random(0.3, 0.6) });
  }

  // Distância do centro até a borda mais externa em cada direção
  let radii = Array.from({ length: SHAPE_POINTS }, (_, i) => {
    const angle = (i / SHAPE_POINTS) * Math.PI * 2;
    const edges = lobes.map((lobe) => {
      const along = lobe.x * Math.cos(angle) + lobe.y * Math.sin(angle);
      const inside = lobe.r ** 2 - lobe.x ** 2 - lobe.y ** 2 + along ** 2;
      return inside < 0 ? 0 : along + Math.sqrt(inside);
    });
    return Math.max(...edges) * random(0.96, 1.04);
  });
  // Tensão superficial: suaviza as emendas entre os lóbulos
  for (let pass = 0; pass < 2; pass++) {
    radii = radii.map((k, i) => {
      const before = radii[(i + SHAPE_POINTS - 1) % SHAPE_POINTS];
      const after = radii[(i + 1) % SHAPE_POINTS];
      return (before + 2 * k + after) / 4;
    });
  }
  // Mesma área para todas, qualquer que seja o formato
  const mean = Math.sqrt(radii.reduce((sum, k) => sum + k * k, 0) / SHAPE_POINTS);
  return radii.map((k) => k / mean);
}

/** Contorno da gota em torno da origem. `taper` afina o topo, e `lean` o deixa para trás no trajeto. */
function dropOutline(shape: Shape, r: number, ry: number, taper: number, lean: number) {
  return shape.map((k, i) => {
    const angle = (i / shape.length) * Math.PI * 2;
    const up = Math.max(-Math.sin(angle), 0);
    const y = Math.sin(angle) * ry * k;
    return [Math.cos(angle) * r * k * (1 - taper * up) + lean * y, y];
  });
}

function tracePoints(c: CanvasRenderingContext2D, points: number[][]) {
  c.beginPath();
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    if (i === 0) {
      const [px, py] = points[points.length - 1];
      c.moveTo((px + x) / 2, (py + y) / 2);
    }
    c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  });
  c.closePath();
}

/** Molha a thumbnail onde a chuva bate. Deve ficar dentro da moldura, junto das imagens. */
export default function WetGlass() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const refreshRef = useRef<() => void>(() => {});
  const { theme } = useContext(ThemeContext);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    // Cópia da thumbnail que as gotas refratam
    const scene = document.createElement("canvas");
    const sceneCtx = scene.getContext("2d");
    if (!canvas || !frame || !ctx || !sceneCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let beads: Bead[] = [];
    let runners: Runner[] = [];
    let absorbed: Absorbed[] = [];
    let visible = false;
    let raf = 0;
    let last = 0;

    const drawDrop = (c: CanvasRenderingContext2D, drop: Drop, stretch: number, taper: number, alpha = 1) => {
      const { x, y, shape, lean } = drop;
      // Tremida: achata e estica alternadamente, mantendo mais ou menos a área
      const squash = drop.jolt * Math.sin(drop.joltAge * 22);
      const r = drop.r * (1 + squash);
      const ry = drop.r * stretch * (1 - squash);
      // Caixa com folga, porque o contorno irregular passa do raio
      const bx = r * 2 + Math.abs(lean) * ry * 2;
      const by = ry * 2;
      const outline = dropOutline(shape, r, ry, taper, lean);
      c.save();
      c.globalAlpha = alpha;
      c.translate(x, y);
      tracePoints(c, outline);
      c.clip();

      // Lente: só o trecho logo abaixo da gota, para a imagem passar por ela enquanto escorre
      const sw = bx * 2 * LENS;
      const sh = by * 2 * LENS;
      c.drawImage(
        scene,
        (x - sw / 2) * dpr, (y - sh / 2) * dpr, sw * dpr, sh * dpr,
        -bx, -by, bx * 2, by * 2,
      );

      // Volume: sombra no topo, luz na base
      const shade = c.createLinearGradient(0, -ry, 0, ry);
      shade.addColorStop(0, "rgba(0, 0, 0, 0.38)");
      shade.addColorStop(0.5, "rgba(128, 128, 128, 0.06)");
      shade.addColorStop(1, "rgba(255, 255, 255, 0.42)");
      c.fillStyle = shade;
      c.fillRect(-bx, -by, bx * 2, by * 2);

      // Borda marcada em cima, quase sumindo embaixo
      const edge = c.createLinearGradient(0, -ry, 0, ry);
      edge.addColorStop(0, "rgba(0, 0, 0, 0.45)");
      edge.addColorStop(1, "rgba(0, 0, 0, 0.12)");
      tracePoints(c, outline);
      c.strokeStyle = edge;
      c.lineWidth = 1;
      c.stroke();

      // Reflexo: um traço que acompanha a borda de cima, à esquerda
      const start = Math.round(shape.length * 0.55);
      const end = Math.round(shape.length * 0.68);
      c.beginPath();
      outline.slice(start, end + 1).forEach(([px, py]) => c.lineTo(px * 0.68, py * 0.68));
      c.strokeStyle = "rgba(255, 255, 255, 0.85)";
      c.lineWidth = Math.max(r * 0.16, 0.8);
      c.lineCap = "round";
      c.stroke();
      c.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      beads.forEach((bead) => {
        const remaining = 1 - bead.age / bead.ttl;
        drawDrop(ctx, bead, 1.25, 0.1, Math.min(Math.max(remaining * 3, 0), 1));
      });
      absorbed.forEach(({ drop, into, progress }) => {
        const x = drop.x + (into.x - drop.x) * progress;
        const y = drop.y + (into.y - drop.y) * progress;
        drawDrop(ctx, { ...drop, x, y, r: drop.r * (1 - progress * 0.5) }, 1.25, 0.1);
      });
      // Quanto mais rápida, mais alongada
      runners.forEach((runner) => {
        const rush = Math.min(runner.speed / 80, 1);
        drawDrop(ctx, runner, 1.25 + rush * 0.75, 0.1 + rush * 0.5);
      });
    };

    const shake = (drop: Drop, force: number) => {
      if (reducedMotion.matches) return;
      drop.jolt = force;
      drop.joltAge = 0;
    };

    const startRunning = ({ shape, x, y, size, r, lean, jolt, joltAge }: Drop) => {
      // Distribuição desigual: a maioria é lenta, algumas disparam. Gotas maiores pesam mais.
      const pace = (8 + 110 * Math.random() ** 2.2) * (size / 7);
      runners.push({
        shape, x, y, size, r, lean, jolt, joltAge,
        pace,
        speed: 0,
        targetSpeed: pace,
        targetLean: random(-0.2, 0.2),
        nextChange: random(0.2, 1),
        settling: false,
      });
    };

    const restBead = (drop: Drop, slideChance: number, maxWait: number) => {
      const slides = !reducedMotion.matches && Math.random() < slideChance;
      const { shape, x, y, size, r, lean, jolt, joltAge } = drop;
      beads.push({
        shape, x, y, size, r, lean, jolt, joltAge,
        age: 0,
        ttl: random(8, 16),
        wait: slides ? random(0.2, maxWait) : Infinity,
      });
    };

    /** Coloca uma gota no vidro. Se encostar em outra, as duas viram uma só. */
    const addBead = (x: number, y: number, r: number) => {
      const near = beads.find((b) => Math.hypot(b.x - x, b.y - y) < b.r + r);
      if (!near) {
        if (beads.length >= MAX_BEADS) return;
        const drop: Drop = { shape: createShape(), x, y, size: r, r: r * 0.4, lean: 0, jolt: 0, joltAge: 0 };
        shake(drop, 0.16);
        // Quase todas escorrem logo, para não acumular na borda de cima
        restBead(drop, 0.9, 2.5);
        return;
      }

      const merged = Math.cbrt(near.size ** 3 + r ** 3);
      shake(near, 0.2);
      if (merged < RUN_SIZE || reducedMotion.matches) {
        near.size = Math.min(merged, RUN_SIZE);
        near.age = 0;
        return;
      }
      near.size = Math.min(merged, MAX_SIZE);
      beads = beads.filter((b) => b !== near);
      startRunning(near);
    };

    const hit = (position: number) => {
      if (!visible || Math.random() > STICK_CHANCE) return;
      const r = random(4.5, 8);
      addBead(position * width, r * random(0.9, 2), r);
    };

    /** Passar o cursor perto de uma gota parada faz ela escorrer. */
    const nudge = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      const rect = frame.getBoundingClientRect();
      // O card pode estar ampliado: converte para as medidas do canvas
      const x = ((event.clientX - rect.left) / rect.width) * width;
      const y = ((event.clientY - rect.top) / rect.height) * height;
      beads = beads.filter((bead) => {
        if (Math.hypot(bead.x - x, bead.y - y) > bead.r + POINTER_REACH) return true;
        shake(bead, 0.2);
        startRunning(bead);
        return false;
      });
    };

    const drip = (x: number) => {
      const rect = frame.getBoundingClientRect();
      pendingDrips.push({ x: rect.left + (x / width) * rect.width, y: rect.bottom });
    };

    const animateDrop = (drop: Drop, targetRadius: number, dt: number) => {
      drop.r += (targetRadius - drop.r) * Math.min(10 * dt, 1);
      drop.jolt *= Math.exp(-5 * dt);
      drop.joltAge += dt;
    };

    /** Sorteia o que a gota faz a seguir: agarra, escorre, arranca, desvia ou para. */
    const changeCourse = (runner: Runner) => {
      const luck = Math.random();
      // Só para de vez depois de se afastar da borda de cima
      runner.settling = runner.y > height * 0.25 && luck < 0.16;
      if (runner.settling) runner.targetSpeed = 0;
      else if (luck < 0.35) runner.targetSpeed = random(0, 4);
      else if (luck < 0.85) runner.targetSpeed = runner.pace * random(0.4, 1.4);
      else runner.targetSpeed = runner.pace * random(1.8, 3);

      runner.targetLean = Math.random() < 0.4 ? 0 : random(-0.45, 0.45);
      runner.nextChange = random(0.2, 1.6);
    };

    const update = (dt: number) => {
      beads = beads.filter((bead) => {
        bead.age += dt;
        // Seca ficando transparente, e encolhe só um pouco
        animateDrop(bead, bead.size * (1 - 0.2 * (bead.age / bead.ttl)), dt);
        if (bead.age < bead.wait) return bead.age < bead.ttl;
        startRunning(bead);
        return false;
      });

      runners = runners.filter((runner) => {
        animateDrop(runner, runner.size, dt);
        if (runner.settling && runner.speed < 1.5) {
          if (beads.length < MAX_BEADS) {
            restBead(runner, 0.4, 6);
            return false;
          }
          changeCourse(runner);
        }

        runner.nextChange -= dt;
        if (runner.nextChange <= 0 && !runner.settling) changeCourse(runner);

        // Freia mais rápido do que acelera
        const response = runner.targetSpeed < runner.speed ? 7 : 2.5;
        runner.speed += (runner.targetSpeed - runner.speed) * Math.min(response * dt, 1);
        // Não deixa a gota sair pelos lados
        if (runner.x < runner.r) runner.targetLean = Math.abs(runner.targetLean);
        if (runner.x > width - runner.r) runner.targetLean = -Math.abs(runner.targetLean);
        runner.lean += (runner.targetLean - runner.lean) * Math.min(3 * dt, 1);
        runner.x += runner.lean * runner.speed * dt;
        runner.y += runner.speed * dt;

        // Absorve as gotas que encontra na descida
        beads = beads.filter((bead) => {
          const touching =
            bead.y > runner.y && Math.hypot(bead.x - runner.x, bead.y - runner.y) < bead.r + runner.r;
          if (!touching) return true;
          absorbed.push({ drop: bead, into: runner, progress: 0 });
          runner.size = Math.min(Math.cbrt(runner.size ** 3 + bead.size ** 3), MAX_SIZE);
          runner.targetLean = Math.max(-0.5, Math.min(0.5, (bead.x - runner.x) / runner.r));
          shake(runner, 0.2);
          return false;
        });

        if (runner.y < height + runner.r) return true;
        drip(runner.x);
        return false;
      });

      absorbed = absorbed.filter((item) => (item.progress += dt / ABSORB_TIME) < 1);
    };

    const tick = (now: number) => {
      update(Math.min((now - last) / 1000, 0.05));
      last = now;
      render();
      raf = requestAnimationFrame(tick);
    };

    /** Recopia a thumbnail visível (clara ou escura) e redesenha as gotas com ela. */
    const refresh = () => {
      if (!width || !height) return;
      const black = frame.querySelector<HTMLImageElement>("img.thumb-black");
      const white = frame.querySelector<HTMLImageElement>("img.thumb-white");
      const img = black && getComputedStyle(black).opacity !== "0" ? black : white;

      sceneCtx.clearRect(0, 0, width, height);
      if (img?.complete && img.naturalWidth) {
        // Mesmo enquadramento do object-cover
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        sceneCtx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
      }
      render();
    };

    const resizeObserver = new ResizeObserver(() => {
      width = frame.clientWidth;
      height = frame.clientHeight;
      const zoom = window.matchMedia("(hover: hover)").matches ? HOVER_SCALE : 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2) * zoom;
      [canvas, scene].forEach((c) => {
        c.width = Math.round(width * dpr);
        c.height = Math.round(height * dpr);
        c.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
      beads = [];
      runners = [];
      absorbed = [];
      refresh();
    });

    // Só anima o que está na tela
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (!visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });

    const target: RainTarget = { el: frame, hit };
    rainTargets.add(target);
    refreshRef.current = refresh;
    resizeObserver.observe(frame);
    intersectionObserver.observe(frame);
    frame.addEventListener("load", refresh, true); // "load" não borbulha: precisa de capture
    frame.addEventListener("pointermove", nudge);

    return () => {
      cancelAnimationFrame(raf);
      rainTargets.delete(target);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      frame.removeEventListener("load", refresh, true);
      frame.removeEventListener("pointermove", nudge);
    };
  }, []);

  // Espera a transição de 400ms entre as thumbnails clara e escura terminar
  useEffect(() => {
    const timer = setTimeout(() => refreshRef.current(), 450);
    return () => clearTimeout(timer);
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
