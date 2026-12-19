"use client";

import { useTheme } from "@astryxdesign/core/theme";
import { useEffect, useRef, useState } from "react";
import { useThemeMode } from "@/providers";
import type { WeeklyMappedPoint } from "../types/trail-data.types";

export interface WeeklyBarsCanvasProps {
  bars: readonly WeeklyMappedPoint[];
  ariaLabel?: string;
}

function drawRoundedTopRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  topRadius: number,
  bottomRadius: number,
) {
  const tr = Math.min(topRadius, w / 2, h / 2);
  const br = Math.min(bottomRadius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + tr, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + br, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - br);
  ctx.lineTo(x, y + tr);
  ctx.quadraticCurveTo(x, y, x + tr, y);
  ctx.closePath();
}

function resolveCanvasFontFamily(canvas: HTMLCanvasElement): string {
  const computed = window.getComputedStyle(canvas).fontFamily;
  const cleaned = computed
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !part.includes("var("))
    .join(", ");
  return cleaned || "Inter, system-ui, sans-serif";
}

export function WeeklyBarsCanvas({
  bars,
  ariaLabel = "Kilometres mapped per week for approved paths",
}: WeeklyBarsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { token } = useTheme();
  const { mode } = useThemeMode();

  const barDefaultColor = token("--color-data-shamrock-3");
  const barHighlightColor = token("--color-accent");
  const textPrimary = token("--color-text-primary");
  const textSecondary = token("--color-text-secondary");
  const borderColor = token("--color-border");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || bars.length === 0) return;

    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const resolvedFontFamily = resolveCanvasFontFamily(canvas);

      const width = canvas.clientWidth || 560;
      const height = canvas.clientHeight || 190;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const topPad = 24;
      const bottomPad = 28;
      const chartHeight = Math.max(40, height - topPad - bottomPad);
      const baselineY = topPad + chartHeight;

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, baselineY + 0.5);
      ctx.lineTo(width, baselineY + 0.5);
      ctx.stroke();

      const maxVal = Math.max(1, ...bars.map((b) => b.kilometres));
      const count = bars.length;
      const slotGap = Math.min(14, Math.max(6, width * 0.018));
      const slotWidth = Math.max(20, (width - slotGap * (count - 1)) / count);
      const barWidth = Math.min(56, Math.max(14, slotWidth * 0.85));

      bars.forEach((bar, index) => {
        const slotX = index * (slotWidth + slotGap);
        const barX = slotX + (slotWidth - barWidth) / 2;
        const barH = Math.max(8, Math.round((bar.kilometres / maxVal) * (chartHeight - 8)));
        const barY = baselineY - barH;
        const active = bar.isHighlighted || hoveredIndex === index;

        ctx.fillStyle = active ? barHighlightColor : barDefaultColor;
        drawRoundedTopRect(ctx, barX, barY, barWidth, barH, 8, 4);
        ctx.fill();

        ctx.fillStyle = textPrimary;
        ctx.font = `600 12.5px ${resolvedFontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(String(bar.kilometres), slotX + slotWidth / 2, barY - 6);

        ctx.fillStyle = textSecondary;
        ctx.font = `500 12px ${resolvedFontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(bar.weekLabel, slotX + slotWidth / 2, baselineY + 8);
      });
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [
    bars,
    hoveredIndex,
    barDefaultColor,
    barHighlightColor,
    textPrimary,
    textSecondary,
    borderColor,
    mode,
  ]);

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || bars.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const slotWidth = rect.width / bars.length;
    const idx = Math.min(bars.length - 1, Math.max(0, Math.floor(x / slotWidth)));
    setHoveredIndex(idx);
  };

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={190}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredIndex(null)}
      className="block h-48 w-full"
      role="img"
      aria-label={ariaLabel}
    />
  );
}
