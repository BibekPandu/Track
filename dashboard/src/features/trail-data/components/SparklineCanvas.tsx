"use client";

import { useTheme } from "@astryxdesign/core/theme";
import { useEffect, useRef } from "react";
import { useThemeMode } from "@/providers";
import type { KpiTone } from "../types/trail-data.types";

export interface SparklineCanvasProps {
  values: readonly number[];
  tone?: KpiTone;
  ariaLabel: string;
}

const TONE_TOKEN: Record<KpiTone, string> = {
  success: "--color-success",
  warning: "--color-warning",
  error: "--color-error",
};

export function SparklineCanvas({
  values,
  tone = "success",
  ariaLabel,
}: SparklineCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { token } = useTheme();
  const { mode } = useThemeMode();

  const strokeColor = token(TONE_TOKEN[tone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || values.length === 0) return;

    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = canvas.clientWidth || 72;
      const height = canvas.clientHeight || 32;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const minVal = Math.min(...values);
      const maxVal = Math.max(...values);
      const range = Math.max(1, maxVal - minVal);
      const padX = 3;
      const padY = 4;
      const innerW = Math.max(1, width - padX * 2);
      const innerH = Math.max(1, height - padY * 2);

      const points = values.map((v, i) => ({
        x: padX + (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW),
        y: padY + (1 - (v - minVal) / range) * innerH,
      }));

      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      const last = points[points.length - 1];
      if (last) {
        ctx.beginPath();
        ctx.arc(last.x, last.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.fill();
      }
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [values, strokeColor, mode]);

  return (
    <canvas
      ref={canvasRef}
      width={72}
      height={32}
      className="block h-8 w-18 shrink-0"
      role="img"
      aria-label={ariaLabel}
    />
  );
}
