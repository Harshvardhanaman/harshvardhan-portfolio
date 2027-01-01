"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Film, LayoutGrid, Leaf, X } from "lucide-react";
import { soundEngine } from "@/lib/soundEngine";

interface MediaItem {
  fileId: string;
  key: string;
  title: string;
  url: string;
  thumbUrl: string;
  fullUrl: string;
  width: number | null;
  height: number | null;
  isVideo: boolean;
  uploadedAt: string;
  takenDate?: string | null;
}

interface MediaTreeGalleryProps {
  folder: "campus" | "travel" | "projects" | "portraits" | "broll";
  heading?: string;
  emptyTitle?: string;
  emptyHint?: string;
  hideWhenEmpty?: boolean;
  defaultView?: "tree" | "compact";
}

interface Point {
  x: number;
  y: number;
}

interface CubicCurve {
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
}

interface LeafSprite {
  x: number;
  y: number;
  angleDeg: number;
  length: number;
  width: number;
  color: string;
  veinColor: string;
  layer: "back" | "front";
}

interface BranchGeometry {
  id: string;
  outlinePath: string;
  ridgePaths: string[];
  fill: string;
  isPrimary: boolean;
}

interface FruitPlacement {
  item: MediaItem;
  index: number;
  anchorX: number;
  anchorY: number;
  ropeLen: number;
  cardW: number;
  cardH: number;
  swayDeg: number;
  swayDur: number;
  swayDelay: number;
  ropeCurveX: number;
}

interface TreeLayout {
  width: number;
  height: number;
  groundY: number;
  trunkPath: string;
  trunkRidges: string[];
  roots: BranchGeometry[];
  mossPatches: Array<{ x: number; y: number; rx: number; ry: number; rot: number; fill: string }>;
  branches: BranchGeometry[];
  leavesBack: LeafSprite[];
  leavesFront: LeafSprite[];
  fruits: FruitPlacement[];
  grassBlades: Array<{ d: string; color: string }>;
}

const LEAF_BACK_PALETTE = ["#0e2414", "#14301c", "#193b21", "#1e4426"];
const LEAF_FRONT_PALETTE = ["#244d2a", "#2e6132", "#3a7338", "#4d8541", "#639a4e", "#76aa5d"];
const LEAF_VEIN_DARK = "#1a3820";
const LEAF_VEIN_LIGHT = "#8dbb71";

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function evalCubic(c: CubicCurve, t: number): Point {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * c.p0.x + 3 * mt2 * t * c.p1.x + 3 * mt * t2 * c.p2.x + t2 * t * c.p3.x,
    y: mt2 * mt * c.p0.y + 3 * mt2 * t * c.p1.y + 3 * mt * t2 * c.p2.y + t2 * t * c.p3.y,
  };
}

function evalCubicTangent(c: CubicCurve, t: number): Point {
  const mt = 1 - t;
  return {
    x:
      3 * mt * mt * (c.p1.x - c.p0.x) +
      6 * mt * t * (c.p2.x - c.p1.x) +
      3 * t * t * (c.p3.x - c.p2.x),
    y:
      3 * mt * mt * (c.p1.y - c.p0.y) +
      6 * mt * t * (c.p2.y - c.p1.y) +
      3 * t * t * (c.p3.y - c.p2.y),
  };
}

function findPointAtX(c: CubicCurve, targetX: number): { point: Point; t: number } {
  const increasing = c.p3.x >= c.p0.x;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) * 0.5;
    const p = evalCubic(c, mid);
    if ((increasing && p.x < targetX) || (!increasing && p.x > targetX)) lo = mid;
    else hi = mid;
  }
  const t = Math.max(0.05, Math.min(0.96, (lo + hi) * 0.5));
  return { point: evalCubic(c, t), t };
}

function buildTaperedBranch(
  curve: CubicCurve,
  startWidth: number,
  endWidth: number,
  steps = 14
): { outlinePath: string; ridgePaths: string[] } {
  const leftSide: Point[] = [];
  const rightSide: Point[] = [];
  const ridgeA: Point[] = [];
  const ridgeB: Point[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = evalCubic(curve, t);
    const tan = evalCubicTangent(curve, t);
    const len = Math.hypot(tan.x, tan.y) || 1;
    const nx = -tan.y / len;
    const ny = tan.x / len;
    const halfW = (startWidth * Math.pow(1 - t, 0.85) + endWidth * Math.pow(t, 0.85)) * 0.5;

    leftSide.push({ x: pt.x + nx * halfW, y: pt.y + ny * halfW });
    rightSide.push({ x: pt.x - nx * halfW, y: pt.y - ny * halfW });

    if (i >= 1 && i <= steps - 2) {
      ridgeA.push({ x: pt.x + nx * halfW * 0.34, y: pt.y + ny * halfW * 0.34 });
      ridgeB.push({ x: pt.x - nx * halfW * 0.28, y: pt.y - ny * halfW * 0.28 });
    }
  }

  const pts = [...leftSide, ...rightSide.reverse()];
  const outlinePath =
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") +
    " Z";

  const makePolyline = (arr: Point[]) =>
    arr.length >= 2
      ? arr.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
      : "";

  return { outlinePath, ridgePaths: [makePolyline(ridgeA), makePolyline(ridgeB)].filter(Boolean) };
}

function addLeafCluster(
  rng: () => number,
  origin: Point,
  baseAngleDeg: number,
  count: number,
  scale: number,
  backOut: LeafSprite[],
  frontOut: LeafSprite[]
): void {
  for (let i = 0; i < count; i++) {
    const isBack = i < Math.ceil(count * 0.45);
    const spread = (rng() - 0.5) * 145;
    const radialOffset = 2 + rng() * 20 * scale;
    const angleRad = ((baseAngleDeg + spread) * Math.PI) / 180;
    const length = (22 + rng() * 24) * scale;
    const width = (8 + rng() * 8) * scale;
    const sprite: LeafSprite = {
      x: origin.x + Math.cos(angleRad) * radialOffset * 0.55,
      y: origin.y + Math.sin(angleRad) * radialOffset * 0.48,
      angleDeg: baseAngleDeg + spread,
      length,
      width,
      color: isBack
        ? LEAF_BACK_PALETTE[Math.floor(rng() * LEAF_BACK_PALETTE.length)]
        : LEAF_FRONT_PALETTE[Math.floor(rng() * LEAF_FRONT_PALETTE.length)],
      veinColor: isBack ? LEAF_VEIN_DARK : LEAF_VEIN_LIGHT,
      layer: isBack ? "back" : "front",
    };
    if (isBack) backOut.push(sprite);
    else frontOut.push(sprite);
  }
}

function computeFruitSize(
  rawRatio: number,
  targetArea: number,
  maxW: number,
  maxH: number,
  minSide: number
): { w: number; h: number } {
  const ratio = Math.max(0.45, Math.min(2.6, rawRatio || 1.25));
  let w = Math.sqrt(targetArea * ratio);
  let h = w / ratio;

  if (w > maxW) {
    w = maxW;
    h = w / ratio;
  }
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  if (w < minSide) {
    w = minSide;
    h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
  }
  if (h < minSide) {
    h = minSide;
    w = h * ratio;
    if (w > maxW) {
      w = maxW;
      h = w / ratio;
    }
  }
  return { w: Math.round(w), h: Math.round(h) };
}

function buildTreeLayout(
  items: MediaItem[],
  containerWidth: number,
  measuredRatios: Record<string, number>,
  folder: string
): TreeLayout {
  const W = Math.max(300, Math.min(1216, Math.round(containerWidth)));
  const isMobile = W < 640;
  const isWide = W >= 1040;
  const rng = createRng(
    hashString(`${folder}:${items.length}:${items.map((i) => i.fileId).join(",")}`)
  );
  const leafDensity = items.length > 48 ? 0.55 : items.length > 24 ? 0.78 : 1;

  const baseTrunkX = isMobile ? 38 : W * 0.5;
  const trunkAmp = isMobile ? 5 : Math.min(18, W * 0.015);
  const trunkFreq = 0.0042;
  const trunkPhase = rng() * Math.PI * 2;
  const trunkCenterAtY = (y: number) =>
    baseTrunkX + Math.sin(y * trunkFreq + trunkPhase) * trunkAmp;

  const branches: BranchGeometry[] = [];
  const leavesBack: LeafSprite[] = [];
  const leavesFront: LeafSprite[] = [];
  const fruits: FruitPlacement[] = [];

  const getRatio = (item: MediaItem) => {
    const measured = measuredRatios[item.fileId];
    if (measured && measured > 0) return measured;
    if (item.width && item.height && item.width > 0 && item.height > 0) {
      return item.width / item.height;
    }
    return item.isVideo ? 16 / 9 : 4 / 3;
  };

  let currentY = isMobile ? 168 : 216;

  interface TierPlan {
    left: Array<{ item: MediaItem; idx: number }>;
    right: Array<{ item: MediaItem; idx: number }>;
  }

  const tiers: TierPlan[] = [];
  let cursor = 0;

  if (isMobile) {
    while (cursor < items.length) {
      tiers.push({ left: [], right: [{ item: items[cursor], idx: cursor }] });
      cursor += 1;
    }
  } else {
    let tierIndex = 0;
    while (cursor < items.length) {
      const remaining = items.length - cursor;
      const useFourPerTier = isWide && tierIndex > 0 && remaining >= 4 && tierIndex % 2 === 1;

      if (useFourPerTier) {
        tiers.push({
          left: [
            { item: items[cursor], idx: cursor },
            { item: items[cursor + 1], idx: cursor + 1 },
          ],
          right: [
            { item: items[cursor + 2], idx: cursor + 2 },
            { item: items[cursor + 3], idx: cursor + 3 },
          ],
        });
        cursor += 4;
      } else if (remaining >= 2) {
        tiers.push({
          left: [{ item: items[cursor], idx: cursor }],
          right: [{ item: items[cursor + 1], idx: cursor + 1 }],
        });
        cursor += 2;
      } else {
        const onRight = tierIndex % 2 === 0;
        tiers.push({
          left: onRight ? [] : [{ item: items[cursor], idx: cursor }],
          right: onRight ? [{ item: items[cursor], idx: cursor }] : [],
        });
        cursor += 1;
      }
      tierIndex += 1;
    }
  }

  const placeSideLimb = (
    side: -1 | 1,
    slotItems: Array<{ item: MediaItem; idx: number }>,
    tierBaseY: number,
    tierProgress: number
  ): number => {
    const trunkX = trunkCenterAtY(tierBaseY + 34);
    const trunkHalf = isMobile ? 13 : 16 + tierProgress * 16;
    const edgePad = isMobile ? 16 : 24;
    const availSpace =
      side === 1 ? W - edgePad - (trunkX + trunkHalf + 10) : trunkX - trunkHalf - 10 - edgePad;

    if (slotItems.length === 0) {
      const reach = Math.min(availSpace * (0.58 + rng() * 0.2), isWide ? 288 : 208);
      const forkY = tierBaseY + 42 + rng() * 14;
      const tipX = trunkX + side * Math.max(88, reach);
      const tipY = tierBaseY - 10 + rng() * 28;
      const limb: CubicCurve = {
        p0: { x: trunkX + side * (trunkHalf * 0.25), y: forkY },
        p1: { x: trunkX + side * reach * 0.36, y: tierBaseY - 24 - rng() * 16 },
        p2: { x: trunkX + side * reach * 0.72, y: tierBaseY - 6 + rng() * 14 },
        p3: { x: tipX, y: tipY },
      };
      const built = buildTaperedBranch(limb, 13 + tierProgress * 5, 2.5, 12);
      branches.push({
        id: `bal-${side}-${tierBaseY}`,
        outlinePath: built.outlinePath,
        ridgePaths: built.ridgePaths,
        fill: "#3b2a1e",
        isPrimary: true,
      });

      const sprCount = Math.max(2, Math.round(4 * leafDensity));
      for (let s = 1; s <= sprCount; s++) {
        const pt = evalCubic(limb, s / (sprCount + 0.3));
        const ang = side === 1 ? -32 + (rng() - 0.5) * 40 : 212 + (rng() - 0.5) * 40;
        const twigEnd = {
          x: pt.x + Math.cos((ang * Math.PI) / 180) * (36 + rng() * 26),
          y: pt.y + Math.sin((ang * Math.PI) / 180) * (28 + rng() * 22),
        };
        const tb = buildTaperedBranch(
          {
            p0: pt,
            p1: { x: (pt.x + twigEnd.x) * 0.5, y: pt.y - 12 },
            p2: { x: twigEnd.x - side * 8, y: twigEnd.y - 4 },
            p3: twigEnd,
          },
          4.8,
          1.4,
          7
        );
        branches.push({
          id: `baltwig-${side}-${tierBaseY}-${s}`,
          outlinePath: tb.outlinePath,
          ridgePaths: [],
          fill: "#483426",
          isPrimary: false,
        });
        addLeafCluster(rng, twigEnd, ang, Math.max(5, Math.round(8 * leafDensity)), 0.95 + rng() * 0.25, leavesBack, leavesFront);
      }
      addLeafCluster(rng, limb.p3, side === 1 ? -12 : 192, Math.max(7, Math.round(11 * leafDensity)), 1.1, leavesBack, leavesFront);
      return tierBaseY + 72;
    }

    const count = slotItems.length;
    const gapBetween = 24;
    const usableW = Math.max(120, availSpace - (count > 1 ? gapBetween : 0) - 16);
    const maxCardW = isMobile
      ? Math.min(264, usableW)
      : count === 1
        ? Math.min(336, usableW * 0.86)
        : Math.min(232, usableW * 0.5);
    const maxCardH = isMobile ? 320 : count === 1 ? 328 : 248;
    const targetArea = isMobile
      ? Math.min(48000, W * 112)
      : count === 1
        ? Math.min(62000, W * 54)
        : Math.min(35000, W * 31);
    const minSide = isMobile ? 128 : count === 1 ? 140 : 112;

    const sized = slotItems.map((slot) => {
      const sz = computeFruitSize(getRatio(slot.item), targetArea, maxCardW, maxCardH, minSide);
      return { ...slot, w: sz.w, h: sz.h };
    });

    if (count > 1) {
      const totalW = sized.reduce((acc, s) => acc + s.w, 0);
      if (totalW > usableW) {
        const shrink = usableW / totalW;
        sized.forEach((s) => {
          s.w = Math.round(s.w * shrink);
          s.h = Math.round(s.h * shrink);
        });
      }
    }

    const centerXs: number[] = [];
    if (isMobile) {
      const s0 = sized[0];
      const slack = Math.max(0, availSpace - s0.w - 8);
      centerXs.push(trunkX + trunkHalf + 16 + s0.w * 0.5 + slack * (0.25 + (s0.idx % 3) * 0.25));
    } else if (count === 1) {
      const s0 = sized[0];
      const slack = Math.max(0, availSpace - s0.w - 24);
      centerXs.push(trunkX + side * (trunkHalf + 24 + s0.w * 0.5 + slack * Math.min(0.88, 0.28 + tierProgress * 0.24 + rng() * 0.22)));
    } else {
      const [inner, outer] = sized;
      const innerStart = trunkX + side * (trunkHalf + 24);
      centerXs.push(
        innerStart + side * (inner.w * 0.5),
        innerStart + side * (inner.w + gapBetween + outer.w * 0.5)
      );
    }

    const outerFruitIdx = count - 1;
    const outerTipX =
      centerXs[outerFruitIdx] + side * (sized[outerFruitIdx].w * 0.5 + (isMobile ? 20 : 40) + rng() * 24);
    const span = Math.abs(outerTipX - trunkX);
    const forkY = tierBaseY + 48 + rng() * 12;
    const tipY = tierBaseY + 8 + rng() * 20;

    const mainLimb: CubicCurve = {
      p0: { x: trunkX + side * (trunkHalf * 0.2), y: forkY },
      p1: { x: trunkX + side * span * 0.34, y: tierBaseY - 22 - rng() * 14 },
      p2: { x: trunkX + side * span * 0.7, y: tierBaseY - 8 + rng() * 10 },
      p3: { x: Math.max(12, Math.min(W - 12, outerTipX)), y: tipY },
    };

    const limbBuilt = buildTaperedBranch(
      mainLimb,
      isMobile ? 12 + tierProgress * 4 : 16 + tierProgress * 8 + (count > 1 ? 4 : 0),
      2.4,
      15
    );
    branches.push({
      id: `limb-${side}-${tierBaseY}`,
      outlinePath: limbBuilt.outlinePath,
      ridgePaths: limbBuilt.ridgePaths,
      fill: "#3a291d",
      isPrimary: true,
    });

    const twigCount = Math.max(3, Math.round((isMobile ? 3 : count > 1 ? 6 : 4) * leafDensity));
    for (let tw = 0; tw < twigCount; tw++) {
      const basePt = evalCubic(mainLimb, 0.24 + (tw / Math.max(1, twigCount - 1)) * 0.68);
      const upwardBias = tw % 2 === 0 ? -1 : -0.35;
      const angDeg =
        side === 1 ? upwardBias * 42 + (rng() - 0.4) * 30 : 180 - upwardBias * 42 + (rng() - 0.6) * 30;
      const len = (isMobile ? 34 : 44) + rng() * 34;
      const rad = (angDeg * Math.PI) / 180;
      const endPt = {
        x: Math.max(16, Math.min(W - 16, basePt.x + Math.cos(rad) * len)),
        y: basePt.y + Math.sin(rad) * len,
      };
      const tb = buildTaperedBranch(
        {
          p0: basePt,
          p1: { x: basePt.x + side * len * 0.35, y: basePt.y - 16 },
          p2: { x: endPt.x - side * 8, y: endPt.y - 4 },
          p3: endPt,
        },
        5.2,
        1.3,
        8
      );
      branches.push({
        id: `twig-${side}-${tierBaseY}-${tw}`,
        outlinePath: tb.outlinePath,
        ridgePaths: [],
        fill: "#4a3525",
        isPrimary: false,
      });
      addLeafCluster(
        rng,
        endPt,
        angDeg,
        Math.max(5, Math.round((isMobile ? 6 : 8) * leafDensity)),
        isMobile ? 0.86 : 1.0 + rng() * 0.22,
        leavesBack,
        leavesFront
      );
    }

    addLeafCluster(rng, mainLimb.p3, side === 1 ? -14 : 194, Math.max(7, Math.round(10 * leafDensity)), isMobile ? 0.92 : 1.15, leavesBack, leavesFront);
    addLeafCluster(rng, evalCubic(mainLimb, 0.2), side === 1 ? -50 : 230, Math.max(4, Math.round(6 * leafDensity)), 0.95, leavesBack, leavesFront);

    let deepestY = tierBaseY + 72;
    sized.forEach((s, localIdx) => {
      const { point } = findPointAtX(mainLimb, centerXs[localIdx]);
      const ropeLen = Math.round((isMobile ? 28 : 32) + rng() * (count > 1 ? 24 : 20));
      const fruitBottom = point.y + ropeLen + s.h + 24;
      if (fruitBottom > deepestY) deepestY = fruitBottom;

      addLeafCluster(rng, point, side === 1 ? -35 : 215, 3, 0.72, leavesBack, leavesFront);
      fruits.push({
        item: s.item,
        index: s.idx,
        anchorX: point.x,
        anchorY: point.y,
        ropeLen,
        cardW: s.w,
        cardH: s.h,
        swayDeg: 1.1 + rng() * 1.35,
        swayDur: 4.8 + rng() * 3.4,
        swayDelay: -(rng() * 6),
        ropeCurveX: (rng() - 0.5) * 5,
      });
    });

    return deepestY;
  };

  tiers.forEach((tier, tierIdx) => {
    const progress = tiers.length <= 1 ? 0.5 : tierIdx / (tiers.length - 1);
    const tierStart = currentY;
    const leftBottom = isMobile ? tierStart : placeSideLimb(-1, tier.left, tierStart, progress);
    const rightBottom = placeSideLimb(1, tier.right, tierStart, progress);
    currentY = Math.max(leftBottom, rightBottom) + (isMobile ? 56 : 64);
  });

  const groundY = currentY + (isMobile ? 80 : 112);
  const totalHeight = groundY + (isMobile ? 72 : 96);

  const crownBaseY = isMobile ? 182 : 226;
  const crownCenterX = trunkCenterAtY(crownBaseY);
  const crownTargets = isMobile
    ? [
        { dx: -16, dy: -116, w0: 10, leafCount: 11 },
        { dx: 54, dy: -136, w0: 11, leafCount: 12 },
        { dx: 128, dy: -98, w0: 8.5, leafCount: 10 },
        { dx: 196, dy: -52, w0: 6.5, leafCount: 9 },
      ]
    : [
        { dx: -210, dy: -90, w0: 11, leafCount: 12 },
        { dx: -112, dy: -158, w0: 13, leafCount: 14 },
        { dx: -6, dy: -182, w0: 15, leafCount: 15 },
        { dx: 108, dy: -154, w0: 13, leafCount: 14 },
        { dx: 205, dy: -88, w0: 11, leafCount: 12 },
      ];

  crownTargets.forEach((ct, i) => {
    const endX = Math.max(24, Math.min(W - 24, crownCenterX + ct.dx));
    const endY = Math.max(38, crownBaseY + ct.dy);
    const shoot: CubicCurve = {
      p0: { x: crownCenterX + ct.dx * 0.06, y: crownBaseY + 12 },
      p1: { x: crownCenterX + ct.dx * 0.32, y: crownBaseY + ct.dy * 0.45 },
      p2: { x: endX - ct.dx * 0.14, y: endY + 26 },
      p3: { x: endX, y: endY },
    };
    const sb = buildTaperedBranch(shoot, ct.w0, 2.2, 12);
    branches.push({
      id: `crown-${i}`,
      outlinePath: sb.outlinePath,
      ridgePaths: sb.ridgePaths,
      fill: "#3a291d",
      isPrimary: true,
    });

    const domeAngle = Math.atan2(endY - crownBaseY, endX - crownCenterX) * (180 / Math.PI);
    addLeafCluster(rng, evalCubic(shoot, 0.56), domeAngle, Math.max(7, Math.round(ct.leafCount * 0.72 * leafDensity)), isMobile ? 1.05 : 1.32, leavesBack, leavesFront);
    addLeafCluster(rng, shoot.p3, domeAngle, Math.max(8, Math.round(ct.leafCount * leafDensity)), isMobile ? 1.1 : 1.38, leavesBack, leavesFront);
  });

  const domeSamples = isMobile ? 5 : 8;
  for (let i = 0; i < domeSamples; i++) {
    const angle = Math.PI + (i / Math.max(1, domeSamples - 1)) * Math.PI;
    const lx = Math.max(26, Math.min(W - 26, crownCenterX + Math.cos(angle) * (isMobile ? 115 : Math.min(230, W * 0.24)) + (isMobile ? 76 : 0)));
    const ly = crownBaseY - 40 + Math.sin(angle) * (isMobile ? 62 : 95);
    addLeafCluster(rng, { x: lx, y: ly }, -90 + (rng() - 0.5) * 80, Math.round(7 * leafDensity), 1.3, leavesBack, leavesFront);
  }

  const trunkTopY = crownBaseY - 8;
  const trunkSteps = Math.max(24, Math.round((groundY - trunkTopY) / 26));
  const trunkLeft: Point[] = [];
  const trunkRight: Point[] = [];
  const ridgeLines: Point[][] = [[], [], []];

  for (let i = 0; i <= trunkSteps; i++) {
    const t = i / trunkSteps;
    const y = trunkTopY + t * (groundY - trunkTopY);
    const cx = trunkCenterAtY(y);
    const halfW = (isMobile ? 11 + t * 14 : 13 + t * 24) + Math.pow(Math.max(0, (t - 0.8) / 0.2), 2.2) * (isMobile ? 18 : 34);
    trunkLeft.push({ x: cx - halfW, y });
    trunkRight.push({ x: cx + halfW, y });
    ridgeLines[0].push({ x: cx - halfW * 0.42 + Math.sin(t * 14) * 2.2, y });
    ridgeLines[1].push({ x: cx + Math.sin(t * 10 + 1.4) * 2.5, y });
    ridgeLines[2].push({ x: cx + halfW * 0.38 - Math.sin(t * 12 + 0.5) * 2.2, y });
  }

  const trunkPath =
    [...trunkLeft, ...trunkRight.reverse()]
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ") + " Z";
  const trunkRidges = ridgeLines.map((line) =>
    line.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
  );

  const mossPatches: TreeLayout["mossPatches"] = [];
  const mossCount = Math.max(3, Math.round((groundY - trunkTopY) / 220));
  for (let m = 0; m < mossCount; m++) {
    const mt = 0.2 + (m / mossCount) * 0.72;
    const my = trunkTopY + mt * (groundY - trunkTopY);
    const side = m % 2 === 0 ? -1 : 1;
    mossPatches.push({
      x: trunkCenterAtY(my) + side * (isMobile ? 7 : 12 + mt * 8),
      y: my,
      rx: 5 + rng() * 6,
      ry: 14 + rng() * 18,
      rot: side * (6 + rng() * 10),
      fill: m % 2 === 0 ? "#284b26" : "#3a6532",
    });
  }

  const groundCx = trunkCenterAtY(groundY);
  const roots: BranchGeometry[] = [];
  (isMobile ? [-26, 22, 68, 126] : [-152, -92, -38, 36, 94, 158]).forEach((dx, idx) => {
    const rb = buildTaperedBranch(
      {
        p0: { x: groundCx + (dx > 0 ? 12 : -12), y: groundY - 26 },
        p1: { x: groundCx + dx * 0.35, y: groundY + 4 },
        p2: { x: groundCx + dx * 0.72, y: groundY + 12 + (idx % 2) * 8 },
        p3: { x: Math.max(10, Math.min(W - 10, groundCx + dx)), y: groundY + 26 + (idx % 2) * 10 },
      },
      isMobile ? 16 : 22,
      3,
      10
    );
    roots.push({ id: `root-${idx}`, outlinePath: rb.outlinePath, ridgePaths: rb.ridgePaths, fill: "#2c1f16", isPrimary: true });
  });

  const grassBlades: TreeLayout["grassBlades"] = [];
  const bladeCount = isMobile ? 22 : 42;
  const moundSpan = isMobile ? 170 : Math.min(440, W * 0.48);
  for (let g = 0; g < bladeCount; g++) {
    const gx = Math.max(8, Math.min(W - 8, groundCx + (rng() - 0.5) * moundSpan));
    const gy = groundY + 14 + (Math.abs(gx - groundCx) / (moundSpan * 0.5)) * 14 + rng() * 12;
    const h = 10 + rng() * 18;
    const lean = (rng() - 0.5) * 14;
    grassBlades.push({
      d: `M${gx.toFixed(1)},${gy.toFixed(1)} Q${(gx + lean * 0.4).toFixed(1)},${(gy - h * 0.55).toFixed(1)} ${(gx + lean).toFixed(1)},${(gy - h).toFixed(1)}`,
      color: g % 3 === 0 ? "#4f7e41" : g % 2 === 0 ? "#2e572b" : "#1f3e21",
    });
  }

  return { width: W, height: totalHeight, groundY, trunkPath, trunkRidges, roots, mossPatches, branches, leavesBack, leavesFront, fruits, grassBlades };
}

function renderLeafPath(leaf: LeafSprite): string {
  const halfW = leaf.width * 0.5;
  const len = leaf.length;
  return `M 0 0 C ${(len * 0.28).toFixed(1)} ${(-halfW * 1.15).toFixed(1)}, ${(len * 0.72).toFixed(1)} ${(-halfW * 0.85).toFixed(1)}, ${len.toFixed(1)} 0 C ${(len * 0.72).toFixed(1)} ${(halfW * 0.85).toFixed(1)}, ${(len * 0.28).toFixed(1)} ${(halfW * 1.15).toFixed(1)}, 0 0 Z`;
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

function getDisplayDate(item: MediaItem): string {
  return (item.takenDate || "").trim() || formatDate(item.uploadedAt);
}

const DRIFTING_LEAVES = [
  { left: "12%", delay: "0s", dur: "14s", size: 11, color: "#4e8140" },
  { left: "28%", delay: "-4s", dur: "18s", size: 9, color: "#3b6933" },
  { left: "48%", delay: "-9s", dur: "16s", size: 10, color: "#689a52" },
  { left: "67%", delay: "-2s", dur: "15s", size: 12, color: "#2f5b2f" },
  { left: "81%", delay: "-7s", dur: "19s", size: 9, color: "#588b48" },
  { left: "92%", delay: "-11s", dur: "17s", size: 10, color: "#3a6835" },
] as const;

export function MediaTreeGallery({
  folder,
  heading,
  emptyTitle = "Coming Soon",
  emptyHint = "Photographs from this chapter will appear here shortly.",
  hideWhenEmpty = false,
  defaultView = "tree",
}: MediaTreeGalleryProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"tree" | "compact">(defaultView);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [measuredRatios, setMeasuredRatios] = useState<Record<string, number>>({});

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setContainerWidth(next);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [loading, viewMode, items.length]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/media/gallery?folder=${encodeURIComponent(folder)}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          if (!cancelled) setError("Unable to load these photographs right now.");
          return;
        }
        if (!cancelled) setItems(Array.isArray(data.items) ? data.items : []);
      } catch {
        if (!cancelled) setError("Unable to load these photographs right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [folder]);

  const recordNaturalRatio = useCallback((fileId: string, w: number, h: number) => {
    if (!w || !h) return;
    const ratio = w / h;
    setMeasuredRatios((prev) => {
      if (prev[fileId] && Math.abs(prev[fileId] - ratio) < 0.01) return prev;
      return { ...prev, [fileId]: ratio };
    });
  }, []);

  const layout = useMemo(() => {
    if (viewMode !== "tree" || items.length === 0 || containerWidth <= 0) return null;
    return buildTreeLayout(items, containerWidth, measuredRatios, folder);
  }, [viewMode, items, containerWidth, measuredRatios, folder]);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const stepLightbox = useCallback(
    (delta: number) => {
      if (items.length === 0) return;
      setLightboxIdx((prev) => (prev === null ? null : (prev + delta + items.length) % items.length));
      soundEngine.playReelTick();
    },
    [items.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowRight") stepLightbox(1);
      else if (event.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIdx, closeLightbox, stepLightbox]);

  if (loading) {
    return (
      <div className="py-16 text-center">
        <span className="t-label inline-flex items-center gap-2 text-(--ink-muted)">
          <Leaf className="h-4 w-4 animate-pulse text-(--accent)" />
          Loading gallery
        </span>
      </div>
    );
  }

  if (error) {
    return <div className="plate t-body rounded-xl p-12 text-center text-(--ink-muted)">{error}</div>;
  }

  if (items.length === 0) {
    if (hideWhenEmpty) return null;
    return (
      <div className="plate rounded-xl p-12 text-center">
        <Leaf className="mx-auto h-6 w-6 text-(--accent)" />
        <h2 className="t-heading mt-4 text-(--ink)">{emptyTitle}</h2>
        <p className="t-body mx-auto mt-4 max-w-md text-(--ink-muted)">{emptyHint}</p>
      </div>
    );
  }

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;
  const activeDate = activeItem ? getDisplayDate(activeItem) : "";

  return (
    <div className="space-y-8">
      {/* Crisp Matte Gallery Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--line) pb-6">
        <h2 className="t-heading text-(--ink)">{heading || "Gallery"}</h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("tree")}
            className={`t-label cursor-pointer ${viewMode === "tree" ? "btn-outline-active" : "btn-outline"}`}
          >
            <Leaf className="h-4 w-4" />
            <span>Canopy</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("compact")}
            className={`t-label cursor-pointer ${viewMode === "compact" ? "btn-outline-active" : "btn-outline"}`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      <div ref={wrapperRef} className="relative w-full">
        {viewMode === "tree" ? (
          layout ? (
            <div className="relative mx-auto overflow-x-clip" style={{ width: layout.width, height: layout.height }}>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {DRIFTING_LEAVES.map((dl, idx) => (
                  <span
                    key={idx}
                    className="tree-drifting-leaf absolute -top-6"
                    style={{ left: dl.left, animationDelay: dl.delay, animationDuration: dl.dur } as React.CSSProperties}
                  >
                    <svg width={dl.size * 2} height={dl.size} viewBox="0 0 24 12" fill="none">
                      <path d="M 1 6 C 6 0.5, 16 0.5, 23 6 C 16 11.5, 6 11.5, 1 6 Z" fill={dl.color} opacity="0.72" />
                      <path d="M 1 6 L 21 6" stroke="#8dbb71" strokeWidth="0.6" opacity="0.55" />
                    </svg>
                  </span>
                ))}
              </div>

              <svg
                width={layout.width}
                height={layout.height}
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                className="pointer-events-none absolute inset-0 z-1 block select-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={`bark-${folder}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1e150f" />
                    <stop offset="28%" stopColor="#3b2a1e" />
                    <stop offset="60%" stopColor="#4f3a2a" />
                    <stop offset="86%" stopColor="#2e2017" />
                    <stop offset="100%" stopColor="#17100b" />
                  </linearGradient>
                  <radialGradient id={`mound-${folder}`} cx="50%" cy="18%" r="60%">
                    <stop offset="0%" stopColor="#2b4d27" stopOpacity="0.82" />
                    <stop offset="48%" stopColor="#182c18" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#091209" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <g>
                  {layout.leavesBack.map((leaf, i) => (
                    <g key={`lb-${i}`} transform={`translate(${leaf.x.toFixed(1)}, ${leaf.y.toFixed(1)}) rotate(${leaf.angleDeg.toFixed(1)})`}>
                      <path d={renderLeafPath(leaf)} fill={leaf.color} opacity="0.92" />
                    </g>
                  ))}
                </g>

                <ellipse
                  cx={layout.width < 640 ? 96 : layout.width * 0.5}
                  cy={layout.groundY + 34}
                  rx={layout.width < 640 ? 150 : Math.min(340, layout.width * 0.34)}
                  ry={46}
                  fill={`url(#mound-${folder})`}
                />

                <g>
                  {layout.roots.map((root) => (
                    <g key={root.id}>
                      <path d={root.outlinePath} fill={root.fill} />
                      {root.ridgePaths.map((rd, rIdx) => (
                        <path key={rIdx} d={rd} fill="none" stroke="#140d09" strokeWidth="1.2" opacity="0.6" />
                      ))}
                    </g>
                  ))}
                </g>

                <path d={layout.trunkPath} fill={`url(#bark-${folder})`} />
                <g>
                  {layout.trunkRidges.map((ridge, idx) => (
                    <path
                      key={idx}
                      d={ridge}
                      fill="none"
                      stroke={idx === 1 ? "#634a36" : "#18100b"}
                      strokeWidth={idx === 1 ? "1.1" : "1.4"}
                      strokeLinecap="round"
                      opacity={idx === 1 ? "0.35" : "0.62"}
                    />
                  ))}
                </g>

                <g>
                  {layout.mossPatches.map((mp, idx) => (
                    <ellipse key={idx} cx={mp.x} cy={mp.y} rx={mp.rx} ry={mp.ry} fill={mp.fill} opacity="0.45" transform={`rotate(${mp.rot} ${mp.x} ${mp.y})`} />
                  ))}
                </g>

                <g>
                  {layout.branches.map((br) => (
                    <g key={br.id}>
                      <path d={br.outlinePath} fill={br.fill} />
                      {br.ridgePaths.map((rd, rIdx) => (
                        <path key={rIdx} d={rd} fill="none" stroke={rIdx === 0 ? "#1b120c" : "#674e39"} strokeWidth={br.isPrimary ? "1.1" : "0.7"} opacity={rIdx === 0 ? "0.55" : "0.28"} />
                      ))}
                    </g>
                  ))}
                </g>

                <g>
                  {layout.leavesFront.map((leaf, i) => (
                    <g key={`lf-${i}`} transform={`translate(${leaf.x.toFixed(1)}, ${leaf.y.toFixed(1)}) rotate(${leaf.angleDeg.toFixed(1)})`}>
                      <path d={renderLeafPath(leaf)} fill={leaf.color} opacity="0.95" />
                      <line x1="0" y1="0" x2={(leaf.length * 0.84).toFixed(1)} y2="0" stroke={leaf.veinColor} strokeWidth="0.65" opacity="0.42" />
                    </g>
                  ))}
                </g>

                <g>
                  {layout.grassBlades.map((gb, idx) => (
                    <path key={idx} d={gb.d} fill="none" stroke={gb.color} strokeWidth="1.7" strokeLinecap="round" opacity="0.82" />
                  ))}
                </g>
              </svg>

              {layout.fruits.map((fruit) => {
                const { item, index } = fruit;
                const dateLabel = getDisplayDate(item);
                return (
                  <div
                    key={item.fileId}
                    className="tree-fruit-pendulum absolute z-10 hover:z-30"
                    style={
                      {
                        left: fruit.anchorX - fruit.cardW * 0.5,
                        top: fruit.anchorY - 3,
                        width: fruit.cardW,
                        transformOrigin: "50% 3px",
                        "--sway-deg": `${fruit.swayDeg.toFixed(2)}deg`,
                        animationDuration: `${fruit.swayDur.toFixed(2)}s`,
                        animationDelay: `${fruit.swayDelay.toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                  >
                    <svg width={fruit.cardW} height={fruit.ropeLen + 10} viewBox={`0 0 ${fruit.cardW} ${fruit.ropeLen + 10}`} className="pointer-events-none block overflow-visible" aria-hidden="true">
                      <path d={`M ${fruit.cardW * 0.5} 3 Q ${fruit.cardW * 0.5 + fruit.ropeCurveX} ${(fruit.ropeLen + 6) * 0.5} ${fruit.cardW * 0.5} ${fruit.ropeLen + 4}`} fill="none" stroke="#8d7b5d" strokeWidth="1.8" strokeLinecap="round" />
                      <path d={`M ${fruit.cardW * 0.5} 4 Q ${fruit.cardW * 0.5 - fruit.ropeCurveX * 1.4} ${(fruit.ropeLen + 6) * 0.55} ${fruit.cardW * 0.5} ${fruit.ropeLen + 2}`} fill="none" stroke="#4c7a40" strokeWidth="1.05" opacity="0.72" />
                      <circle cx={fruit.cardW * 0.5} cy="3" r="3.2" fill="#7a684c" stroke="#2c1f16" strokeWidth="1" />
                      <g transform={`translate(${fruit.cardW * 0.5}, ${fruit.ropeLen + 1})`}>
                        <path d="M 0 0 C -8 -10, -20 -9, -24 -2 C -16 3, -6 4, 0 0 Z" fill="#4b7d3f" />
                        <path d="M 0 0 C 8 -10, 20 -9, 24 -2 C 16 3, 6 4, 0 0 Z" fill="#5f944d" />
                        <circle cx="0" cy="2.5" r="3" fill="#2e241b" stroke="#9e8759" strokeWidth="1.2" />
                      </g>
                    </svg>

                    <button
                      type="button"
                      onClick={() => setLightboxIdx(index)}
                      data-hover-sound="true"
                      aria-label={`View ${item.title}`}
                      className="group relative -mt-[5px] block cursor-pointer overflow-hidden rounded-lg border-2 border-[#506844]/60 bg-[#0c100c] text-left shadow-2xl transition-all duration-300 hover:border-(--accent) focus:outline-none"
                      style={{ width: fruit.cardW, height: fruit.cardH }}
                    >
                      {item.isVideo ? (
                        <>
                          <video
                            src={item.url}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            onLoadedMetadata={(e) => recordNaturalRatio(item.fileId, e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
                            onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                            onMouseLeave={(e) => e.currentTarget.pause()}
                            className="block h-full w-full object-cover"
                          />
                          <span className="t-label pointer-events-none absolute left-2 top-2 inline-flex items-center gap-2 rounded bg-black/85 px-2 py-1 text-white">
                            <Film className="h-3 w-3 text-(--accent)" />
                            Clip
                          </span>
                        </>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.thumbUrl}
                          alt={item.title}
                          width={fruit.cardW}
                          height={fruit.cardH}
                          loading="lazy"
                          decoding="async"
                          onLoad={(e) => recordNaturalRatio(item.fileId, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                          className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}

                      <span className="pointer-events-none absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded bg-black/80 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <Expand className="h-4 w-4" />
                      </span>
                    </button>

                    <div className="tree-fruit-caption pointer-events-none mt-2 px-1 text-center opacity-0 transition-opacity duration-200">
                      <p className="t-label truncate text-(--ink)">{item.title}</p>
                      {dateLabel && <p className="t-label mt-1 text-(--ink-muted)">{dateLabel}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-[320px] w-full" aria-hidden="true" />
          )
        ) : (
          <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {items.map((item, idx) => {
              const dateLabel = getDisplayDate(item);
              return (
                <figure key={item.fileId} data-hover-sound="true" className="group break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`View ${item.title}`}
                    className="plate relative block w-full cursor-pointer overflow-hidden rounded-lg p-2 transition-colors duration-300 hover:border-(--accent)"
                  >
                    {item.isVideo ? (
                      <div className="relative overflow-hidden rounded">
                        <video
                          src={item.url}
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          onLoadedMetadata={(e) => recordNaturalRatio(item.fileId, e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
                          className="block h-auto w-full object-contain"
                        />
                        <span className="t-label pointer-events-none absolute left-2 top-2 inline-flex items-center gap-2 rounded bg-black/85 px-2 py-1 text-white">
                          <Film className="h-3 w-3 text-(--accent)" />
                          Clip
                        </span>
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbUrl}
                        alt={item.title}
                        width={item.width || undefined}
                        height={item.height || undefined}
                        loading="lazy"
                        decoding="async"
                        onLoad={(e) => recordNaturalRatio(item.fileId, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                        className="block h-auto w-full rounded object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    )}
                  </button>
                  <figcaption className="mt-2 flex items-center justify-between gap-2 px-1">
                    <span className="t-label truncate text-(--ink)">{item.title}</span>
                    {dateLabel && <span className="t-label shrink-0 text-(--ink-muted)">{dateLabel}</span>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-95 flex flex-col items-center justify-center bg-black/95 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close"
            className="btn-outline absolute right-6 top-6 z-20 inline-flex h-12 w-12 cursor-pointer items-center justify-center p-0"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Previous"
                className="btn-outline absolute left-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center p-0"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Next"
                className="btn-outline absolute right-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center p-0"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div onClick={(e) => e.stopPropagation()} className="flex max-h-[82vh] max-w-[90vw] items-center justify-center">
            {activeItem.isVideo ? (
              <video src={activeItem.url} controls autoPlay playsInline className="max-h-[78vh] max-w-[90vw] rounded-lg object-contain" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeItem.fullUrl} alt={activeItem.title} className="max-h-[78vh] max-w-[90vw] rounded-lg object-contain" />
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-center">
            <span className="t-heading text-(--ink)">{activeItem.title}</span>
            {activeDate && <span className="t-label text-(--accent)">{activeDate}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
