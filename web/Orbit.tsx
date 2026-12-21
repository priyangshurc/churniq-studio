import React, { useEffect, useRef } from "react";

// Orthographic projection of a rippling torus. Rotate its surface with the pointer.
export function Orbit({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    let frame = 0,
      prev = -100,
      t = 0,
      dx = 0,
      dy = 0;
    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      dx = (e.clientX - b.left) / b.width - 0.5;
      dy = (e.clientY - b.top) / b.height - 0.5;
    };
    const colors = [
      "#4834ee",
      "#6b48fd",
      "#997aff",
      "#d3b4ff",
      "#fbebff",
      "#ffa0eb",
      "#9666fe",
      "#6442eb",
      "#5541fd",
      "#829eff",
      "#bcf7ff",
    ];
    function draw(ms: number) {
      if (!paused) frame = requestAnimationFrame(draw);
      if (ms - prev < 40) return;
      prev = ms;
      t += 0.009;
      ctx.clearRect(0, 0, 1100, 1000);
      const { cos, sin, PI } = Math;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 630; i++) {
        ctx.fillStyle = i % 7 ? "#907aea77" : "#fff";
        ctx.globalAlpha = 0.44 + 0.36 * sin(i + t * 4);
        ctx.fillRect(
          (i * 353.57) % 1100,
          (i * i * 23.76) % 1000,
          1 + (i % 3),
          1 + (i % 3),
        );
      }
      for (let j = 0; j < 145; j++) {
        const v = (j * 2 * PI) / 145;
        ctx.beginPath();
        ctx.strokeStyle = colors[Math.floor((j / 145) * colors.length)];
        ctx.globalAlpha = 0.11 + 0.28 * Math.pow(cos(5 * v + t), 8);
        ctx.lineWidth = j % 6 === 0 ? 1.9 : 0.85;
        for (let i = 0; i <= 310; i++) {
          const u = (i * PI * 2) / 310;
          const a = v + 2 * u + t + sin(3 * u + t) * 0.6;
          const radius = 126 + 34 * cos(3 * u + t) + 18 * sin(6 * u - v);
          const r = 291 + radius * cos(a) + 34 * sin(3 * u + t);
          const x = r * cos(u),
            y = r * sin(u),
            z = radius * sin(a) + 114 * sin(2 * u + t + dx);
          const tilt = 0.72 + dy * 0.4,
            h = y * cos(tilt) - z * sin(tilt);
          const angle = -0.58 + 0.18 * sin(t) + dx * 0.4;
          const px = 550 + x * cos(angle) - h * sin(angle),
            py = 500 + x * sin(angle) + h * cos(angle);
          ctx.lineTo(px, py);
          if ((i + j * 7) % 39 === 0) {
            ctx.fillStyle = colors[(i + j) % 11];
            ctx.fillRect(px, py, 3, 3);
          }
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    draw(0);
    canvas.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", move);
    };
  }, [paused]);
  return (
    <canvas
      ref={ref}
      width="1100"
      height="1000"
      aria-label="Decorative rotating filament sculpture"
    />
  );
}
