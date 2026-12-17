import { useEffect, useRef } from "react";
import { isOutOfBounds } from "../game/collision.js";

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSnake(ctx, snake, cellW, cellH, variant) {
  const total = snake.body.length;
  const isPlayer = variant === "player";

  for (let i = total - 1; i >= 0; i -= 1) {
    const seg = snake.body[i];
    const isHead = i === 0;
    const fade = total > 1 ? 1 - (i / total) * 0.45 : 1;

    const pad = isHead ? cellW * 0.04 : cellW * 0.08;
    const x = seg.x * cellW + pad;
    const y = seg.y * cellH + pad;
    const w = cellW - pad * 2;
    const h = cellH - pad * 2;

    ctx.save();
    ctx.globalAlpha = isHead ? 1 : fade;
    ctx.shadowColor = isPlayer
      ? isHead
        ? "rgba(52, 211, 153, 0.8)"
        : "rgba(16, 185, 129, 0.35)"
      : isHead
      ? "rgba(251, 146, 60, 0.8)"
      : "rgba(249, 115, 22, 0.35)";
    ctx.shadowBlur = isHead ? 14 : 6;

    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    if (isPlayer) {
      grad.addColorStop(0, isHead ? "#6ee7b7" : "#10b981");
      grad.addColorStop(1, isHead ? "#10b981" : "#059669");
    } else {
      grad.addColorStop(0, isHead ? "#fdba74" : "#f97316");
      grad.addColorStop(1, isHead ? "#f97316" : "#dc2626");
    }

    ctx.fillStyle = grad;
    drawRoundedRect(ctx, x, y, w, h, isHead ? cellW * 0.28 : cellW * 0.2);
    ctx.fill();

    if (isHead) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#090d16";
      const eyeR = Math.max(2, Math.min(cellW, cellH) * 0.11);
      const cx = seg.x * cellW + cellW / 2;
      const cy = seg.y * cellH + cellH / 2;
      const forwardX = cellW * 0.18;
      const forwardY = cellH * 0.18;
      const spreadX = cellW * 0.19;
      const spreadY = cellH * 0.19;

      let e1x = cx;
      let e1y = cy;
      let e2x = cx;
      let e2y = cy;

      switch (snake.direction) {
        case "RIGHT":
          e1x = cx + forwardX;
          e2x = cx + forwardX;
          e1y = cy - spreadY;
          e2y = cy + spreadY;
          break;
        case "LEFT":
          e1x = cx - forwardX;
          e2x = cx - forwardX;
          e1y = cy - spreadY;
          e2y = cy + spreadY;
          break;
        case "UP":
          e1y = cy - forwardY;
          e2y = cy - forwardY;
          e1x = cx - spreadX;
          e2x = cx + spreadX;
          break;
        case "DOWN":
        default:
          e1y = cy + forwardY;
          e2y = cy + forwardY;
          e1x = cx - spreadX;
          e2x = cx + spreadX;
          break;
      }

      ctx.beginPath();
      ctx.arc(e1x, e1y, eyeR, 0, Math.PI * 2);
      ctx.arc(e2x, e2y, eyeR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Renders the 30x20 play board onto a full-screen high-DPI HTML5 canvas, along with
 * any pause/gameover overlay children and optional touch swipe steering.
 */
export function GameBoard({ gameState, onDirection, children }) {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const latestStateRef = useRef(gameState);
  const touchStartRef = useRef(null);

  useEffect(() => {
    latestStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = 0;

    function syncSize() {
      const rect = frame.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(rect.width * dpr);
      const targetH = Math.floor(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: rect.width, height: rect.height };
    }

    function render(nowMs) {
      const dims = syncSize();
      if (dims) {
        const { width, height } = dims;
        const { cols, rows, player, cpu, apple, outcome } = latestStateRef.current;
        const cellW = width / cols;
        const cellH = height / rows;

        // Arena background
        ctx.fillStyle = "#070b13";
        ctx.fillRect(0, 0, width, height);

        // Subtle gridlines
        ctx.strokeStyle = "rgba(148, 163, 184, 0.075)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let c = 1; c < cols; c += 1) {
          const x = Math.round(c * cellW) + 0.5;
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let r = 1; r < rows; r += 1) {
          const y = Math.round(r * cellH) + 0.5;
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        // Apple orb with pulse
        if (apple) {
          const pulse = 1 + Math.sin(nowMs * 0.005) * 0.08;
          const ax = apple.x * cellW + cellW / 2;
          const ay = apple.y * cellH + cellH / 2;
          const radius = Math.min(cellW, cellH) * 0.37 * pulse;

          ctx.save();
          ctx.shadowColor = "rgba(239, 68, 68, 0.85)";
          ctx.shadowBlur = 16;
          const grad = ctx.createRadialGradient(
            ax - radius * 0.25,
            ay - radius * 0.25,
            radius * 0.1,
            ax,
            ay,
            radius
          );
          grad.addColorStop(0, "#fca5a5");
          grad.addColorStop(0.45, "#ef4444");
          grad.addColorStop(1, "#b91c1c");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ax, ay, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Snakes
        drawSnake(ctx, cpu, cellW, cellH, "cpu");
        drawSnake(ctx, player, cellW, cellH, "player");

        // Clash burst marker
        if (outcome?.clashPoint && !isOutOfBounds(outcome.clashPoint, cols, rows)) {
          const cx = outcome.clashPoint.x * cellW + cellW / 2;
          const cy = outcome.clashPoint.y * cellH + cellH / 2;
          const ringR = Math.min(cellW, cellH) * 0.52;

          ctx.save();
          ctx.shadowColor = "rgba(250, 204, 21, 0.95)";
          ctx.shadowBlur = 18;
          ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      animId = window.requestAnimationFrame(render);
    }

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
    };
  }, []);

  function handleTouchStart(event) {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event) {
    if (!touchStartRef.current || !onDirection) return;
    const touch = event.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) >= Math.abs(dy)) {
      onDirection(dx > 0 ? "RIGHT" : "LEFT");
    } else {
      onDirection(dy > 0 ? "DOWN" : "UP");
    }
  }

  return (
    <div className="board-stage">
      <div
        className="board-frame"
        ref={frameRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          className="game-canvas"
          role="img"
          aria-label="Snake fight play board canvas"
        />
        {children}
      </div>
    </div>
  );
}
