"use client";

import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { useTheme } from "@astryxdesign/core/theme";
import { VStack } from "@astryxdesign/core/VStack";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  OPTION1_WORLD_HEIGHT,
  OPTION1_WORLD_WIDTH,
} from "../data/option1.data";
import type { MapPolylinePoint, TrailMapSegment } from "../types/trail-data.types";

export interface NetworkMapCanvasProps {
  segments: readonly TrailMapSegment[];
  selectedId: string;
  onSelectSegment?: (id: string) => void;
  showAccuracyBand?: boolean;
  height?: "md" | "lg";
  ariaLabel?: string;
}

const CONTOUR_GROUP_A = {
  cx: 480,
  cy: 150,
  angleRad: (-18 * Math.PI) / 180,
  radii: [
    [40, 26],
    [80, 52],
    [125, 82],
    [175, 116],
    [230, 152],
    [290, 190],
    [360, 235],
  ] as const,
};

const CONTOUR_GROUP_B = {
  cx: 150,
  cy: 260,
  angleRad: (12 * Math.PI) / 180,
  radii: [
    [30, 20],
    [65, 45],
    [105, 72],
    [150, 100],
  ] as const,
};

function distanceToSegmentSquared(
  p: MapPolylinePoint,
  a: MapPolylinePoint,
  b: MapPolylinePoint,
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const px = p.x - a.x;
    const py = p.y - a.y;
    return px * px + py * py;
  }
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  const distX = p.x - projX;
  const distY = p.y - projY;
  return distX * distX + distY * distY;
}

function drawSmoothPolyline(
  ctx: CanvasRenderingContext2D,
  points: readonly MapPolylinePoint[],
  toScreen: (pt: MapPolylinePoint) => MapPolylinePoint,
) {
  if (points.length < 2) return;
  const mapped = points.map(toScreen);
  ctx.beginPath();
  ctx.moveTo(mapped[0].x, mapped[0].y);

  if (mapped.length === 2) {
    ctx.lineTo(mapped[1].x, mapped[1].y);
    return;
  }

  for (let i = 1; i < mapped.length - 1; i++) {
    const midX = (mapped[i].x + mapped[i + 1].x) / 2;
    const midY = (mapped[i].y + mapped[i + 1].y) / 2;
    ctx.quadraticCurveTo(mapped[i].x, mapped[i].y, midX, midY);
  }
  const last = mapped[mapped.length - 1];
  ctx.lineTo(last.x, last.y);
}

function LegendSwatchCanvas({
  variant,
}: {
  variant: "approved" | "pending" | "selected";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { token } = useTheme();

  const approvedColor = token("--color-data-categorical-green");
  const pendingColor = token("--color-warning");
  const selectedColor = token("--color-data-categorical-orange");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 24 * dpr;
    canvas.height = 8 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 24, 8);

    ctx.lineCap = "round";
    ctx.beginPath();
    if (variant === "pending") {
      ctx.setLineDash([5, 3]);
      ctx.strokeStyle = pendingColor;
      ctx.lineWidth = 3;
    } else if (variant === "selected") {
      ctx.setLineDash([]);
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = 4;
    } else {
      ctx.setLineDash([]);
      ctx.strokeStyle = approvedColor;
      ctx.lineWidth = 3;
    }
    ctx.moveTo(2, 4);
    ctx.lineTo(22, 4);
    ctx.stroke();
  }, [variant, approvedColor, pendingColor, selectedColor]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={8}
      className="block h-2 w-6 shrink-0"
      aria-hidden="true"
    />
  );
}

export function NetworkMapCanvas({
  segments,
  selectedId,
  onSelectSegment,
  showAccuracyBand = false,
  height = "md",
  ariaLabel = "Map showing approved, pending and selected path lines",
}: NetworkMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const { token } = useTheme();

  const terrainColor = token("--color-data-shamrock-1");
  const contourColor = token("--color-data-shamrock-2");
  const riverColor = token("--color-data-categorical-cyan");
  const approvedColor = token("--color-data-categorical-green");
  const pendingColor = token("--color-warning");
  const rejectedColor = token("--color-data-categorical-red");
  const selectedColor = token("--color-data-categorical-orange");
  const surfaceColor = token("--color-background-surface");

  const selectedSegment = useMemo(
    () => segments.find((seg) => seg.id === selectedId) ?? segments[0] ?? null,
    [segments, selectedId],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = canvas.clientWidth || OPTION1_WORLD_WIDTH;
      const heightPx = canvas.clientHeight || OPTION1_WORLD_HEIGHT;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.max(1, Math.round(width * dpr));
      const pixelH = Math.max(1, Math.round(heightPx * dpr));

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, heightPx);

      const baseScale = Math.max(
        width / OPTION1_WORLD_WIDTH,
        heightPx / OPTION1_WORLD_HEIGHT,
      );
      const scale = baseScale * zoom;
      const toScreen = (pt: MapPolylinePoint): MapPolylinePoint => ({
        x: width / 2 + (pt.x - OPTION1_WORLD_WIDTH / 2) * scale,
        y: heightPx / 2 + (pt.y - OPTION1_WORLD_HEIGHT / 2) * scale,
      });

      // 1. Terrain background
      ctx.fillStyle = terrainColor;
      ctx.fillRect(0, 0, width, heightPx);

      // 2. Topographic contour ellipses
      ctx.strokeStyle = contourColor;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([]);

      for (const group of [CONTOUR_GROUP_A, CONTOUR_GROUP_B]) {
        const center = toScreen({ x: group.cx, y: group.cy });
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(group.angleRad);
        for (const [rx, ry] of group.radii) {
          ctx.beginPath();
          ctx.ellipse(0, 0, rx * scale, ry * scale, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. River path: M0 60 C 120 90, 200 20, 320 70 S 560 40, 760 100
      ctx.save();
      ctx.strokeStyle = riverColor;
      ctx.lineWidth = Math.max(6, 9 * scale);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      const r0 = toScreen({ x: 0, y: 60 });
      const r1 = toScreen({ x: 120, y: 90 });
      const r2 = toScreen({ x: 200, y: 20 });
      const r3 = toScreen({ x: 320, y: 70 });
      // Reflected control point for S 560 40: 2*320 - 200 = 440, 2*70 - 20 = 120
      const r4 = toScreen({ x: 440, y: 120 });
      const r5 = toScreen({ x: 560, y: 40 });
      const r6 = toScreen({ x: 760, y: 100 });
      ctx.moveTo(r0.x, r0.y);
      ctx.bezierCurveTo(r1.x, r1.y, r2.x, r2.y, r3.x, r3.y);
      ctx.bezierCurveTo(r4.x, r4.y, r5.x, r5.y, r6.x, r6.y);
      ctx.stroke();
      ctx.restore();

      // 4. Optional GPS accuracy band
      if (showAccuracyBand) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.16;
        for (const segment of segments) {
          drawSmoothPolyline(ctx, segment.points, toScreen);
          ctx.strokeStyle =
            segment.status === "rejected"
              ? rejectedColor
              : segment.status === "pending"
                ? pendingColor
                : approvedColor;
          ctx.lineWidth = Math.max(10, segment.accuracyMeters * 2.1 * scale);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Base trail/gully segments (non-selected)
      for (const segment of segments) {
        if (segment.id === selectedSegment?.id) continue;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        drawSmoothPolyline(ctx, segment.points, toScreen);

        if (segment.status === "pending") {
          ctx.strokeStyle = pendingColor;
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 6]);
        } else if (segment.status === "rejected") {
          ctx.strokeStyle = rejectedColor;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([4, 4]);
        } else {
          ctx.strokeStyle = approvedColor;
          ctx.lineWidth = segment.category === "gully" ? 2.5 : 3;
          ctx.setLineDash([]);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 6. Selected segment with casing + endpoints
      if (selectedSegment && selectedSegment.points.length >= 2) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.setLineDash([]);

        drawSmoothPolyline(ctx, selectedSegment.points, toScreen);
        ctx.strokeStyle = surfaceColor;
        ctx.lineWidth = 9;
        ctx.stroke();

        drawSmoothPolyline(ctx, selectedSegment.points, toScreen);
        ctx.strokeStyle = selectedColor;
        ctx.lineWidth = 4;
        ctx.stroke();

        const start = toScreen(selectedSegment.points[0]);
        const end = toScreen(
          selectedSegment.points[selectedSegment.points.length - 1],
        );

        ctx.beginPath();
        ctx.arc(start.x, start.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = surfaceColor;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = selectedColor;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(end.x, end.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = selectedColor;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = surfaceColor;
        ctx.stroke();

        ctx.restore();
      }
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [
    segments,
    selectedSegment,
    zoom,
    showAccuracyBand,
    terrainColor,
    contourColor,
    riverColor,
    approvedColor,
    pendingColor,
    rejectedColor,
    selectedColor,
    surfaceColor,
  ]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSelectSegment || segments.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const baseScale = Math.max(
      rect.width / OPTION1_WORLD_WIDTH,
      rect.height / OPTION1_WORLD_HEIGHT,
    );
    const scale = baseScale * zoom;
    const worldPoint: MapPolylinePoint = {
      x: (clickX - rect.width / 2) / scale + OPTION1_WORLD_WIDTH / 2,
      y: (clickY - rect.height / 2) / scale + OPTION1_WORLD_HEIGHT / 2,
    };

    let bestId: string | null = null;
    let bestDistSq = 22 * 22;

    for (const seg of segments) {
      for (let i = 0; i < seg.points.length - 1; i++) {
        const dSq = distanceToSegmentSquared(
          worldPoint,
          seg.points[i],
          seg.points[i + 1],
        );
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestId = seg.id;
        }
      }
    }

    if (bestId) {
      onSelectSegment(bestId);
    }
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(2, Number((prev + 0.2).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(0.85, Number((prev - 0.2).toFixed(2))));
  };

  const selectedLegendText = selectedSegment
    ? `Selected: ${selectedSegment.id}, ${selectedSegment.distanceKm.toFixed(1)} km`
    : "No path selected";

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-[#EBF5EE] ring-1 ring-[#8EB69B]/25">
      <canvas
        ref={canvasRef}
        width={OPTION1_WORLD_WIDTH}
        height={height === "lg" ? 448 : OPTION1_WORLD_HEIGHT}
        onClick={handleCanvasClick}
        className={
          height === "lg"
            ? "block h-[420px] w-full cursor-pointer object-cover"
            : "block h-[340px] w-full cursor-pointer object-cover"
        }
        role="img"
        aria-label={ariaLabel}
      />

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-xl bg-white/95 px-3.5 py-2.5 shadow-[0_8px_20px_-6px_rgba(5,31,32,0.16)] backdrop-blur-sm">
        <VStack gap={1.5}>
          <HStack gap={2} vAlign="center">
            <LegendSwatchCanvas variant="approved" />
            <Text type="supporting" className="text-[0.75rem] text-[#051F20]">
              Approved path
            </Text>
          </HStack>
          <HStack gap={2} vAlign="center">
            <LegendSwatchCanvas variant="pending" />
            <Text type="supporting" className="text-[0.75rem] text-[#051F20]">
              Waiting for review
            </Text>
          </HStack>
          <HStack gap={2} vAlign="center">
            <LegendSwatchCanvas variant="selected" />
            <Text type="supporting" weight="semibold" className="text-[0.75rem] text-[#051F20]">
              {selectedLegendText}
            </Text>
          </HStack>
        </VStack>
      </div>

      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          label="Zoom in"
          isDisabled={zoom >= 2}
          onClick={handleZoomIn}
          className="h-8 w-8 rounded-lg border-0 bg-white/95 p-0 text-[#051F20] shadow-[0_4px_12px_-4px_rgba(5,31,32,0.2)] hover:bg-white"
        >
          +
        </Button>
        <Button
          variant="secondary"
          size="sm"
          label="Zoom out"
          isDisabled={zoom <= 0.85}
          onClick={handleZoomOut}
          className="h-8 w-8 rounded-lg border-0 bg-white/95 p-0 text-[#051F20] shadow-[0_4px_12px_-4px_rgba(5,31,32,0.2)] hover:bg-white"
        >
          −
        </Button>
      </div>
    </div>
  );
}
