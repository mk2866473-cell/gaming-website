/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  Eye,
  EyeOff,
  ImagePlus,
  Info,
  PaintBucket,
  Pencil,
  Pipette,
  Redo2,
  RotateCcw,
  Shirt,
  Sparkles,
  Trash2,
  Undo2,
  Check,
  X,
} from 'lucide-react';

export const TEMPLATE_WIDTH = 585;
export const TEMPLATE_HEIGHT = 559;

export type ClothingMode = 'shirt' | 'pants';
type DrawingTool = 'pencil' | 'bucket' | 'eraser' | 'eyedropper';

export type UvPanelId =
  | 'torso-up'
  | 'torso-left'
  | 'torso-front'
  | 'torso-right'
  | 'torso-back'
  | 'torso-down'
  | 'rlimb-up'
  | 'rlimb-back'
  | 'rlimb-left'
  | 'rlimb-front'
  | 'rlimb-right'
  | 'rlimb-down'
  | 'llimb-up'
  | 'llimb-left'
  | 'llimb-front'
  | 'llimb-right'
  | 'llimb-back'
  | 'llimb-down';

interface UvPanelDef {
  id: UvPanelId;
  group: 'torso' | 'rlimb' | 'llimb';
  face: 'Up' | 'Down' | 'Front' | 'Back' | 'Left' | 'Right';
  x: number;
  y: number;
  w: number;
  h: number;
  tint: string;
  stroke: string;
}

const UV_PANELS: UvPanelDef[] = [
  // Torso (6 panels)
  { id: 'torso-up', group: 'torso', face: 'Up', x: 231, y: 8, w: 128, h: 64, tint: 'rgba(16, 185, 129, 0.16)', stroke: '#34d399' },
  { id: 'torso-left', group: 'torso', face: 'Left', x: 165, y: 74, w: 64, h: 128, tint: 'rgba(59, 130, 246, 0.16)', stroke: '#60a5fa' },
  { id: 'torso-front', group: 'torso', face: 'Front', x: 231, y: 74, w: 128, h: 128, tint: 'rgba(244, 63, 94, 0.18)', stroke: '#fb7185' },
  { id: 'torso-right', group: 'torso', face: 'Right', x: 361, y: 74, w: 64, h: 128, tint: 'rgba(59, 130, 246, 0.16)', stroke: '#60a5fa' },
  { id: 'torso-back', group: 'torso', face: 'Back', x: 427, y: 74, w: 128, h: 128, tint: 'rgba(168, 85, 247, 0.16)', stroke: '#c084fc' },
  { id: 'torso-down', group: 'torso', face: 'Down', x: 231, y: 204, w: 128, h: 64, tint: 'rgba(245, 158, 11, 0.16)', stroke: '#fbbf24' },

  // Right Arm / Right Leg (6 panels, bottom-left cluster)
  { id: 'rlimb-up', group: 'rlimb', face: 'Up', x: 217, y: 289, w: 64, h: 64, tint: 'rgba(16, 185, 129, 0.16)', stroke: '#34d399' },
  { id: 'rlimb-back', group: 'rlimb', face: 'Back', x: 19, y: 355, w: 64, h: 128, tint: 'rgba(168, 85, 247, 0.16)', stroke: '#c084fc' },
  { id: 'rlimb-left', group: 'rlimb', face: 'Left', x: 85, y: 355, w: 64, h: 128, tint: 'rgba(59, 130, 246, 0.16)', stroke: '#60a5fa' },
  { id: 'rlimb-front', group: 'rlimb', face: 'Front', x: 151, y: 355, w: 64, h: 128, tint: 'rgba(244, 63, 94, 0.18)', stroke: '#fb7185' },
  { id: 'rlimb-right', group: 'rlimb', face: 'Right', x: 217, y: 355, w: 64, h: 128, tint: 'rgba(59, 130, 246, 0.16)', stroke: '#60a5fa' },
  { id: 'rlimb-down', group: 'rlimb', face: 'Down', x: 217, y: 485, w: 64, h: 64, tint: 'rgba(245, 158, 11, 0.16)', stroke: '#fbbf24' },

  // Left Arm / Left Leg (6 panels, bottom-right cluster)
  { id: 'llimb-up', group: 'llimb', face: 'Up', x: 308, y: 289, w: 64, h: 64, tint: 'rgba(16, 185, 129, 0.16)', stroke: '#34d399' },
  { id: 'llimb-left', group: 'llimb', face: 'Left', x: 308, y: 355, w: 64, h: 128, tint: 'rgba(59, 130, 246, 0.16)', stroke: '#60a5fa' },
  { id: 'llimb-front', group: 'llimb', face: 'Front', x: 374, y: 355, w: 64, h: 128, tint: 'rgba(244, 63, 94, 0.18)', stroke: '#fb7185' },
  { id: 'llimb-right', group: 'llimb', face: 'Right', x: 440, y: 355, w: 64, h: 128, tint: 'rgba(59, 130, 246, 0.16)', stroke: '#60a5fa' },
  { id: 'llimb-back', group: 'llimb', face: 'Back', x: 506, y: 355, w: 64, h: 128, tint: 'rgba(168, 85, 247, 0.16)', stroke: '#c084fc' },
  { id: 'llimb-down', group: 'llimb', face: 'Down', x: 308, y: 485, w: 64, h: 64, tint: 'rgba(245, 158, 11, 0.16)', stroke: '#fbbf24' },
];

const COLOR_SWATCHES = [
  '#ffffff',
  '#e2e8f0',
  '#94a3b8',
  '#334155',
  '#0f172a',
  '#000000',
  '#ef4444',
  '#f97316',
  '#facc15',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#7c2d12',
];

const BRUSH_SIZES = [1, 3, 6, 12, 20];

interface PanelDecal {
  panelId: UvPanelId;
  img: HTMLImageElement;
  fileName: string;
  offsetX: number;
  offsetY: number;
  scalePct: number;
}

function getGroupTitle(group: UvPanelDef['group'], mode: ClothingMode): string {
  if (group === 'torso') return mode === 'shirt' ? 'Torso' : 'Torso (Lower)';
  if (group === 'rlimb') return mode === 'shirt' ? 'R Arm' : 'R Leg';
  return mode === 'shirt' ? 'L Arm' : 'L Leg';
}

function getPanelDisplayName(panel: UvPanelDef, mode: ClothingMode): string {
  const groupName = getGroupTitle(panel.group, mode);
  return `${groupName} — ${panel.face} (${panel.w}×${panel.h})`;
}

function createStarterDesignCanvas(mode: ClothingMode): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = TEMPLATE_WIDTH;
  c.height = TEMPLATE_HEIGHT;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  if (mode === 'shirt') {
    // Clean starter streetwear hoodie on torso + arms
    const torsoPanels = UV_PANELS.filter((p) => p.group === 'torso');
    for (const p of torsoPanels) {
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }
    // Hoodie rib hem at bottom of front/back/left/right torso
    ctx.fillStyle = '#2e1065';
    ctx.fillRect(165, 184, 64, 18);
    ctx.fillRect(231, 184, 128, 18);
    ctx.fillRect(361, 184, 64, 18);
    ctx.fillRect(427, 184, 128, 18);

    // Front pocket & chest stripe accent
    ctx.fillStyle = '#6d28d9';
    ctx.fillRect(251, 146, 88, 38);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(231, 108, 128, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(279, 86, 6, 26);
    ctx.fillRect(305, 86, 6, 26);

    // Sleeves (R Arm & L Arm)
    const armPanels = UV_PANELS.filter((p) => p.group === 'rlimb' || p.group === 'llimb');
    for (const p of armPanels) {
      if (p.face === 'Down') continue; // keep wrists open for avatar skin tone
      ctx.fillStyle = '#5b21b6';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      if (p.h === 128) {
        // Sleeve cuff + stripe
        ctx.fillStyle = '#2e1065';
        ctx.fillRect(p.x, p.y + 92, p.w, 16);
        ctx.clearRect(p.x, p.y + 108, p.w, 20);
        ctx.fillStyle = '#a78bfa';
        ctx.fillRect(p.x, p.y + 34, p.w, 10);
      }
    }
  } else {
    // Clean starter denim cargo pants on lower torso + legs
    // Lower torso waist/hip band (bottom 48px of side/front/back torso + bottom face)
    const waistSides = UV_PANELS.filter((p) => p.group === 'torso' && p.h === 128);
    for (const p of waistSides) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(p.x, p.y + 72, p.w, 56);
      // Belt band
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(p.x, p.y + 72, p.w, 14);
    }
    // Belt buckle on torso front lower
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(285, 148, 20, 10);
    // Torso Down
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(231, 204, 128, 64);

    // Legs
    const legPanels = UV_PANELS.filter((p) => p.group === 'rlimb' || p.group === 'llimb');
    for (const p of legPanels) {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      if (p.h === 128) {
        // Side/front cargo trim & sneakers at bottom 22px
        ctx.fillStyle = '#172554';
        ctx.fillRect(p.x, p.y + 42, p.w, 28);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(p.x, p.y + 108, p.w, 12);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(p.x, p.y + 120, p.w, 8);
      } else if (p.face === 'Down') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(p.x, p.y, p.w, p.h);
      }
    }
  }

  return c;
}

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b, 255];
  }
  const full = clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return [r, g, b, 255];
}

function rgbaToHexStr(r: number, g: number, b: number): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export default function RobloxShirtPantsTemplateMaker() {
  const [mode, setMode] = useState<ClothingMode>('shirt');
  const [activeTool, setActiveTool] = useState<DrawingTool>('pencil');
  const [brushSize, setBrushSize] = useState<number>(6);
  const [selectedColor, setSelectedColor] = useState<string>('#8b5cf6');
  const [hexDraft, setHexDraft] = useState<string>('#8b5cf6');
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [hoverInfo, setHoverInfo] = useState<{ x: number; y: number; panelName: string } | null>(null);

  // Panel logo / image overlay controls
  const [targetPanelId, setTargetPanelId] = useState<UvPanelId>('torso-front');
  const [panelDecal, setPanelDecal] = useState<PanelDecal | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Undo / redo stacks store raw ImageData snapshots of the 585x559 drawing buffer
  const drawingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const decalInputRef = useRef<HTMLInputElement | null>(null);

  const [historyCount, setHistoryCount] = useState<{ undo: number; redo: number }>({ undo: 0, redo: 0 });
  const undoStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);
  const [paintVersion, setPaintVersion] = useState<number>(0);

  const isDrawingRef = useRef<boolean>(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  // Initialize offscreen drawing buffer once
  if (!drawingCanvasRef.current && typeof document !== 'undefined') {
    drawingCanvasRef.current = createStarterDesignCanvas('shirt');
  }

  const pushHistory = useCallback(() => {
    const buf = drawingCanvasRef.current;
    if (!buf) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    undoStackRef.current = [...undoStackRef.current.slice(-24), snap];
    redoStackRef.current = [];
    setHistoryCount({ undo: undoStackRef.current.length, redo: 0 });
  }, []);

  const handleUndo = useCallback(() => {
    const buf = drawingCanvasRef.current;
    if (!buf || undoStackRef.current.length === 0) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;
    const current = ctx.getImageData(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    const prev = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    redoStackRef.current = [...redoStackRef.current, current];
    ctx.putImageData(prev, 0, 0);
    setHistoryCount({ undo: undoStackRef.current.length, redo: redoStackRef.current.length });
    setPaintVersion((v) => v + 1);
  }, []);

  const handleRedo = useCallback(() => {
    const buf = drawingCanvasRef.current;
    if (!buf || redoStackRef.current.length === 0) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;
    const current = ctx.getImageData(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    const next = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    undoStackRef.current = [...undoStackRef.current, current];
    ctx.putImageData(next, 0, 0);
    setHistoryCount({ undo: undoStackRef.current.length, redo: redoStackRef.current.length });
    setPaintVersion((v) => v + 1);
  }, []);

  const targetPanel = useMemo(
    () => UV_PANELS.find((p) => p.id === targetPanelId) ?? UV_PANELS[2],
    [targetPanelId]
  );

  const renderDecalOntoContext = useCallback((ctx: CanvasRenderingContext2D, decal: PanelDecal) => {
    const panel = UV_PANELS.find((p) => p.id === decal.panelId);
    if (!panel) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(panel.x, panel.y, panel.w, panel.h);
    ctx.clip();

    const baseScale = Math.min(panel.w / decal.img.width, panel.h / decal.img.height);
    const drawW = decal.img.width * baseScale * (decal.scalePct / 100);
    const drawH = decal.img.height * baseScale * (decal.scalePct / 100);
    const drawX = panel.x + (panel.w - drawW) / 2 + decal.offsetX;
    const drawY = panel.y + (panel.h - drawH) / 2 + decal.offsetY;
    ctx.drawImage(decal.img, drawX, drawY, drawW, drawH);
    ctx.restore();
  }, []);

  // Build composite offscreen canvas (drawing buffer + active uncommitted panel decal)
  const buildCompositeCanvas = useCallback((): HTMLCanvasElement | null => {
    const buf = drawingCanvasRef.current;
    if (!buf) return null;
    const out = document.createElement('canvas');
    out.width = TEMPLATE_WIDTH;
    out.height = TEMPLATE_HEIGHT;
    const ctx = out.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(buf, 0, 0);
    if (panelDecal) {
      renderDecalOntoContext(ctx, panelDecal);
    }
    return out;
  }, [panelDecal, renderDecalOntoContext]);

  // Render main interactive editor canvas AND Front/Back blocky preview canvas
  useEffect(() => {
    const editorCanvas = editorCanvasRef.current;
    const composite = buildCompositeCanvas();
    if (!editorCanvas || !composite) return;
    const ctx = editorCanvas.getContext('2d');
    if (!ctx) return;

    // Draw subtle transparency checkerboard
    ctx.clearRect(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    const tile = 13;
    for (let y = 0; y < TEMPLATE_HEIGHT; y += tile) {
      for (let x = 0; x < TEMPLATE_WIDTH; x += tile) {
        const dark = ((x / tile + y / tile) | 0) % 2 === 0;
        ctx.fillStyle = dark ? '#111827' : '#182235';
        ctx.fillRect(x, y, tile, tile);
      }
    }

    // Mode background highlight outside inactive zones so user immediately sees Shirt vs Pants focus
    ctx.drawImage(composite, 0, 0);

    // Draw UV overlays & mode emphasis
    if (showGuides) {
      ctx.save();
      for (const panel of UV_PANELS) {
        const isTarget = panel.id === targetPanelId;
        const isActiveForMode =
          mode === 'shirt'
            ? panel.group === 'torso' || panel.group === 'rlimb' || panel.group === 'llimb'
            : panel.group !== 'torso' || panel.face === 'Down';

        // Subtle panel tint
        ctx.fillStyle = panel.tint;
        if (mode === 'pants' && panel.group === 'torso' && panel.face !== 'Down') {
          // Highlight torso-lower waist area strongly in Pants mode
          ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
          ctx.fillRect(panel.x, panel.y, panel.w, Math.floor(panel.h * 0.55));
          ctx.fillStyle = 'rgba(16, 185, 129, 0.20)';
          ctx.fillRect(panel.x, panel.y + Math.floor(panel.h * 0.55), panel.w, Math.ceil(panel.h * 0.45));
        } else if (isActiveForMode) {
          ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
        } else {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
        }

        // Dashed/solid border
        ctx.strokeStyle = isTarget ? '#facc15' : panel.stroke;
        ctx.lineWidth = isTarget ? 2.2 : 1.3;
        ctx.strokeRect(panel.x + 0.5, panel.y + 0.5, panel.w - 1, panel.h - 1);

        if (showLabels) {
          const groupTitle = getGroupTitle(panel.group, mode);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
          const cx = panel.x + panel.w / 2;
          const cy = panel.y + panel.h / 2;
          const pillW = Math.min(panel.w - 6, 62);
          ctx.fillRect(cx - pillW / 2, cy - 13, pillW, 26);

          ctx.fillStyle = '#f8fafc';
          ctx.fillText(panel.face, cx, cy - 4);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.font = '9px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(groupTitle, cx, cy + 7);
        }
      }

      if (mode === 'pants') {
        // Dashed waist guideline across Torso Left/Front/Right/Back
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(165, 144);
        ctx.lineTo(555, 144);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // Render Front & Back Blocky Avatar Preview
    const previewCanvas = previewCanvasRef.current;
    if (previewCanvas) {
      const pctx = previewCanvas.getContext('2d');
      if (pctx) {
        const pw = previewCanvas.width;
        const ph = previewCanvas.height;
        pctx.clearRect(0, 0, pw, ph);

        // Soft studio backdrop
        const grad = pctx.createLinearGradient(0, 0, 0, ph);
        grad.addColorStop(0, '#14132a');
        grad.addColorStop(1, '#0c0c19');
        pctx.fillStyle = grad;
        pctx.fillRect(0, 0, pw, ph);

        const drawBlockAvatar = (originX: number, view: 'front' | 'back') => {
          const headW = 36;
          const headH = 36;
          const torsoW = 64;
          const torsoH = 64;
          const limbW = 32;
          const limbH = 64;
          const gap = 2;

          const headX = originX - headW / 2;
          const headY = 26;
          const torsoX = originX - torsoW / 2;
          const torsoY = headY + headH + gap;

          const leftSideLimbX = torsoX - limbW - gap;
          const rightSideLimbX = torsoX + torsoW + gap;
          const legLeftX = torsoX;
          const legRightX = torsoX + limbW + gap - 2;
          const legY = torsoY + torsoH + gap;

          // Mannequin skin / underlayer colors
          const skin = '#e2c4a8';
          const underShorts = '#334155';

          // Head
          pctx.fillStyle = skin;
          pctx.fillRect(headX, headY, headW, headH);
          pctx.strokeStyle = 'rgba(255,255,255,0.16)';
          pctx.strokeRect(headX + 0.5, headY + 0.5, headW - 1, headH - 1);
          if (view === 'front') {
            pctx.fillStyle = '#1e293b';
            pctx.fillRect(headX + 10, headY + 13, 4, 5);
            pctx.fillRect(headX + 22, headY + 13, 4, 5);
            pctx.fillRect(headX + 13, headY + 24, 10, 2);
          }

          // Base mannequin rectangles for torso, arms, legs
          pctx.fillStyle = skin;
          pctx.fillRect(torsoX, torsoY, torsoW, torsoH);
          pctx.fillRect(leftSideLimbX, torsoY, limbW, limbH);
          pctx.fillRect(rightSideLimbX, torsoY, limbW, limbH);

          pctx.fillStyle = mode === 'shirt' ? underShorts : skin;
          pctx.fillRect(legLeftX, legY, limbW - 1, limbH);
          pctx.fillRect(legRightX, legY, limbW - 1, limbH);

          // Sample UV faces from composite 585x559 canvas
          pctx.imageSmoothingEnabled = true;

          if (view === 'front') {
            // Torso Front (231, 74, 128, 128)
            pctx.drawImage(composite, 231, 74, 128, 128, torsoX, torsoY, torsoW, torsoH);
            if (mode === 'shirt') {
              // Viewer left = R Arm Front (151, 355, 64, 128); Viewer right = L Arm Front (374, 355, 64, 128)
              pctx.drawImage(composite, 151, 355, 64, 128, leftSideLimbX, torsoY, limbW, limbH);
              pctx.drawImage(composite, 374, 355, 64, 128, rightSideLimbX, torsoY, limbW, limbH);
            } else {
              // Pants mode: legs use R Leg Front & L Leg Front
              pctx.drawImage(composite, 151, 355, 64, 128, legLeftX, legY, limbW - 1, limbH);
              pctx.drawImage(composite, 374, 355, 64, 128, legRightX, legY, limbW - 1, limbH);
            }
          } else {
            // Back view: Torso Back (427, 74, 128, 128)
            pctx.drawImage(composite, 427, 74, 128, 128, torsoX, torsoY, torsoW, torsoH);
            if (mode === 'shirt') {
              // Viewer left = L Arm Back (506, 355, 64, 128); Viewer right = R Arm Back (19, 355, 64, 128)
              pctx.drawImage(composite, 506, 355, 64, 128, leftSideLimbX, torsoY, limbW, limbH);
              pctx.drawImage(composite, 19, 355, 64, 128, rightSideLimbX, torsoY, limbW, limbH);
            } else {
              // Viewer left = L Leg Back (506, 355); Viewer right = R Leg Back (19, 355)
              pctx.drawImage(composite, 506, 355, 64, 128, legLeftX, legY, limbW - 1, limbH);
              pctx.drawImage(composite, 19, 355, 64, 128, legRightX, legY, limbW - 1, limbH);
            }
          }

          // Crisp block outlines
          pctx.strokeStyle = 'rgba(255,255,255,0.20)';
          pctx.lineWidth = 1;
          pctx.strokeRect(torsoX + 0.5, torsoY + 0.5, torsoW - 1, torsoH - 1);
          pctx.strokeRect(leftSideLimbX + 0.5, torsoY + 0.5, limbW - 1, limbH - 1);
          pctx.strokeRect(rightSideLimbX + 0.5, torsoY + 0.5, limbW - 1, limbH - 1);
          pctx.strokeRect(legLeftX + 0.5, legY + 0.5, limbW - 2, limbH - 1);
          pctx.strokeRect(legRightX + 0.5, legY + 0.5, limbW - 2, limbH - 1);

          // Caption
          pctx.fillStyle = '#cbd5e1';
          pctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
          pctx.textAlign = 'center';
          pctx.fillText(view === 'front' ? 'FRONT VIEW' : 'BACK VIEW', originX, ph - 12);
        };

        drawBlockAvatar(pw * 0.28, 'front');
        drawBlockAvatar(pw * 0.72, 'back');
      }
    }
  }, [buildCompositeCanvas, mode, paintVersion, showGuides, showLabels, targetPanelId]);

  const getCanvasCoords = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = editorCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(TEMPLATE_WIDTH - 1, Math.floor(((clientX - rect.left) / rect.width) * TEMPLATE_WIDTH)));
    const y = Math.max(0, Math.min(TEMPLATE_HEIGHT - 1, Math.floor(((clientY - rect.top) / rect.height) * TEMPLATE_HEIGHT)));
    return { x, y };
  };

  const findPanelAt = (x: number, y: number): UvPanelDef | null => {
    return UV_PANELS.find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) ?? null;
  };

  const paintBrushSegment = (x0: number, y0: number, x1: number, y1: number, erase: boolean) => {
    const buf = drawingCanvasRef.current;
    if (!buf) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize;

    if (erase) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = selectedColor;
      ctx.fillStyle = selectedColor;
    }

    if (x0 === x1 && y0 === y1) {
      ctx.beginPath();
      ctx.arc(x0 + 0.5, y0 + 0.5, Math.max(0.6, brushSize / 2), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x0 + 0.5, y0 + 0.5);
      ctx.lineTo(x1 + 0.5, y1 + 0.5);
      ctx.stroke();
    }
    ctx.restore();
    setPaintVersion((v) => v + 1);
  };

  const runFloodFill = (startX: number, startY: number) => {
    const buf = drawingCanvasRef.current;
    if (!buf) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;

    const panel = findPanelAt(startX, startY);
    const minX = panel ? panel.x : 0;
    const minY = panel ? panel.y : 0;
    const maxX = panel ? panel.x + panel.w - 1 : TEMPLATE_WIDTH - 1;
    const maxY = panel ? panel.y + panel.h - 1 : TEMPLATE_HEIGHT - 1;

    const imgData = ctx.getImageData(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    const data = imgData.data;
    const idx0 = (startY * TEMPLATE_WIDTH + startX) * 4;
    const targetR = data[idx0];
    const targetG = data[idx0 + 1];
    const targetB = data[idx0 + 2];
    const targetA = data[idx0 + 3];

    const [fillR, fillG, fillB, fillA] = hexToRgba(selectedColor);
    if (
      Math.abs(targetR - fillR) <= 3 &&
      Math.abs(targetG - fillG) <= 3 &&
      Math.abs(targetB - fillB) <= 3 &&
      Math.abs(targetA - fillA) <= 3
    ) {
      return;
    }

    pushHistory();

    const visited = new Uint8Array(TEMPLATE_WIDTH * TEMPLATE_HEIGHT);
    const queue: number[] = [startX, startY];
    visited[startY * TEMPLATE_WIDTH + startX] = 1;

    const tolerance = 24;
    let head = 0;
    while (head < queue.length) {
      const cx = queue[head++];
      const cy = queue[head++];
      const idx = (cy * TEMPLATE_WIDTH + cx) * 4;

      data[idx] = fillR;
      data[idx + 1] = fillG;
      data[idx + 2] = fillB;
      data[idx + 3] = fillA;

      const neighbors = [
        [cx - 1, cy],
        [cx + 1, cy],
        [cx, cy - 1],
        [cx, cy + 1],
      ];

      for (const [nx, ny] of neighbors) {
        if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;
        const nOffset = ny * TEMPLATE_WIDTH + nx;
        if (visited[nOffset]) continue;
        const pIdx = nOffset * 4;
        const dr = Math.abs(data[pIdx] - targetR);
        const dg = Math.abs(data[pIdx + 1] - targetG);
        const db = Math.abs(data[pIdx + 2] - targetB);
        const da = Math.abs(data[pIdx + 3] - targetA);
        if (dr <= tolerance && dg <= tolerance && db <= tolerance && da <= tolerance) {
          visited[nOffset] = 1;
          queue.push(nx, ny);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    setPaintVersion((v) => v + 1);
  };

  const pickColorAt = (x: number, y: number) => {
    const composite = buildCompositeCanvas();
    if (!composite) return;
    const ctx = composite.getContext('2d');
    if (!ctx) return;
    const px = ctx.getImageData(x, y, 1, 1).data;
    if (px[3] === 0) return;
    const hex = rgbaToHexStr(px[0], px[1], px[2]);
    setSelectedColor(hex);
    setHexDraft(hex);
    setActiveTool('pencil');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoords(e.clientX, e.clientY);
    if (!pt) return;

    if (activeTool === 'eyedropper') {
      pickColorAt(pt.x, pt.y);
      return;
    }

    if (activeTool === 'bucket') {
      runFloodFill(pt.x, pt.y);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    pushHistory();
    isDrawingRef.current = true;
    lastPosRef.current = pt;
    paintBrushSegment(pt.x, pt.y, pt.x, pt.y, activeTool === 'eraser');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoords(e.clientX, e.clientY);
    if (!pt) return;

    const hoveredPanel = findPanelAt(pt.x, pt.y);
    setHoverInfo({
      x: pt.x,
      y: pt.y,
      panelName: hoveredPanel ? getPanelDisplayName(hoveredPanel, mode) : 'Outside UV Bounds (Padding)',
    });

    if (!isDrawingRef.current) return;
    const prev = lastPosRef.current ?? pt;
    paintBrushSegment(prev.x, prev.y, pt.x, pt.y, activeTool === 'eraser');
    lastPosRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
  };

  const handleSwitchMode = (nextMode: ClothingMode) => {
    setMode(nextMode);
    setStatusNote(`Switched UV overlay mode to Classic ${nextMode === 'shirt' ? 'Shirt (Torso + Arms)' : 'Pants (Waist + Legs)'}.`);
  };

  const handleLoadStarter = (presetMode: ClothingMode) => {
    const buf = drawingCanvasRef.current;
    if (!buf) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;
    pushHistory();
    const starter = createStarterDesignCanvas(presetMode);
    ctx.clearRect(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    ctx.drawImage(starter, 0, 0);
    setMode(presetMode);
    setPaintVersion((v) => v + 1);
    setStatusNote(`Loaded starter Classic ${presetMode === 'shirt' ? 'Shirt' : 'Pants'} template.`);
  };

  const handleClearCanvas = () => {
    const buf = drawingCanvasRef.current;
    if (!buf) return;
    const ctx = buf.getContext('2d');
    if (!ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, TEMPLATE_WIDTH, TEMPLATE_HEIGHT);
    setPanelDecal(null);
    setPaintVersion((v) => v + 1);
    setStatusNote('Cleared canvas to transparent 585×559.');
  };

  const handleHexChange = (val: string) => {
    setHexDraft(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      setSelectedColor(val.toLowerCase());
    }
  };

  const handleDecalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        setPanelDecal({
          panelId: targetPanelId,
          img,
          fileName: file.name,
          offsetX: 0,
          offsetY: 0,
          scalePct: 85,
        });
        setStatusNote(`Loaded "${file.name}" onto ${getPanelDisplayName(targetPanel, mode)} (local browser memory only).`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleStampDecal = () => {
    if (!panelDecal || !drawingCanvasRef.current) return;
    const ctx = drawingCanvasRef.current.getContext('2d');
    if (!ctx) return;
    pushHistory();
    renderDecalOntoContext(ctx, panelDecal);
    setPanelDecal(null);
    setPaintVersion((v) => v + 1);
    setStatusNote('Stamped panel image onto canvas layer. You can now upload another logo to a different panel.');
  };

  const handleDownloadPng = () => {
    const composite = buildCompositeCanvas();
    if (!composite) return;
    composite.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `roblox-${mode}-template-585x559.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusNote(`Downloaded roblox-${mode}-template-585x559.png (585×559 PNG, zero guide lines baked in).`);
    }, 'image/png');
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Mode & Action Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Shirt / Pants Mode Switch */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">Template Mode</span>
            <div className="inline-flex rounded-xl border border-white/10 bg-[#0c0c19] p-1">
              <button
                type="button"
                onClick={() => handleSwitchMode('shirt')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === 'shirt'
                    ? 'bg-violet-600 text-white shadow'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Shirt className="w-3.5 h-3.5" />
                Shirt (Torso + Arms)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('pants')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === 'pants'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                Pants (Waist + Legs)
              </button>
            </div>
          </div>

          {/* Starter presets + Undo/Redo + Download */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadStarter(mode)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
              title="Reset to starter outfit design"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Starter {mode === 'shirt' ? 'Shirt' : 'Pants'}
            </button>
            <button
              type="button"
              onClick={handleClearCanvas}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-rose-500/20 hover:border-rose-400/40 transition"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyCount.undo === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40 transition"
              title="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyCount.redo === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40 transition"
              title="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg shadow-violet-900/30 hover:from-violet-500 hover:to-indigo-500 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Download 585×559 PNG
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Tools & Panel Image Placement (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          {/* Drawing Tools */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Drawing Tools</h2>
              <span className="text-[11px] text-slate-400">585 × 559 px UV</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTool('pencil')}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  activeTool === 'pencil'
                    ? 'border-violet-400 bg-violet-500/20 text-white'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                Brush / Pencil
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('bucket')}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  activeTool === 'bucket'
                    ? 'border-violet-400 bg-violet-500/20 text-white'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                }`}
              >
                <PaintBucket className="w-3.5 h-3.5" />
                Fill Bucket
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('eraser')}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  activeTool === 'eraser'
                    ? 'border-violet-400 bg-violet-500/20 text-white'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                Eraser
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('eyedropper')}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  activeTool === 'eyedropper'
                    ? 'border-violet-400 bg-violet-500/20 text-white'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                }`}
              >
                <Pipette className="w-3.5 h-3.5" />
                Eyedropper
              </button>
            </div>

            {/* Brush Size */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                <span>Brush / Eraser Size</span>
                <span className="font-mono text-violet-300">{brushSize} px</span>
              </div>
              <div className="flex items-center gap-1.5">
                {BRUSH_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setBrushSize(sz)}
                    className={`flex-1 rounded-lg border py-1 text-xs font-medium transition ${
                      brushSize === sz
                        ? 'border-violet-400 bg-violet-500/25 text-white'
                        : 'border-white/10 bg-[#0c0c19] text-slate-400 hover:text-white'
                    }`}
                  >
                    {sz}px
                  </button>
                ))}
              </div>
            </div>

            {/* Color Picker + Swatches */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs text-slate-300 font-medium">Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Custom color picker"
                    value={selectedColor}
                    onChange={(e) => {
                      setSelectedColor(e.target.value);
                      setHexDraft(e.target.value);
                    }}
                    className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
                  />
                  <input
                    type="text"
                    aria-label="Hex color value"
                    value={hexDraft}
                    onChange={(e) => handleHexChange(e.target.value)}
                    maxLength={7}
                    className="w-20 rounded-lg border border-white/10 bg-[#0c0c19] px-2 py-1 font-mono text-xs text-slate-200 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-8 gap-1.5">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`Select color ${swatch}`}
                    onClick={() => {
                      setSelectedColor(swatch);
                      setHexDraft(swatch);
                      if (activeTool === 'eraser' || activeTool === 'eyedropper') {
                        setActiveTool('pencil');
                      }
                    }}
                    style={{ backgroundColor: swatch }}
                    className={`h-6 rounded-md border transition ${
                      selectedColor.toLowerCase() === swatch.toLowerCase()
                        ? 'border-white ring-2 ring-violet-400 scale-105'
                        : 'border-white/20 hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Guide toggles */}
            <div className="flex flex-wrap gap-2 pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowGuides((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                {showGuides ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                UV Outlines {showGuides ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() => setShowLabels((s) => !s)}
                disabled={!showGuides}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white disabled:opacity-40"
              >
                Labels {showLabels ? 'On' : 'Off'}
              </button>
            </div>
          </div>

          {/* Place Logo / Image onto Selected Panel */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Place Image / Logo on Panel</h2>
              <span className="text-[11px] text-emerald-400">Local only</span>
            </div>

            <div>
              <label htmlFor="uv-panel-select" className="block text-xs text-slate-300 mb-1">
                Target UV Face (highlighted yellow on canvas)
              </label>
              <select
                id="uv-panel-select"
                value={targetPanelId}
                onChange={(e) => {
                  const nextId = e.target.value as UvPanelId;
                  setTargetPanelId(nextId);
                  if (panelDecal) {
                    setPanelDecal({ ...panelDecal, panelId: nextId, offsetX: 0, offsetY: 0 });
                  }
                }}
                className="w-full rounded-xl border border-white/10 bg-[#0c0c19] px-3 py-2 text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
              >
                {UV_PANELS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {getPanelDisplayName(p, mode)}
                  </option>
                ))}
              </select>
            </div>

            <input
              ref={decalInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleDecalUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => decalInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-violet-400/50 bg-violet-500/10 px-3 py-2.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/20 transition"
            >
              <ImagePlus className="w-4 h-4" />
              {panelDecal ? `Replace Logo (${panelDecal.fileName})` : 'Upload Logo / Image to Selected Panel'}
            </button>

            {panelDecal && (
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#0c0c19] p-3">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="truncate font-medium">{panelDecal.fileName}</span>
                  <button
                    type="button"
                    onClick={() => setPanelDecal({ ...panelDecal, offsetX: 0, offsetY: 0, scalePct: 85 })}
                    className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200"
                  >
                    <RotateCcw className="w-3 h-3" /> Center
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Scale inside panel</span>
                    <span>{panelDecal.scalePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={220}
                    value={panelDecal.scalePct}
                    onChange={(e) => setPanelDecal({ ...panelDecal, scalePct: Number(e.target.value) })}
                    className="w-full accent-violet-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>X Offset</span>
                      <span>{panelDecal.offsetX}px</span>
                    </div>
                    <input
                      type="range"
                      min={-120}
                      max={120}
                      value={panelDecal.offsetX}
                      onChange={(e) => setPanelDecal({ ...panelDecal, offsetX: Number(e.target.value) })}
                      className="w-full accent-violet-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Y Offset</span>
                      <span>{panelDecal.offsetY}px</span>
                    </div>
                    <input
                      type="range"
                      min={-120}
                      max={120}
                      value={panelDecal.offsetY}
                      onChange={(e) => setPanelDecal({ ...panelDecal, offsetY: Number(e.target.value) })}
                      className="w-full accent-violet-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleStampDecal}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Stamp to Layer
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelDecal(null)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center/Right: 585x559 Interactive UV Canvas + Front/Back Blocky Preview (8 cols) */}
        <div className="xl:col-span-8 space-y-5">
          {/* UV Canvas Editor Card */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Official 585 × 559 Classic Clothing UV Canvas ({mode === 'shirt' ? 'Shirt Mode' : 'Pants Mode'})
                </h2>
                <p className="text-xs text-slate-400">
                  18 UV faces outlined • {hoverInfo ? `${hoverInfo.panelName} (${hoverInfo.x}, ${hoverInfo.y})` : 'Hover or draw directly on any face'}
                </p>
              </div>
              <span className="rounded-md border border-white/10 bg-[#0c0c19] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                585 × 559 px PNG
              </span>
            </div>

            <div className="flex justify-center rounded-xl border border-white/10 bg-[#090913] p-3">
              <canvas
                ref={editorCanvasRef}
                width={TEMPLATE_WIDTH}
                height={TEMPLATE_HEIGHT}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={() => {
                  setHoverInfo(null);
                  handlePointerUp();
                }}
                className="block w-full max-w-[620px] aspect-[585/559] cursor-crosshair touch-none rounded-lg border border-white/15"
              />
            </div>

            {statusNote && (
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                {statusNote}
              </div>
            )}
          </div>

          {/* Flat Front & Back Blocky Avatar Preview */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Blocky Avatar Front &amp; Back Preview</h2>
                <p className="text-xs text-slate-400">
                  Live 2D preview showing how your {mode === 'shirt' ? 'Torso + Arms' : 'Lower Torso + Legs'} wrap an R6 blocky avatar.
                </p>
              </div>
              <span className="text-[11px] font-medium text-slate-400">R6 Classic Proportions</span>
            </div>

            <div className="flex justify-center rounded-xl border border-white/10 bg-[#090913] p-3">
              <canvas
                ref={previewCanvasRef}
                width={420}
                height={235}
                className="block w-full max-w-[440px] aspect-[420/235] rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Honest On-Page Creator Dashboard & Roblox Fee Disclosure */}
      <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 sm:p-5 space-y-2">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            <p className="font-bold text-amber-200">
              Important Roblox Upload &amp; Publishing Notice (100% Browser-Only Tool)
            </p>
            <p>
              This maker only creates your <strong className="text-white">585 × 559 PNG</strong> template file locally in your browser — nothing is uploaded to any server.
              Actual uploading happens on <strong className="text-white">Roblox&apos;s Creator Dashboard</strong>, where Roblox charges its own fees (currently an{' '}
              <strong className="text-white">80 Robux upload fee</strong> per submission plus a{' '}
              <strong className="text-white">10 Robux publishing advance</strong> to list classic clothing for sale, per Roblox&apos;s current documentation).
            </p>
            <p>
              To sell classic shirts or pants on the Roblox Marketplace, Roblox requires{' '}
              <strong className="text-white">ID verification</strong> (or a linked verified parent account),{' '}
              <strong className="text-white">2-step verification</strong>, and an active{' '}
              <strong className="text-white">Plus/Premium subscription</strong>. You can preview and test your exported 585 × 559 PNG{' '}
              <strong className="text-white">free in Roblox Studio first</strong> before paying any upload fee.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
