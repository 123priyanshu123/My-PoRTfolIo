import React, { useEffect, useRef } from 'react';

/**
 * Subtle ambient sumi-e ink fleck & calligraphy ash canvas.
 * Pure monochrome black ink (#0D0D0E) and rare terracotta (#A54E46) flecks — zero neon clutter.
 */
export function InkAtmosphere() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let scrollVel = 0;
    let lastScrollY = window.scrollY;
    const trail = [];

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.2,
      vx: -0.18 + Math.random() * 0.36,
      vy: 0.14 + Math.random() * 0.35,
      alpha: 0.08 + Math.random() * 0.16,
      isTerracotta: Math.random() < 0.18,
    }));

    function onResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function onScroll() {
      const sy = window.scrollY;
      scrollVel = Math.max(-24, Math.min(24, (sy - lastScrollY) * 0.35));
      lastScrollY = sy;
    }

    function onPointerMove(e) {
      if (trail.length > 14) trail.shift();
      trail.push({
        x: e.clientX,
        y: e.clientY,
        r: 2.2 + Math.random() * 2.5,
        life: 1,
      });
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Ambient drifting sumi ink flecks
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy - scrollVel * 0.18;
        if (p.y > height + 10) p.y = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isTerracotta
          ? `rgba(165, 78, 70, ${p.alpha})`
          : `rgba(13, 13, 14, ${p.alpha})`;
        ctx.fill();
      }

      // Delicate fading black-ink micro droplets trailing mouse movement
      for (let i = trail.length - 1; i >= 0; i--) {
        const dot = trail[i];
        dot.life -= 0.045;
        if (dot.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r * dot.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(13, 13, 14, ${dot.life * 0.2})`;
        ctx.fill();
      }

      scrollVel *= 0.9;
      rafId = requestAnimationFrame(render);
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="ink-atmosphere" aria-hidden="true" />;
}
