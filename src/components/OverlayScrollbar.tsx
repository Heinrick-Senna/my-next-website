"use client";

import { useEffect, useRef } from "react";

/**
 * Scrollbar em overlay: a nativa da página é escondida (não ocupa espaço,
 * então o layout não se move) e uma barra fixa é desenhada por cima do
 * conteúdo. Fica sempre visível quando há mais conteúdo para rolar.
 */
export default function OverlayScrollbar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current!;
    const thumb = thumbRef.current!;
    const root = document.documentElement;

    const update = () => {
      const { scrollHeight, clientHeight, scrollTop } = root;
      if (scrollHeight <= clientHeight + 1) {
        track.style.display = "none";
        return;
      }
      track.style.display = "block";
      track.style.opacity = "1";
      const trackH = track.clientHeight;
      const thumbH = Math.max(40, (clientHeight / scrollHeight) * trackH);
      const maxTop = trackH - thumbH;
      const top = (scrollTop / (scrollHeight - clientHeight)) * maxTop;
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translateY(${top}px)`;
    };


    let dragging = false;
    let startY = 0;
    let startScroll = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      startY = e.clientY;
      startScroll = root.scrollTop;
      thumb.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const trackH = track.clientHeight;
      const thumbH = thumb.offsetHeight;
      const ratio =
        (root.scrollHeight - root.clientHeight) / (trackH - thumbH);
      root.scrollTop = startScroll + (e.clientY - startY) * ratio;
    };
    const onUp = () => {
      dragging = false;
    };

    const ro = new ResizeObserver(update);
    ro.observe(root);
    ro.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    thumb.addEventListener("pointerdown", onDown);
    thumb.addEventListener("pointermove", onMove);
    thumb.addEventListener("pointerup", onUp);
    update();

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      thumb.removeEventListener("pointerdown", onDown);
      thumb.removeEventListener("pointermove", onMove);
      thumb.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div
      ref={trackRef}
      aria-hidden
      className="fixed top-0 right-0 bottom-0 z-[100] w-3 p-[2px] pointer-events-none transition-opacity duration-300"
      style={{ opacity: 0, display: "none" }}
    >
      <div
        ref={thumbRef}
        className="w-full rounded-full pointer-events-auto cursor-default"
        style={{ backgroundColor: "rgba(var(--foreground), 0.5)" }}
      />
    </div>
  );
}
