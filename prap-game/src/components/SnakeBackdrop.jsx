import { useEffect, useRef } from "react";

/**
 * Full-viewport animated snake & Figma-blueprint vector backdrop for Home and Lobby pages.
 */
export function SnakeBackdrop({ dimmed = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = 0;
    let width = 0;
    let height = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const snakes = [
      {
        colorHead: "#6ee7b7",
        colorBody: "#10b981",
        glow: "rgba(16, 185, 129, 0.55)",
        segments: 20,
        speed: 0.72,
        phase: 0,
        radiusX: 0.36,
        radiusY: 0.34,
        freqX: 1,
        freqY: 2,
      },
      {
        colorHead: "#fdba74",
        colorBody: "#f97316",
        glow: "rgba(249, 115, 22, 0.55)",
        segments: 24,
        speed: 0.62,
        phase: Math.PI,
        radiusX: 0.4,
        radiusY: 0.32,
        freqX: 2,
        freqY: 1,
      },
    ];

    const orbs = [
      { xRatio: 0.16, yRatio: 0.24, phase: 0.4 },
      { xRatio: 0.84, yRatio: 0.28, phase: 1.7 },
      { xRatio: 0.22, yRatio: 0.78, phase: 2.9 },
      { xRatio: 0.8, yRatio: 0.75, phase: 4.1 },
    ];

    function samplePath(snake, t) {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rx = width * snake.radiusX;
      const ry = height * snake.radiusY;
      return {
        x: cx + Math.sin(t * snake.freqX + snake.phase) * rx,
        y: cy + Math.sin(t * snake.freqY + snake.phase * 0.7) * ry,
      };
    }

    function draw(nowMs) {
      const t = nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Subtle Figma blueprint grid
      const step = 44;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Figma vector crosshairs at major intersections
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      for (let x = step * 2; x < width; x += step * 4) {
        for (let y = step * 2; y < height; y += step * 4) {
          ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
      }

      // Floating glowing apples
      for (const orb of orbs) {
        const ox = width * orb.xRatio + Math.sin(t + orb.phase) * 10;
        const oy = height * orb.yRatio + Math.cos(t * 1.2 + orb.phase) * 10;
        const pulse = 7 + Math.sin(t * 3 + orb.phase) * 1.8;

        ctx.save();
        ctx.shadowColor = "rgba(239, 68, 68, 0.8)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(ox, oy, pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fecaca";
        ctx.beginPath();
        ctx.arc(ox - pulse * 0.28, oy - pulse * 0.28, pulse * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Animated slithering snakes
      for (const snake of snakes) {
        const baseT = t * snake.speed;
        const points = [];
        for (let i = 0; i < snake.segments; i += 1) {
          points.push(samplePath(snake, baseT - i * 0.055));
        }

        // Draw from tail to head
        for (let i = points.length - 1; i >= 0; i -= 1) {
          const pt = points[i];
          const isHead = i === 0;
          const ratio = 1 - i / points.length;
          const size = isHead ? 13 : 6 + ratio * 6;

          ctx.save();
          ctx.globalAlpha = isHead ? 0.95 : 0.2 + ratio * 0.65;
          ctx.shadowColor = snake.glow;
          ctx.shadowBlur = isHead ? 20 : 10;
          ctx.fillStyle = isHead ? snake.colorHead : snake.colorBody;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
          ctx.fill();

          if (isHead && points.length > 1) {
            const neck = points[1];
            const angle = Math.atan2(pt.y - neck.y, pt.x - neck.x);
            const perp = angle + Math.PI / 2;
            const eyeForward = 4.2;
            const eyeSpread = 4.2;

            ctx.fillStyle = "#090d16";
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.arc(
              pt.x + Math.cos(angle) * eyeForward + Math.cos(perp) * eyeSpread,
              pt.y + Math.sin(angle) * eyeForward + Math.sin(perp) * eyeSpread,
              2.2,
              0,
              Math.PI * 2
            );
            ctx.arc(
              pt.x + Math.cos(angle) * eyeForward - Math.cos(perp) * eyeSpread,
              pt.y + Math.sin(angle) * eyeForward - Math.sin(perp) * eyeSpread,
              2.2,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.restore();
        }
      }

      animId = window.requestAnimationFrame(draw);
    }

    animId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className={`snake-backdrop ${dimmed ? "is-dimmed" : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} className="backdrop-canvas" />
      <svg
        className="figma-vector-overlay"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="figmaStrokeA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <rect
          x="36"
          y="36"
          width="1368"
          height="828"
          rx="28"
          fill="none"
          stroke="url(#figmaStrokeA)"
          strokeWidth="1.5"
          strokeDasharray="10 8"
        />
        <circle cx="36" cy="36" r="5" fill="#34d399" opacity="0.6" />
        <circle cx="1404" cy="36" r="5" fill="#38bdf8" opacity="0.6" />
        <circle cx="36" cy="864" r="5" fill="#38bdf8" opacity="0.6" />
        <circle cx="1404" cy="864" r="5" fill="#fb923c" opacity="0.6" />
        <path
          d="M 80 180 Q 320 60, 560 180 T 1040 180 T 1360 140"
          fill="none"
          stroke="rgba(52, 211, 153, 0.14)"
          strokeWidth="2"
        />
        <path
          d="M 80 740 Q 400 840, 720 740 T 1360 760"
          fill="none"
          stroke="rgba(251, 146, 60, 0.14)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
