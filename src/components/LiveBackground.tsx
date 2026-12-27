'use client';

import { useEffect, useRef } from 'react';

/**
 * LiveBackground — a performant, fixed canvas backdrop:
 *  - flowing blue / cyan / violet aurora gradients
 *  - a subtle blueprint grid
 *  - twinkling stars
 *  - a glowing neural-network of drifting nodes and links, with
 *    energy pulses travelling along some links
 *  - a soft glow that follows the pointer, gently attracting nearby nodes
 *  - a small spark burst on click / tap
 *
 * It sits behind all content (z-0, content wrapper is z-10), never
 * intercepts clicks (pointer-events: none; interaction is via window
 * listeners), adapts its intensity to dark / light mode, pauses when
 * the tab is hidden, and renders a single static frame when the user
 * prefers reduced motion. Colours are kept low-alpha so text stays
 * readable on top of it.
 */

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number; // 190 (cyan) .. 265 (violet)
};

type Star = { x: number; y: number; r: number; phase: number; speed: number };

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hue: number;
};

type Pulse = { a: number; b: number; t: number; speed: number };

const LINK_DIST = 150;
const POINTER_RADIUS = 190;

export default function LiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let running = false;
    let dark = document.documentElement.classList.contains('dark');

    let nodes: Node[] = [];
    let stars: Star[] = [];
    let sparks: Spark[] = [];
    let pulses: Pulse[] = [];

    const pointer = { x: -9999, y: -9999, active: false };

    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    function seed() {
      const area = width * height;
      const nodeCount = Math.min(90, Math.max(28, Math.round(area / 22000)));
      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: rand(-0.22, 0.22),
        vy: rand(-0.22, 0.22),
        r: rand(1.1, 2.6),
        hue: rand(190, 265),
      }));
      const starCount = Math.min(160, Math.max(50, Math.round(area / 14000)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(0.4, 1.4),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.4, 1.6),
      }));
      sparks = [];
      pulses = [];
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reducedMotion) draw(0);
    }

    function drawAurora(t: number) {
      // Three large, slowly flowing radial gradients.
      const blobs = [
        { hue: 217, ax: 0.22, ay: 0.18, rx: 0.55, ry: 0.5, sp: 0.00011, ph: 0 },
        { hue: 190, ax: 0.82, ay: 0.28, rx: 0.5, ry: 0.55, sp: 0.00009, ph: 2.1 },
        { hue: 262, ax: 0.55, ay: 0.88, rx: 0.6, ry: 0.5, sp: 0.00013, ph: 4.2 },
      ];
      const baseAlpha = dark ? 0.34 : 0.16;
      for (const b of blobs) {
        const cx = width * (b.ax + 0.09 * Math.sin(t * b.sp + b.ph));
        const cy = height * (b.ay + 0.09 * Math.cos(t * b.sp * 1.3 + b.ph));
        const radius = Math.max(width, height) * Math.max(b.rx, b.ry);
        const grad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, `hsla(${b.hue}, 90%, ${dark ? 55 : 62}%, ${baseAlpha})`);
        grad.addColorStop(0.55, `hsla(${b.hue}, 90%, ${dark ? 45 : 65}%, ${baseAlpha * 0.35})`);
        grad.addColorStop(1, `hsla(${b.hue}, 90%, 50%, 0)`);
        ctx!.fillStyle = grad;
        ctx!.fillRect(0, 0, width, height);
      }
    }

    function drawGrid(t: number) {
      const step = 48;
      const offset = reducedMotion ? 0 : (t * 0.004) % step;
      ctx!.strokeStyle = dark
        ? 'rgba(56, 189, 248, 0.055)'
        : 'rgba(37, 99, 235, 0.07)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      for (let x = -step + offset; x <= width; x += step) {
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, height);
      }
      for (let y = -step + offset; y <= height; y += step) {
        ctx!.moveTo(0, y);
        ctx!.lineTo(width, y);
      }
      ctx!.stroke();
    }

    function drawStars(t: number) {
      for (const s of stars) {
        const twinkle = reducedMotion
          ? 0.7
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase + t * 0.001 * s.speed));
        const alpha = (dark ? 0.75 : 0.35) * twinkle;
        ctx!.fillStyle = dark
          ? `rgba(219, 234, 254, ${alpha})`
          : `rgba(37, 99, 235, ${alpha})`;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function stepNodes() {
      for (const n of nodes) {
        // Gentle attraction toward the pointer when it is nearby.
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 24 && dist < POINTER_RADIUS) {
            const pull = 0.012 * (1 - dist / POINTER_RADIUS);
            n.vx += (dx / dist) * pull;
            n.vy += (dy / dist) * pull;
          }
        }
        // Cap speed so attraction never makes nodes dart around.
        const speed = Math.hypot(n.vx, n.vy);
        const maxSpeed = 0.55;
        if (speed > maxSpeed) {
          n.vx = (n.vx / speed) * maxSpeed;
          n.vy = (n.vy / speed) * maxSpeed;
        }
        n.x += n.vx;
        n.y += n.vy;
        // Wrap around the edges.
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }
    }

    function drawNetwork() {
      const lineAlpha = dark ? 0.32 : 0.2;
      // Links between nearby nodes; occasionally spawn an energy pulse.
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > LINK_DIST * LINK_DIST) continue;
          const dist = Math.sqrt(distSq);
          const alpha = lineAlpha * (1 - dist / LINK_DIST);
          ctx!.strokeStyle = `hsla(${(a.hue + b.hue) / 2}, 90%, ${dark ? 65 : 50}%, ${alpha})`;
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          ctx!.moveTo(a.x, a.y);
          ctx!.lineTo(b.x, b.y);
          ctx!.stroke();
          if (!reducedMotion && pulses.length < 14 && Math.random() < 0.0006) {
            pulses.push({ a: i, b: j, t: 0, speed: rand(0.006, 0.016) });
          }
        }
      }

      // Links from the pointer to nearby nodes.
      if (pointer.active) {
        for (const n of nodes) {
          const dist = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          if (dist > POINTER_RADIUS) continue;
          const alpha = (dark ? 0.4 : 0.25) * (1 - dist / POINTER_RADIUS);
          ctx!.strokeStyle = `hsla(${n.hue}, 95%, ${dark ? 70 : 52}%, ${alpha})`;
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          ctx!.moveTo(pointer.x, pointer.y);
          ctx!.lineTo(n.x, n.y);
          ctx!.stroke();
        }
      }

      // Energy pulses travelling along links.
      pulses = pulses.filter((p) => {
        p.t += p.speed;
        if (p.t >= 1 || !nodes[p.a] || !nodes[p.b]) return false;
        const a = nodes[p.a];
        const b = nodes[p.b];
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const glow = ctx!.createRadialGradient(x, y, 0, x, y, 9);
        glow.addColorStop(0, `hsla(195, 100%, ${dark ? 78 : 60}%, ${dark ? 0.9 : 0.65})`);
        glow.addColorStop(1, 'hsla(195, 100%, 60%, 0)');
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(x, y, 9, 0, Math.PI * 2);
        ctx!.fill();
        return true;
      });

      // The nodes themselves, with a soft glow.
      for (const n of nodes) {
        const glow = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5);
        glow.addColorStop(0, `hsla(${n.hue}, 95%, ${dark ? 72 : 55}%, ${dark ? 0.85 : 0.55})`);
        glow.addColorStop(1, `hsla(${n.hue}, 95%, 60%, 0)`);
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r * 5, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = dark
          ? `hsla(${n.hue}, 100%, 86%, 0.95)`
          : `hsla(${n.hue}, 90%, 45%, 0.9)`;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function drawPointerGlow() {
      if (!pointer.active) return;
      const radius = 260;
      const grad = ctx!.createRadialGradient(
        pointer.x, pointer.y, 0, pointer.x, pointer.y, radius,
      );
      grad.addColorStop(0, `hsla(205, 95%, ${dark ? 60 : 65}%, ${dark ? 0.16 : 0.12})`);
      grad.addColorStop(1, 'hsla(205, 95%, 60%, 0)');
      ctx!.fillStyle = grad;
      ctx!.fillRect(pointer.x - radius, pointer.y - radius, radius * 2, radius * 2);
    }

    function drawSparks() {
      sparks = sparks.filter((s) => {
        s.life += 1;
        if (s.life >= s.maxLife) return false;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy = s.vy * 0.94 + 0.015; // slight gravity
        const fade = 1 - s.life / s.maxLife;
        ctx!.fillStyle = `hsla(${s.hue}, 100%, ${dark ? 76 : 55}%, ${fade * 0.9})`;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, 1.8 * fade + 0.4, 0, Math.PI * 2);
        ctx!.fill();
        return true;
      });
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, width, height);
      drawAurora(t);
      drawGrid(t);
      drawStars(t);
      drawNetwork();
      drawPointerGlow();
      drawSparks();
    }

    function frame(t: number) {
      if (!running) return;
      stepNodes();
      draw(t);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function onPointerMove(e: PointerEvent) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    }

    function onPointerDown(e: PointerEvent) {
      if (reducedMotion) return;
      const count = 22;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.15, 0.15);
        const speed = rand(0.8, 3.2);
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: rand(28, 52),
          hue: rand(190, 265),
        });
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    }

    // Follow dark / light mode toggles (ThemeToggle flips the `dark` class).
    const themeObserver = new MutationObserver(() => {
      dark = document.documentElement.classList.contains('dark');
      if (reducedMotion) draw(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (reducedMotion) {
      // One static frame only: no animation loop, no pointer effects.
      draw(0);
    } else {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
      start();
    }

    return () => {
      stop();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
