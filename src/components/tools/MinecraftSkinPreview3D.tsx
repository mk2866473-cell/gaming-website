/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { SkinModelType } from '../../utils/minecraftSkinUv';

interface MinecraftSkinPreview3DProps {
  pixels: Uint8ClampedArray;
  model: SkinModelType;
  showBase: boolean;
  showOverlay: boolean;
  version: number;
}

interface BoxUvSpec {
  size: [number, number, number];
  offset: [number, number, number];
  u: number;
  v: number;
  wPx: number;
  hPx: number;
  dPx: number;
  inflate: number;
}

function buildCuboidGeometry(
  size: [number, number, number],
  offset: [number, number, number],
  u: number,
  v: number,
  wPx: number,
  hPx: number,
  dPx: number,
  inflate: number
) {
  const W = size[0] + inflate * 2;
  const H = size[1] + inflate * 2;
  const D = size[2] + inflate * 2;
  const hx = W / 2;
  const hy = H / 2;
  const hz = D / 2;
  const [ox, oy, oz] = offset;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vertOffset = 0;

  const addQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    n: [number, number, number],
    rx: number,
    ry: number,
    rw: number,
    rh: number
  ) => {
    const u0 = rx / 64;
    const v0 = ry / 64;
    const u1 = (rx + rw) / 64;
    const v1 = (ry + rh) / 64;

    positions.push(
      p0[0] + ox, p0[1] + oy, p0[2] + oz,
      p1[0] + ox, p1[1] + oy, p1[2] + oz,
      p2[0] + ox, p2[1] + oy, p2[2] + oz,
      p3[0] + ox, p3[1] + oy, p3[2] + oz
    );
    for (let i = 0; i < 4; i++) {
      normals.push(n[0], n[1], n[2]);
    }
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
    indices.push(
      vertOffset, vertOffset + 2, vertOffset + 1,
      vertOffset, vertOffset + 3, vertOffset + 2
    );
    vertOffset += 4;
  };

  // Front (+Z)
  addQuad(
    [-hx, hy, hz], [hx, hy, hz], [hx, -hy, hz], [-hx, -hy, hz],
    [0, 0, 1],
    u + dPx, v + dPx, wPx, hPx
  );
  // Back (-Z)
  addQuad(
    [hx, hy, -hz], [-hx, hy, -hz], [-hx, -hy, -hz], [hx, -hy, -hz],
    [0, 0, -1],
    u + dPx + wPx + dPx, v + dPx, wPx, hPx
  );
  // Right (-X)
  addQuad(
    [-hx, hy, -hz], [-hx, hy, hz], [-hx, -hy, hz], [-hx, -hy, -hz],
    [-1, 0, 0],
    u, v + dPx, dPx, hPx
  );
  // Left (+X)
  addQuad(
    [hx, hy, hz], [hx, hy, -hz], [hx, -hy, -hz], [hx, -hy, hz],
    [1, 0, 0],
    u + dPx + wPx, v + dPx, dPx, hPx
  );
  // Top (+Y)
  addQuad(
    [-hx, hy, -hz], [hx, hy, -hz], [hx, hy, hz], [-hx, hy, hz],
    [0, 1, 0],
    u + dPx, v, wPx, dPx
  );
  // Bottom (-Y)
  addQuad(
    [-hx, -hy, hz], [hx, -hy, hz], [hx, -hy, -hz], [-hx, -hy, -hz],
    [0, -1, 0],
    u + dPx + wPx, v, wPx, dPx
  );

  return { positions, normals, uvs, indices };
}

function mergeBoxSpecs(specs: BoxUvSpec[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (const s of specs) {
    const baseVertex = positions.length / 3;
    const g = buildCuboidGeometry(s.size, s.offset, s.u, s.v, s.wPx, s.hPx, s.dPx, s.inflate);
    positions.push(...g.positions);
    normals.push(...g.normals);
    uvs.push(...g.uvs);
    for (const idx of g.indices) {
      indices.push(baseVertex + idx);
    }
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

function getLayerSpecs(model: SkinModelType, layer: 'base' | 'overlay'): BoxUvSpec[] {
  const armW = model === 'slim' ? 3 : 4;
  const armOffsetX = model === 'slim' ? 5.5 : 6;
  const isOverlay = layer === 'overlay';

  return [
    // Head (8x8x8) centered at Y = 12
    {
      size: [8, 8, 8],
      offset: [0, 12, 0],
      u: isOverlay ? 32 : 0,
      v: 0,
      wPx: 8,
      hPx: 8,
      dPx: 8,
      inflate: isOverlay ? 0.5 : 0,
    },
    // Torso (8x12x4) centered at Y = 2
    {
      size: [8, 12, 4],
      offset: [0, 2, 0],
      u: 16,
      v: isOverlay ? 32 : 16,
      wPx: 8,
      hPx: 12,
      dPx: 4,
      inflate: isOverlay ? 0.25 : 0,
    },
    // Right Arm (-X)
    {
      size: [armW, 12, 4],
      offset: [-armOffsetX, 2, 0],
      u: 40,
      v: isOverlay ? 32 : 16,
      wPx: armW,
      hPx: 12,
      dPx: 4,
      inflate: isOverlay ? 0.25 : 0,
    },
    // Left Arm (+X)
    {
      size: [armW, 12, 4],
      offset: [armOffsetX, 2, 0],
      u: isOverlay ? 48 : 32,
      v: 48,
      wPx: armW,
      hPx: 12,
      dPx: 4,
      inflate: isOverlay ? 0.25 : 0,
    },
    // Right Leg (-X)
    {
      size: [4, 12, 4],
      offset: [-2, -10, 0],
      u: 0,
      v: isOverlay ? 32 : 16,
      wPx: 4,
      hPx: 12,
      dPx: 4,
      inflate: isOverlay ? 0.25 : 0,
    },
    // Left Leg (+X)
    {
      size: [4, 12, 4],
      offset: [2, -10, 0],
      u: isOverlay ? 0 : 16,
      v: 48,
      wPx: 4,
      hPx: 12,
      dPx: 4,
      inflate: isOverlay ? 0.25 : 0,
    },
  ];
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4ModelView(yaw: number, pitch: number, distance: number): Float32Array {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  // R = Rx(pitch) * Ry(yaw), translated by (0, -2, -distance) to center character
  // Column-major order for WebGL
  const m00 = cy;
  const m01 = sp * sy;
  const m02 = -cp * sy;

  const m10 = 0;
  const m11 = cp;
  const m12 = sp;

  const m20 = sy;
  const m21 = -sp * cy;
  const m22 = cp * cy;

  return new Float32Array([
    m00, m01, m02, 0,
    m10, m11, m12, 0,
    m20, m21, m22, 0,
    0, -1, -distance, 1,
  ]);
}

const VERT_SRC = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec2 aUv;
  uniform mat4 uProjection;
  uniform mat4 uModelView;
  varying vec2 vUv;
  varying float vLight;
  void main() {
    vec4 mvPos = uModelView * vec4(aPosition, 1.0);
    gl_Position = uProjection * mvPos;
    vUv = aUv;
    vec3 n = normalize((uModelView * vec4(aNormal, 0.0)).xyz);
    vec3 keyDir = normalize(vec3(0.45, 0.72, 0.8));
    vec3 rimDir = normalize(vec3(-0.5, 0.35, -0.75));
    float key = max(dot(n, keyDir), 0.0) * 0.42;
    float rim = max(dot(n, rimDir), 0.0) * 0.16;
    vLight = clamp(0.68 + key + rim, 0.62, 1.08);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  uniform sampler2D uTexture;
  uniform float uAlphaCutoff;
  varying vec2 vUv;
  varying float vLight;
  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < uAlphaCutoff) discard;
    gl_FragColor = vec4(tex.rgb * vLight, tex.a);
  }
`;

export default function MinecraftSkinPreview3D({
  pixels,
  model,
  showBase,
  showOverlay,
  version,
}: MinecraftSkinPreview3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [yaw, setYaw] = useState<number>(0.42);
  const [pitch, setPitch] = useState<number>(0.18);
  const [distance, setDistance] = useState<number>(46);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  const stateRef = useRef({
    yaw,
    pitch,
    distance,
    model,
    showBase,
    showOverlay,
    pixels,
    version,
  });
  stateRef.current = { yaw, pitch, distance, model, showBase, showOverlay, pixels, version };

  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    texture: WebGLTexture;
    baseBuffers: { pos: WebGLBuffer; norm: WebGLBuffer; uv: WebGLBuffer; idx: WebGLBuffer; count: number } | null;
    overlayBuffers: { pos: WebGLBuffer; norm: WebGLBuffer; uv: WebGLBuffer; idx: WebGLBuffer; count: number } | null;
    modelBuilt: SkinModelType | null;
  } | null>(null);

  const renderSceneRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      initGl();
      uploadTexture();
      renderSceneRef.current();
    };

    const compileShader = (gl: WebGLRenderingContext, type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const uploadMesh = (gl: WebGLRenderingContext, layer: 'base' | 'overlay', mdl: SkinModelType) => {
      const geo = mergeBoxSpecs(getLayerSpecs(mdl, layer));
      const pos = gl.createBuffer();
      const norm = gl.createBuffer();
      const uv = gl.createBuffer();
      const idx = gl.createBuffer();
      if (!pos || !norm || !uv || !idx) return null;

      gl.bindBuffer(gl.ARRAY_BUFFER, pos);
      gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);

      gl.bindBuffer(gl.ARRAY_BUFFER, norm);
      gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);

      gl.bindBuffer(gl.ARRAY_BUFFER, uv);
      gl.bufferData(gl.ARRAY_BUFFER, geo.uvs, gl.STATIC_DRAW);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

      return { pos, norm, uv, idx, count: geo.indices.length };
    };

    const initGl = () => {
      const gl =
        (canvas.getContext('webgl', { alpha: true, antialias: true }) as WebGLRenderingContext | null) ||
        (canvas.getContext('experimental-webgl', { alpha: true, antialias: true }) as WebGLRenderingContext | null);
      if (!gl) {
        setWebglUnavailable(true);
        return false;
      }
      setWebglUnavailable(false);

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        setWebglUnavailable(true);
        return false;
      }
      const program = gl.createProgram();
      if (!program) {
        setWebglUnavailable(true);
        return false;
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        setWebglUnavailable(true);
        return false;
      }

      const texture = gl.createTexture();
      if (!texture) {
        setWebglUnavailable(true);
        return false;
      }
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      glStateRef.current = {
        gl,
        program,
        texture,
        baseBuffers: uploadMesh(gl, 'base', stateRef.current.model),
        overlayBuffers: uploadMesh(gl, 'overlay', stateRef.current.model),
        modelBuilt: stateRef.current.model,
      };
      return true;
    };

    const uploadTexture = () => {
      const ctx = glStateRef.current;
      if (!ctx) return;
      const { gl, texture } = ctx;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        64,
        64,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        stateRef.current.pixels
      );
    };

    const draw = () => {
      const ctx = glStateRef.current;
      if (!ctx) return;
      const { gl, program, texture } = ctx;
      const s = stateRef.current;

      if (ctx.modelBuilt !== s.model) {
        ctx.baseBuffers = uploadMesh(gl, 'base', s.model);
        ctx.overlayBuffers = uploadMesh(gl, 'overlay', s.model);
        ctx.modelBuilt = s.model;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displayW = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const displayH = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== displayW || canvas.height !== displayH) {
        canvas.width = displayW;
        canvas.height = displayH;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(program);
      gl.enable(gl.DEPTH_TEST);

      const uProj = gl.getUniformLocation(program, 'uProjection');
      const uMv = gl.getUniformLocation(program, 'uModelView');
      const uTex = gl.getUniformLocation(program, 'uTexture');
      const uCutoff = gl.getUniformLocation(program, 'uAlphaCutoff');

      const proj = mat4Perspective((42 * Math.PI) / 180, canvas.width / canvas.height, 1, 200);
      const mv = mat4ModelView(s.yaw, s.pitch, s.distance);
      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniformMatrix4fv(uMv, false, mv);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTex, 0);

      const bindMesh = (bufs: NonNullable<typeof ctx.baseBuffers>) => {
        const aPos = gl.getAttribLocation(program, 'aPosition');
        const aNorm = gl.getAttribLocation(program, 'aNormal');
        const aUv = gl.getAttribLocation(program, 'aUv');

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.pos);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.norm);
        gl.enableVertexAttribArray(aNorm);
        gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.uv);
        gl.enableVertexAttribArray(aUv);
        gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs.idx);
        gl.drawElements(gl.TRIANGLES, bufs.count, gl.UNSIGNED_SHORT, 0);
      };

      if (s.showBase && ctx.baseBuffers) {
        gl.disable(gl.BLEND);
        gl.enable(gl.CULL_FACE);
        gl.depthMask(true);
        gl.uniform1f(uCutoff, 0.1);
        bindMesh(ctx.baseBuffers);
      }

      if (s.showOverlay && ctx.overlayBuffers) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.CULL_FACE);
        gl.depthMask(true);
        gl.uniform1f(uCutoff, 0.02);
        bindMesh(ctx.overlayBuffers);
      }
    };

    renderSceneRef.current = () => {
      uploadTexture();
      draw();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    if (initGl()) {
      uploadTexture();
      draw();
    }

    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, []);

  useEffect(() => {
    renderSceneRef.current();
  }, [pixels, version, model, showBase, showOverlay, yaw, pitch, distance]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    setYaw((prev) => prev + dx * 0.012);
    setPitch((prev) => Math.max(-1.2, Math.min(1.2, prev + dy * 0.012)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setDistance((prev) => Math.max(24, Math.min(82, prev + e.deltaY * 0.04)));
  };

  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--border)] bg-[var(--surface-raised)]">
        <div>
          <h3 className="text-xs font-bold text-white">Live 3D Preview</h3>
          <p className="text-[10px] text-[var(--muted)]">Drag to rotate · Scroll or buttons to zoom</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setYaw(0);
              setPitch(0.05);
            }}
            className="px-2 py-1 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[10px] font-medium text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            Front
          </button>
          <button
            type="button"
            onClick={() => {
              setYaw(Math.PI);
              setPitch(0.05);
            }}
            className="px-2 py-1 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[10px] font-medium text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            Back
          </button>
          <button
            type="button"
            aria-label="Zoom in 3D preview"
            onClick={() => setDistance((d) => Math.max(24, d - 5))}
            className="p-1.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Zoom out 3D preview"
            onClick={() => setDistance((d) => Math.min(82, d + 5))}
            className="p-1.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Reset 3D camera"
            onClick={() => {
              setYaw(0.42);
              setPitch(0.18);
              setDistance(46);
            }}
            className="p-1.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="relative h-[340px] sm:h-[380px] bg-[radial-gradient(circle_at_50%_35%,rgba(139,92,246,0.16),rgba(7,11,25,0.95)_70%)] flex items-center justify-center">
        {webglUnavailable ? (
          <div className="p-6 text-center space-y-2 max-w-xs">
            <p className="text-xs font-semibold text-white">WebGL 3D Preview Unavailable</p>
            <p className="text-[11px] text-[var(--muted)]">
              Your browser context disabled WebGL. You can continue painting, importing, and downloading 64×64 PNGs on the 2D UV atlas.
            </p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            aria-label="Interactive 3D Minecraft character skin preview"
            className="w-full h-full cursor-grab active:cursor-grabbing touch-none block"
          />
        )}
      </div>

      <div className="px-3.5 py-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] font-mono text-[var(--muted)]">
        <span>Model: {model === 'classic' ? 'Classic (4px arms)' : 'Slim (3px arms)'}</span>
        <span>
          Layers: {showBase ? 'Base' : ''}
          {showBase && showOverlay ? ' + ' : ''}
          {showOverlay ? 'Overlay' : ''}
          {!showBase && !showOverlay ? 'Hidden' : ''}
        </span>
      </div>
    </div>
  );
}
