// CursorGrid — adapted from the official React Bits registry item "CursorGrid-JS-TW".
// Retrieved 2026-11-26 from https://reactbits.dev/r/CursorGrid-JS-TW (registry JSON, files[].content).
// Upstream license: MIT + Commons Clause v1.0, https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
// (use as part of a website/product; no resale or redistribution of the component itself).
// Local changes: published JS kept (WebGL2 shader, texture state and cursor/pulse physics),
// Skyware palette defaults, `staticMode` for the caller's static mode (used for
// reduced motion), runtime reduced-motion handling, hidden/offscreen suspension, CSS
// fallback grid, state clamps and full shader/program/texture/VAO/listener/observer/RAF
// cleanup on success and failure. Pointer follow and tap pulses ignore
// `pointerType === "touch"` so touch scrolling does no extra work; the intro and the
// periodic pulse still run on touch devices with WebGL.
//
// Contract: `staticMode` (the chosen mode prop; replaces a separate `paused` prop)
// renders the complete CSS grid with no WebGL context, pointer work, click pulses or
// RAF. It is applied automatically when `prefers-reduced-motion: reduce` is present,
// initially or at runtime. The root exposes data-cursor-grid="webgl" | "static" |
// "fallback" for integration/tests; children stay visible and interactive.
// `pulseInterval` (ms, 0 disabled by default, minimum 1000) repeats the central
// 0.6-strength entry pulse while the GL layer is visible; the first repeat fires
// one full interval after setup/visibility and the timer is cleared while
// static/reduced/hidden/offscreen. It never restarts intro/reveal or the canvas.

import { useEffect, useRef } from "react";
import "./CursorGrid.css";

const INTRO_SECONDS = 1.4;
const STYLES = { lines: 0, dashed: 1, dots: 2, crosses: 3 };
const MAX_DPR = 2;
const MAX_CELLS = 131072;
const MAX_PULSES = 12;
const MAX_RADIUS = 2400;
const MAX_HOLD_MS = 10000;
const MAX_FADE_MS = 10000;
const MAX_PULSE_SPEED = 4000;
const MIN_PULSE_INTERVAL = 1000;
const MAX_PULSE_INTERVAL = 2147483647;
const MAX_LINE_WIDTH = 8;
const MAX_CELL_RADIUS = 120;
const MAX_CELL_SIZE = 240;

const FALLOFF_CURVES = {
  linear: t => t,
  smooth: t => t * t * (3 - 2 * t),
  sharp: t => t * t * t
};

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform vec2 uOffset;
uniform float uCellSize;
uniform sampler2D uState;
uniform ivec2 uCells;
uniform vec3 uColor;
uniform vec3 uGridColor;
uniform float uLineWidth;
uniform float uMaxOpacity;
uniform float uFillOpacity;
uniform float uGridOpacity;
uniform float uCellRadius;
uniform float uCellGap;
uniform int uGridStyle;
uniform vec2 uMouse;
uniform float uRadius;
uniform float uSpotlight;
uniform float uPresence;
uniform float uEdgeFade;
uniform float uReveal;

out vec4 outColor;

float level(vec2 cell) {
  if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= float(uCells.x) || cell.y >= float(uCells.y)) return 0.0;
  float v = texelFetch(uState, ivec2(cell), 0).r;
  return v * v * (3.0 - 2.0 * v);
}

float line(float d, float width) {
  float w = max(width, 1.0);
  return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * (width / w);
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 pos = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 g = (pos - uOffset) / uCellSize;
  vec2 cell = floor(g);
  vec2 f = g - cell;
  vec2 edge = min(f, 1.0 - f) * uCellSize;

  float vx = line(edge.x, uLineWidth);
  float vy = line(edge.y, uLineWidth);
  if (uGridStyle == 1) {
    float dash = uCellSize / 6.0;
    vx *= step(0.5, fract((pos.y - uOffset.y) / dash + 0.25));
    vy *= step(0.5, fract((pos.x - uOffset.x) / dash + 0.25));
  } else if (uGridStyle == 2) {
    float r = max(uLineWidth * 1.25, 1.2);
    float d = length(edge);
    vx = clamp(r + 0.5 - d, 0.0, 1.0);
    vy = 0.0;
  } else if (uGridStyle == 3) {
    float arm = uCellSize * 0.1 + uLineWidth;
    vx *= step(edge.y, arm);
    vy *= step(edge.x, arm);
  }
  float mark = max(vx, vy);

  vec2 toMouse = pos - uMouse;
  float spot = exp(-dot(toMouse, toMouse) / max(uRadius * uRadius, 1.0) * 1.6) * uSpotlight * uPresence;

  vec2 center = uResolution * 0.5;
  float reach = length(center);
  float shown = smoothstep(uReveal * (reach + uCellSize * 2.0), uReveal * (reach + uCellSize * 2.0) - uCellSize * 2.0, length(pos - center));
  shown = uReveal >= 1.0 ? 1.0 : shown;

  float fade = 1.0;
  if (uEdgeFade > 0.0) {
    vec2 norm = pos / uResolution;
    vec2 a = clamp(norm / uEdgeFade, 0.0, 1.0);
    vec2 b = clamp((1.0 - norm) / uEdgeFade, 0.0, 1.0);
    vec2 sa = a * a * a * (a * (a * 6.0 - 15.0) + 10.0);
    vec2 sb = b * b * b * (b * (b * 6.0 - 15.0) + 10.0);
    fade = sa.x * sa.y * sb.x * sb.y;
  }

  float own = level(cell);
  float gridAlpha = mark * min(uGridOpacity + spot * 0.45, 1.0) * fade * shown;
  float litAlpha = 0.0;
  float fillAlpha = 0.0;

  if (uCellGap <= 0.0 && uCellRadius <= 0.0) {
    vec2 side = step(0.5, f) * 2.0 - 1.0;
    float nx = level(cell + vec2(side.x, 0.0));
    float ny = level(cell + vec2(0.0, side.y));
    float nc = level(cell + side);
    float ex = max(own, nx);
    float ey = max(own, ny);
    float joint = max(max(ex, ey), nc);
    float lit;
    if (uGridStyle == 2) lit = vx * joint;
    else if (uGridStyle == 3) lit = max(vx * (edge.y < uLineWidth ? joint : ex), vy * (edge.x < uLineWidth ? joint : ey));
    else lit = max(vx * (edge.y < uLineWidth ? joint : ex), vy * (edge.x < uLineWidth ? joint : ey));
    litAlpha = lit * uMaxOpacity;
    fillAlpha = own * uFillOpacity;
  } else if (own > 0.0) {
    vec2 local = (f - 0.5) * uCellSize;
    float halfSize = uCellSize * 0.5 - max(uCellGap, 0.0);
    float radius = min(uCellRadius, halfSize);
    float sd = roundBox(local, vec2(halfSize), radius);
    float inside = clamp(0.5 - sd, 0.0, 1.0);
    float border = line(abs(sd + uLineWidth * 0.5), uLineWidth) * inside;
    litAlpha = border * own * uMaxOpacity;
    fillAlpha = inside * own * uFillOpacity;
  }
  litAlpha *= fade;
  fillAlpha *= fade;

  float cellAlpha = clamp(max(litAlpha, fillAlpha), 0.0, 1.0);
  float alpha = cellAlpha + gridAlpha * (1.0 - cellAlpha);
  vec3 premul = uColor * cellAlpha + uGridColor * gridAlpha * (1.0 - cellAlpha);
  outColor = vec4(premul, alpha);
}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const numberOr = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizePulseInterval = value => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return clamp(Math.round(parsed), MIN_PULSE_INTERVAL, MAX_PULSE_INTERVAL);
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const link = gl => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
};

const colorCache = new Map();

const parseHex = hex => {
  let h = String(hex || "#ffffff")
    .replace("#", "")
    .trim();
  if (h.length === 3 || h.length === 4)
    h = h
      .slice(0, 3)
      .split("")
      .map(c => c + c)
      .join("");
  const num = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(num)) return [1, 1, 1];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
};

const hexToRgb = hex => {
  const key = String(hex);
  const cached = colorCache.get(key);
  if (cached) return cached;
  const rgb = parseHex(hex);
  if (colorCache.size > 64) colorCache.clear();
  colorCache.set(key, rgb);
  return rgb;
};

const CursorGrid = ({
  cellSize = 60,
  color,
  gridColor,
  radius = 140,
  falloff = "smooth",
  highlight = "area",
  holdTime = 400,
  fadeDuration = 800,
  lineWidth = 1,
  maxOpacity = 1,
  fillOpacity = 0.06,
  gridOpacity = 0.08,
  gridStyle = "lines",
  cellRadius = 0,
  cellGap = 0,
  spotlight = 0.6,
  clickPulse = true,
  pulseSpeed = 600,
  pulseInterval = 0,
  ambient = 0,
  edgeFade = 0.2,
  intro = true,
  lightMode = false,
  dpr,
  staticMode = false,
  children,
  className = "",
  style
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeRef = useRef(null);
  const ink = lightMode ? "#18181b" : "#ffffff";
  const settings = {
    cellSize: clamp(numberOr(cellSize, 60), 8, MAX_CELL_SIZE),
    color: color || ink,
    gridColor: gridColor || ink,
    radius: clamp(numberOr(radius, 140), 1, MAX_RADIUS),
    falloff,
    highlight,
    holdTime: clamp(numberOr(holdTime, 400), 0, MAX_HOLD_MS),
    fadeDuration: clamp(numberOr(fadeDuration, 800), 16, MAX_FADE_MS),
    lineWidth: clamp(numberOr(lineWidth, 1), 0.25, MAX_LINE_WIDTH),
    maxOpacity: clamp(numberOr(maxOpacity, 1), 0, 1),
    fillOpacity: clamp(numberOr(fillOpacity, 0.06), 0, 1),
    gridOpacity: clamp(numberOr(gridOpacity, 0.08), 0, 1),
    gridStyle: STYLES[gridStyle] ?? 0,
    cellRadius: clamp(numberOr(cellRadius, 0), 0, MAX_CELL_RADIUS),
    cellGap: clamp(numberOr(cellGap, 0), 0, MAX_CELL_RADIUS),
    spotlight: clamp(numberOr(spotlight, 0.6), 0, 1),
    clickPulse: Boolean(clickPulse),
    pulseSpeed: clamp(numberOr(pulseSpeed, 600), 1, MAX_PULSE_SPEED),
    pulseInterval: normalizePulseInterval(pulseInterval),
    ambient: clamp(numberOr(ambient, 0), 0, 1),
    edgeFade: clamp(numberOr(edgeFade, 0.2), 0, 0.5),
    intro: Boolean(intro),
    dpr
  };
  const settingsRef = useRef(settings);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === "undefined") return undefined;

    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let glState = null;
    let disposed = false;
    let contextLost = false;

    const setMode = mode => {
      container.dataset.cursorGrid = mode;
    };

    const teardown = () => {
      if (!glState) return;
      glState.destroy();
      glState = null;
    };

    const setup = () => {
      if (disposed || glState) return;
      if (staticMode || motionQuery?.matches) {
        setMode("static");
        return;
      }
      // Sin IntersectionObserver no hay suspensión fuera de pantalla: se usa la
      // rejilla CSS estática en lugar de crear contexto WebGL y RAF continuo.
      if (typeof IntersectionObserver !== "function") {
        setMode("static");
        return;
      }

      let gl = null;
      try {
        gl = canvas.getContext("webgl2", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          depth: false,
          stencil: false
        });
      } catch {
        gl = null;
      }
      if (!gl || gl.isContextLost()) {
        setMode("fallback");
        return;
      }

      const shader = link(gl);
      if (!shader) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        setMode("fallback");
        return;
      }

      const u = shader.uniforms;
      const vao = gl.createVertexArray();
      const stateTexture = gl.createTexture();
      if (!vao || !stateTexture) {
        if (vao) gl.deleteVertexArray(vao);
        if (stateTexture) gl.deleteTexture(stateTexture);
        gl.deleteProgram(shader.program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        setMode("fallback");
        return;
      }
      gl.bindTexture(gl.TEXTURE_2D, stateTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

      const view = { width: 1, height: 1, ratio: 1, cellSize: 0, requestedSize: 0, requestedDpr: undefined };
      const grid = { cols: 0, rows: 0, offX: 0, offY: 0 };
      const pointer = { x: 0, y: 0, inside: false };
      const mouse = { x: 0, y: 0 };
      const pulses = [];
      let levels = new Float32Array(0);
      let waves = new Float32Array(0);
      let targets = new Float32Array(0);
      let touched = new Float32Array(0);
      let pixels = new Uint8Array(0);
      let presence = 0;
      let clock = 0;
      let introClock = settingsRef.current.intro ? 0 : 1;
      let raf = 0;
      let last = 0;
      let visible = true;
      let dirty = true;
      let pulseTimer = null;
      let scheduledPulseInterval = 0;

      const rebuild = () => {
        const s = settingsRef.current;
        view.width = Math.max(1, container.clientWidth);
        view.height = Math.max(1, container.clientHeight);
        const requestedDpr = Number(s.dpr) || window.devicePixelRatio || 1;
        view.ratio = clamp(requestedDpr, 1, MAX_DPR);
        view.requestedDpr = s.dpr;
        canvas.width = Math.max(1, Math.round(view.width * view.ratio));
        canvas.height = Math.max(1, Math.round(view.height * view.ratio));
        const area = view.width * view.height;
        let size = s.cellSize;
        if (area / (size * size) > MAX_CELLS) size = Math.sqrt(area / MAX_CELLS);
        view.requestedSize = s.cellSize;
        const cols = Math.ceil(view.width / size) + 1;
        const rows = Math.ceil(view.height / size) + 1;
        const resized = cols !== grid.cols || rows !== grid.rows || size !== view.cellSize;
        grid.cols = cols;
        grid.rows = rows;
        grid.offX = (view.width - cols * size) / 2;
        grid.offY = (view.height - rows * size) / 2;
        view.cellSize = size;
        if (resized) {
          levels = new Float32Array(cols * rows);
          waves = new Float32Array(cols * rows);
          targets = new Float32Array(cols * rows);
          touched = new Float32Array(cols * rows).fill(-1e9);
          pixels = new Uint8Array(cols * rows);
          gl.bindTexture(gl.TEXTURE_2D, stateTexture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, pixels);
        }
        dirty = true;
      };

      const light = (index, value) => {
        if (value > targets[index]) targets[index] = value;
        touched[index] = clock;
      };

      const energize = (x, y) => {
        const s = settingsRef.current;
        const size = view.cellSize;
        if (s.highlight === "cell") {
          const col = Math.floor((x - grid.offX) / size);
          const row = Math.floor((y - grid.offY) / size);
          if (col >= 0 && row >= 0 && col < grid.cols && row < grid.rows) light(row * grid.cols + col, 1);
          return;
        }
        const r = s.radius;
        const ease = FALLOFF_CURVES[s.falloff] ?? FALLOFF_CURVES.linear;
        const minCol = Math.max(0, Math.floor((x - r - grid.offX) / size));
        const maxCol = Math.min(grid.cols - 1, Math.floor((x + r - grid.offX) / size));
        const minRow = Math.max(0, Math.floor((y - r - grid.offY) / size));
        const maxRow = Math.min(grid.rows - 1, Math.floor((y + r - grid.offY) / size));
        for (let row = minRow; row <= maxRow; row++) {
          for (let col = minCol; col <= maxCol; col++) {
            const cx = grid.offX + col * size + size / 2;
            const cy = grid.offY + row * size + size / 2;
            const dist = Math.hypot(cx - x, cy - y);
            if (dist > r) continue;
            const value = ease(1 - dist / r);
            if (value > 0) light(row * grid.cols + col, value);
          }
        }
      };

      const sweepPulses = s => {
        const size = view.cellSize;
        const ahead = size * 0.6;
        const behind = size * 1.4;
        const far = Math.hypot(view.width, view.height);
        waves.fill(0);
        for (let k = pulses.length - 1; k >= 0; k--) {
          const pulse = pulses[k];
          const ringR = (clock - pulse.t0) * s.pulseSpeed;
          if (ringR - behind * 2 > far) {
            pulses.splice(k, 1);
            continue;
          }
          if (ringR < 0) continue;
          const envelope = pulse.strength * Math.pow(Math.max(0, 1 - ringR / (far + behind)), 0.6);
          const outer = ringR + ahead * 2;
          const minCol = Math.max(0, Math.floor((pulse.x - outer - grid.offX) / size));
          const maxCol = Math.min(grid.cols - 1, Math.floor((pulse.x + outer - grid.offX) / size));
          const minRow = Math.max(0, Math.floor((pulse.y - outer - grid.offY) / size));
          const maxRow = Math.min(grid.rows - 1, Math.floor((pulse.y + outer - grid.offY) / size));
          for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
              const cx = grid.offX + col * size + size / 2;
              const cy = grid.offY + row * size + size / 2;
              const off = Math.hypot(cx - pulse.x, cy - pulse.y) - ringR;
              if (off > ahead * 2 || off < -behind * 2) continue;
              const t = off > 0 ? off / ahead : off / behind;
              const value = envelope * Math.exp(-t * t);
              const index = row * grid.cols + col;
              if (value > waves[index]) waves[index] = value;
            }
          }
        }
        dirty = true;
      };

      const draw = () => {
        const s = settingsRef.current;
        const ratio = view.ratio;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(shader.program);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, stateTexture);
        if (dirty) {
          for (let i = 0; i < levels.length; i++)
            pixels[i] = Math.round(clamp(Math.max(levels[i], waves[i]), 0, 1) * 255);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, grid.cols, grid.rows, gl.RED, gl.UNSIGNED_BYTE, pixels);
          dirty = false;
        }
        const lineDevice = s.lineWidth * ratio;
        const snap = Math.round(lineDevice) % 2 === 1 ? 0.5 : 0;
        gl.uniform1i(u.uState, 0);
        gl.uniform2f(u.uResolution, canvas.width, canvas.height);
        gl.uniform2f(u.uOffset, Math.round(grid.offX * ratio) + snap, Math.round(grid.offY * ratio) + snap);
        gl.uniform1f(u.uCellSize, view.cellSize * ratio);
        gl.uniform2i(u.uCells, grid.cols, grid.rows);
        gl.uniform3fv(u.uColor, hexToRgb(s.color));
        gl.uniform3fv(u.uGridColor, hexToRgb(s.gridColor));
        gl.uniform1f(u.uLineWidth, lineDevice);
        gl.uniform1f(u.uMaxOpacity, s.maxOpacity);
        gl.uniform1f(u.uFillOpacity, s.fillOpacity);
        gl.uniform1f(u.uGridOpacity, s.gridOpacity);
        gl.uniform1f(u.uCellRadius, s.cellRadius * ratio);
        gl.uniform1f(u.uCellGap, s.cellGap * ratio);
        gl.uniform1i(u.uGridStyle, s.gridStyle);
        gl.uniform2f(u.uMouse, mouse.x * ratio, mouse.y * ratio);
        gl.uniform1f(u.uRadius, s.radius * ratio);
        gl.uniform1f(u.uSpotlight, s.spotlight);
        gl.uniform1f(u.uPresence, presence);
        gl.uniform1f(u.uEdgeFade, s.edgeFade);
        gl.uniform1f(u.uReveal, introClock >= 1 ? 1 : 1 - Math.pow(1 - introClock, 2.2));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      };

      const frame = now => {
        raf = 0;
        if (!visible || document.hidden || disposed || contextLost) return;
        const s = settingsRef.current;
        const dt = last ? clamp((now - last) / 1000, 0, 1 / 20) : 1 / 60;
        last = now;
        clock += dt;
        if (introClock < 1) introClock = Math.min(1, introClock + dt / INTRO_SECONDS);

        const follow = 1 - Math.exp(-dt / 0.07);
        mouse.x += (pointer.x - mouse.x) * follow;
        mouse.y += (pointer.y - mouse.y) * follow;
        const presenceGoal = pointer.inside ? 1 : 0;
        presence += (presenceGoal - presence) * (1 - Math.exp(-dt / 0.25));

        if (s.ambient > 0) {
          const chance = s.ambient * dt * levels.length * 0.04;
          let spawns = Math.floor(chance) + (Math.random() < chance % 1 ? 1 : 0);
          while (spawns-- > 0) light(Math.floor(Math.random() * levels.length), 0.25 + Math.random() * 0.45);
        }
        if (pulses.length) sweepPulses(s);
        else if (waves.length && waves.some(value => value > 0)) {
          waves.fill(0);
          dirty = true;
        }

        const holdSeconds = s.holdTime / 1000;
        const fadeStep = dt / (s.fadeDuration / 1000);
        const attack = 1 - Math.exp(-dt / 0.045);
        let active = pulses.length > 0 || introClock < 1 || Math.abs(presence - presenceGoal) > 0.002;
        for (let i = 0; i < levels.length; i++) {
          let target = targets[i];
          if (target <= 0 && levels[i] <= 0) continue;
          if (clock - touched[i] > holdSeconds) target = Math.max(0, target - fadeStep);
          targets[i] = target;
          const before = levels[i];
          const next = target > before ? before + (target - before) * attack : target;
          levels[i] = next < 0.002 ? 0 : next;
          if (levels[i] !== before) dirty = true;
          if (levels[i] > 0 || targets[i] > 0) active = true;
        }
        if (Math.abs(mouse.x - pointer.x) + Math.abs(mouse.y - pointer.y) > 0.05 && presence > 0.002) active = true;
        if (s.ambient > 0) active = true;

        draw();
        if (active) raf = requestAnimationFrame(frame);
      };

      const wake = () => {
        if (!raf && visible && !document.hidden && !disposed && !contextLost) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      };

      const clearPulseTimer = () => {
        if (pulseTimer !== null) {
          window.clearTimeout(pulseTimer);
          pulseTimer = null;
        }
        scheduledPulseInterval = 0;
      };

      const schedulePulseTimer = () => {
        const interval = settingsRef.current.pulseInterval;
        clearPulseTimer();
        if (!interval || disposed || contextLost || !visible || document.hidden) return;
        scheduledPulseInterval = interval;
        pulseTimer = window.setTimeout(() => {
          pulseTimer = null;
          scheduledPulseInterval = 0;
          if (disposed || contextLost || !visible || document.hidden) return;
          if (!settingsRef.current.pulseInterval) return;
          if (pulses.length >= MAX_PULSES) pulses.shift();
          pulses.push({ x: view.width / 2, y: view.height / 2, t0: clock, strength: 0.6 });
          wake();
          schedulePulseTimer();
        }, interval);
      };

      const syncPulseTimer = () => {
        const interval = settingsRef.current.pulseInterval;
        if (interval === 0) {
          clearPulseTimer();
          return;
        }
        if (interval === scheduledPulseInterval) return;
        schedulePulseTimer();
      };

      const locate = event => {
        const rect = container.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
      };

      const onPointerMove = event => {
        // El seguimiento del puntero es una afordancia de ratón/lápiz: se ignora
        // el tacto para no trabajar ni alterar el brillo durante el scroll
        // táctil. El pulso periódico y la entrada siguen activos.
        if (event.pointerType === "touch") return;
        const { x, y, inside } = locate(event);
        const was = pointer.inside;
        pointer.inside = inside;
        if (!inside) {
          if (was) wake();
          return;
        }
        pointer.x = x;
        pointer.y = y;
        if (!was) {
          mouse.x = x;
          mouse.y = y;
        }
        energize(x, y);
        wake();
      };

      const onPointerDown = event => {
        // Sin pulso por toque: el tap ya se usa para desplazar/activar y aquí
        // solo aportaría trabajo extra en móvil.
        if (event.pointerType === "touch") return;
        const s = settingsRef.current;
        const { x, y, inside } = locate(event);
        if (!inside || !s.clickPulse || motionQuery?.matches || staticMode) return;
        if (pulses.length >= MAX_PULSES) pulses.shift();
        pulses.push({ x, y, t0: clock, strength: 1 });
        wake();
      };

      const onPointerLeave = () => {
        pointer.inside = false;
        wake();
      };

      const onVisibility = () => {
        if (document.hidden) {
          cancelAnimationFrame(raf);
          raf = 0;
          clearPulseTimer();
          return;
        }
        last = 0;
        wake();
        schedulePulseTimer();
      };

      const resizeObserver = new ResizeObserver(() => {
        if (contextLost) return;
        rebuild();
        draw();
        wake();
      });
      resizeObserver.observe(container);
      const intersection = new IntersectionObserver(entries => {
        visible = entries.some(entry => entry.isIntersecting);
        if (!visible) {
          cancelAnimationFrame(raf);
          raf = 0;
          clearPulseTimer();
          return;
        }
        last = 0;
        wake();
        schedulePulseTimer();
      });
      intersection.observe(container);

      const destroy = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        clearPulseTimer();
        wakeRef.current = null;
        resizeObserver.disconnect();
        intersection.disconnect();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerdown", onPointerDown);
        document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        document.removeEventListener("visibilitychange", onVisibility);
        gl.deleteTexture(stateTexture);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(shader.program);
        if (!canvas.isConnected && !gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
      };

      const onContextLost = event => {
        event.preventDefault();
        if (disposed) return;
        contextLost = true;
        teardown();
        setMode("fallback");
      };

      glState = { destroy };
      canvas.addEventListener("webglcontextlost", onContextLost, false);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      rebuild();
      if (introClock < 1) pulses.push({ x: view.width / 2, y: view.height / 2, t0: 0.15, strength: 0.6 });
      draw();
      if (contextLost) return;
      setMode("webgl");
      wake();

      wakeRef.current = () => {
        const s = settingsRef.current;
        if (s.cellSize !== view.requestedSize || s.dpr !== view.requestedDpr) rebuild();
        dirty = true;
        draw();
        wake();
        syncPulseTimer();
      };

      schedulePulseTimer();
    };

    const syncPreference = () => {
      if (disposed) return;
      if (staticMode || motionQuery?.matches) {
        teardown();
        setMode("static");
        return;
      }
      if (!glState) setup();
    };

    syncPreference();
    const onMotionChange = () => syncPreference();
    if (motionQuery) {
      if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
      else motionQuery.addListener(onMotionChange);
    }

    return () => {
      disposed = true;
      if (motionQuery) {
        if (motionQuery.removeEventListener) motionQuery.removeEventListener("change", onMotionChange);
        else motionQuery.removeListener(onMotionChange);
      }
      teardown();
      wakeRef.current = null;
    };
  }, [staticMode]);

  useEffect(() => {
    settingsRef.current = settings;
    wakeRef.current?.();
  });

  const rootStyle = {
    "--cg-cell-size": `${settings.cellSize}px`,
    "--cg-grid-color": settings.gridColor,
    "--cg-grid-opacity": String(settings.gridOpacity),
    "--cg-line-width": `${settings.lineWidth}px`,
    ...style
  };

  return (
    <div
      ref={containerRef}
      className={["cursor-grid", className].filter(Boolean).join(" ")}
      data-cursor-grid={staticMode ? "static" : undefined}
      style={rootStyle}
    >
      <canvas ref={canvasRef} className="cursor-grid__canvas" aria-hidden="true" />
      <div className="cursor-grid__fallback" aria-hidden="true" />
      {children ? <div className="cursor-grid__children">{children}</div> : null}
    </div>
  );
};

export default CursorGrid;
