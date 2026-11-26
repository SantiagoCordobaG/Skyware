// DepthText — adapted from the official React Bits registry item "DepthText-JS-TW".
// Retrieved 2026-11-26 from https://reactbits.dev/r/DepthText-JS-TW (registry JSON, files[].content).
// Upstream license: MIT + Commons Clause v1.0, https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
// (use as part of a website/product; no resale or redistribution of the component itself).
// Local changes: published JS kept, Skyware palette default, external `paused` control,
// runtime reduced-motion handling, document.hidden/offscreen suspension and full
// listener/RAF cleanup. No behavioural changes to the layer/colour algorithm.

import { useEffect, useMemo, useRef, useState } from "react";

const MAX_LAYERS = 64;
const INTRO_MS = 1200;
const PUSH_STIFFNESS = 260;
const PUSH_DAMPING = 17;
const PRESS_EXTRA = 0.25;
const FLOAT_EASE = 0.7;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getLayerColor = (faceColor, depthColor, index, total) => {
  const progress = total <= 1 ? 1 : index / total;
  const eased = progress * progress;
  const faceMix = Math.round((1 - eased) * 72 + 4);
  return `color-mix(in srgb, color-mix(in srgb, ${faceColor} ${faceMix}%, ${depthColor}) 92%, black)`;
};

const getFadeColor = (depthColor, index, total, outline) => {
  const reach = (layer) => Math.pow(clamp(1 - (layer - 0.5) / total, 0, 1), 1.6);
  const here = reach(index);
  const behind = index >= total ? 0 : reach(index + 1);
  const alpha = outline ? here : behind >= 1 ? 1 : 1 - (1 - here) / (1 - behind);
  return `color-mix(in srgb, ${depthColor} ${(clamp(alpha, 0, 1) * 100).toFixed(2)}%, transparent)`;
};

const getTransform = (rotateX, rotateY, lift = 0, roll = 0, sink = 0) =>
  [
    lift ? `translateY(${lift.toFixed(2)}px)` : "",
    roll ? `rotateZ(${roll.toFixed(3)}deg)` : "",
    `rotateX(${rotateX.toFixed(3)}deg) rotateY(${rotateY.toFixed(3)}deg)`,
    sink ? `translateZ(${(-sink).toFixed(2)}px)` : "",
  ]
    .filter(Boolean)
    .join(" ");

const DepthText = ({
  text = "Elevate",
  layers = 34,
  depth = 2.4,
  faceColor = "currentColor",
  depthColor = "#1976ff",
  gradientDepth = false,
  tilt = 7.5,
  pointerTracking = true,
  smoothing = 0.14,
  perspective = 900,
  autoOrbit = true,
  orbitSpeed = 0.35,
  hoverPush = 0,
  float = false,
  fontSize = "clamp(3rem, 12vw, 7rem)",
  fontWeight = 900,
  shadow = true,
  outline = false,
  intro = true,
  paused = false,
  className = "",
  style = {},
}) => {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const rotationRef = useRef(null);
  const motionRef = useRef({ push: 0, velocity: 0, float: 0 });
  const introRef = useRef(intro && !paused ? 0 : 1);
  const orbitRef = useRef(0);
  const [initialGrow] = useState(() => (intro && !paused ? 0 : 1));

  const safeLayers = clamp(Math.round(Number(layers) || 1), 2, MAX_LAYERS);
  const safeDepth = clamp(Number(depth) || 0, 0, 12);
  const safeTilt = clamp(Number(tilt) || 0, 0, 12);
  const safeSmoothing = clamp(Number(smoothing) || 0.14, 0.02, 0.35);
  const safePerspective = clamp(Number(perspective) || 900, 300, 2000);
  const safeOrbitSpeed = clamp(Number(orbitSpeed) || 0, 0, 2);
  const safePush = clamp(Number(hoverPush) || 0, 0, 1);
  const extent = safeLayers * safeDepth;

  const baseRotation = useMemo(
    () => ({ x: -safeTilt * 0.32, y: safeTilt * 0.42 }),
    [safeTilt]
  );
  const [initialTransform] = useState(() =>
    getTransform(baseRotation.x, baseRotation.y)
  );

  const depthLayers = useMemo(
    () =>
      Array.from({ length: safeLayers }, (_, layerIndex) => {
        const index = safeLayers - layerIndex;
        return {
          index,
          color: gradientDepth
            ? getFadeColor(depthColor, index, safeLayers, outline)
            : getLayerColor(faceColor, depthColor, index, safeLayers),
          transform: `translateZ(calc(var(--depth-text-grow, 1) * ${(-index * safeDepth).toFixed(2)}px))`,
        };
      }),
    [safeLayers, safeDepth, faceColor, depthColor, gradientDepth, outline]
  );

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage || typeof window === "undefined") return undefined;

    // External pause: keep the last painted transform/growth frozen and install
    // no RAF loop, pointer listener or observer until the prop is released.
    if (paused) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    const motion = motionRef.current;
    const current = rotationRef.current || { ...baseRotation };
    const target = { ...baseRotation };
    rotationRef.current = current;

    let frameId = 0;
    let lastTime = 0;
    let size = root.offsetHeight;
    let activePointer = false;
    let hovered = false;
    let pressed = false;
    let offscreen = false;
    let documentHidden = document.hidden;
    let reduced = motionQuery.matches;
    let canTrackPointer = pointerTracking && pointerQuery.matches && !reduced;
    let listensToHover = (safePush > 0 || float) && !reduced;

    const canAnimate = () => !paused && !reduced && !offscreen && !documentHidden;
    const sinkAmount = () => clamp(motion.push, -0.25, 1);

    const applyTransform = () => {
      const time = orbitRef.current;
      const drift = motion.float;
      stage.style.transform = getTransform(
        current.x + (drift ? Math.cos(time * 1.19) * 2 * drift : 0),
        current.y + (drift ? Math.sin(time * 0.86 + 2.1) * 4 * drift : 0),
        drift ? Math.sin(time * 1.43) * size * 0.045 * drift : 0,
        drift ? Math.sin(time * 1.03 + 0.8) * 1.6 * drift : 0,
        sinkAmount() * extent
      );
    };

    const applyGrow = () => {
      const progress = introRef.current;
      const grow = progress >= 1 ? 1 : 1 - Math.pow(1 - progress, 3);
      const value = grow * (1 - sinkAmount());
      stage.style.setProperty("--depth-text-grow", value === 1 ? "1" : value.toFixed(4));
    };

    const stop = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      lastTime = 0;
    };

    const settleStatic = () => {
      introRef.current = 1;
      motion.push = 0;
      motion.velocity = 0;
      motion.float = 0;
      current.x = baseRotation.x;
      current.y = baseRotation.y;
      target.x = baseRotation.x;
      target.y = baseRotation.y;
      applyGrow();
      applyTransform();
    };

    const handlePointerMove = (event) => {
      if (!canAnimate()) return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      activePointer = true;
      const x = clamp(
        (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.8),
        -1,
        1
      );
      const y = clamp(
        (event.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.8),
        -1,
        1
      );

      target.x = baseRotation.x - y * safeTilt;
      target.y = baseRotation.y + x * safeTilt;
      start();
    };

    const handlePointerLeave = () => {
      activePointer = false;
      target.x = baseRotation.x;
      target.y = baseRotation.y;
      start();
    };

    const handlePointerOut = (event) => {
      if (!event.relatedTarget) handlePointerLeave();
    };

    const isHoverPointer = (event) =>
      event.pointerType === "mouse" || event.pointerType === "pen";

    const handleEnter = (event) => {
      if (!isHoverPointer(event)) return;
      hovered = true;
      start();
    };

    const handleLeave = () => {
      hovered = false;
      pressed = false;
      start();
    };

    const handleDown = () => {
      pressed = true;
      start();
    };

    const handleUp = (event) => {
      pressed = false;
      if (!isHoverPointer(event)) hovered = false;
      start();
    };

    const addPointerListeners = () => {
      if (!canTrackPointer) return;
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerout", handlePointerOut);
      window.addEventListener("blur", handlePointerLeave);
    };

    const removePointerListeners = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("blur", handlePointerLeave);
    };

    const addHoverListeners = () => {
      if (!listensToHover) return;
      root.addEventListener("pointerenter", handleEnter);
      root.addEventListener("pointerleave", handleLeave);
      root.addEventListener("pointerdown", handleDown);
      root.addEventListener("pointerup", handleUp);
      root.addEventListener("pointercancel", handleLeave);
    };

    const removeHoverListeners = () => {
      root.removeEventListener("pointerenter", handleEnter);
      root.removeEventListener("pointerleave", handleLeave);
      root.removeEventListener("pointerdown", handleDown);
      root.removeEventListener("pointerup", handleUp);
      root.removeEventListener("pointercancel", handleLeave);
    };

    function tick(now) {
      if (!canAnimate()) {
        frameId = 0;
        return;
      }

      const delta = lastTime ? Math.min(now - lastTime, 50) : 16;
      lastTime = now;
      orbitRef.current += delta / 1000;

      if (introRef.current < 1) {
        introRef.current = Math.min(1, introRef.current + delta / INTRO_MS);
      }

      if ((!canTrackPointer || !activePointer) && autoOrbit) {
        const orbit = orbitRef.current * safeOrbitSpeed * Math.PI * 2;
        const fallbackAmount = canTrackPointer ? 0.18 : 0.55;
        target.x = baseRotation.x + Math.sin(orbit) * safeTilt * fallbackAmount;
        target.y = baseRotation.y + Math.cos(orbit * 0.85) * safeTilt * fallbackAmount;
      }

      current.x += (target.x - current.x) * safeSmoothing;
      current.y += (target.y - current.y) * safeSmoothing;

      const pushGoal =
        safePush > 0 && (hovered || pressed)
          ? Math.min(1, safePush + (pressed ? PRESS_EXTRA : 0))
          : 0;
      let remaining = delta / 1000;
      while (remaining > 0) {
        const step = Math.min(remaining, 1 / 120);
        motion.velocity +=
          (PUSH_STIFFNESS * (pushGoal - motion.push) - PUSH_DAMPING * motion.velocity) *
          step;
        motion.push += motion.velocity * step;
        remaining -= step;
      }
      const springIdle =
        Math.abs(pushGoal - motion.push) < 0.0005 && Math.abs(motion.velocity) < 0.002;
      if (springIdle) {
        motion.push = pushGoal;
        motion.velocity = 0;
      }

      const floatGoal = float && !hovered && !pressed ? 1 : 0;
      motion.float += (floatGoal - motion.float) * (1 - Math.exp(-delta / 1000 / FLOAT_EASE));
      if (Math.abs(floatGoal - motion.float) < 0.001) motion.float = floatGoal;

      applyGrow();
      applyTransform(now);

      const settled =
        Math.abs(target.x - current.x) < 0.001 && Math.abs(target.y - current.y) < 0.001;
      if (!autoOrbit && !motion.float && settled && springIdle && introRef.current >= 1) {
        frameId = 0;
        return;
      }

      frameId = requestAnimationFrame(tick);
    }

    function start() {
      if (frameId || !canAnimate()) return;
      lastTime = 0;
      frameId = requestAnimationFrame(tick);
    }

    const handleVisibility = () => {
      documentHidden = document.hidden;
      if (documentHidden) stop();
      else start();
    };

    const handleMotionChange = () => {
      reduced = motionQuery.matches;
      canTrackPointer = pointerTracking && pointerQuery.matches && !reduced;
      listensToHover = (safePush > 0 || float) && !reduced;

      if (reduced) {
        stop();
        removePointerListeners();
        removeHoverListeners();
        activePointer = false;
        hovered = false;
        pressed = false;
        settleStatic();
        return;
      }

      addPointerListeners();
      addHoverListeners();
      start();
    };

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            offscreen = !entry.isIntersecting;
            if (offscreen) stop();
            else start();
          });
    observer?.observe(root);

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            size = root.offsetHeight;
          });
    resizeObserver?.observe(root);

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener?.("change", handleMotionChange);

    if (reduced) {
      settleStatic();
    } else {
      addPointerListeners();
      addHoverListeners();
      applyGrow();
      applyTransform();
      start();
    }

    return () => {
      stop();
      removePointerListeners();
      removeHoverListeners();
      observer?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener?.("change", handleMotionChange);
    };
  }, [
    autoOrbit,
    baseRotation,
    float,
    paused,
    pointerTracking,
    safeOrbitSpeed,
    safePush,
    safeSmoothing,
    safeTilt,
    extent,
  ]);

  const rootStyle = {
    ...style,
    overflow: "visible",
    perspective: `${safePerspective}px`,
    perspectiveOrigin: "50% 48%",
    isolation: "isolate",
  };

  const stageStyle = {
    transformStyle: "preserve-3d",
    transform: initialTransform,
    transformOrigin: "50% 50%",
    willChange: paused ? "auto" : "transform",
    overflow: "visible",
    "--depth-text-grow": initialGrow,
  };

  const textStyle = {
    fontSize,
    fontWeight,
    lineHeight: 0.86,
    letterSpacing: "-0.065em",
    whiteSpace: "nowrap",
    userSelect: "none",
    transformStyle: "preserve-3d",
    backfaceVisibility: "hidden",
    fontKerning: "normal",
    textRendering: "geometricPrecision",
  };

  const outlineStyle = outline
    ? { WebkitTextFillColor: "transparent", WebkitTextStroke: "max(1px, 0.012em) currentColor" }
    : null;

  return (
    <span ref={rootRef} className={`inline-block ${className}`.trim()} style={rootStyle}>
      <span ref={stageRef} className="relative inline-grid place-items-center" style={stageStyle}>
        {depthLayers.map((layer) => (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 inline-block"
            key={layer.index}
            style={{
              ...textStyle,
              ...outlineStyle,
              color: layer.color,
              transform: layer.transform,
              textShadow:
                shadow && !gradientDepth && layer.index === safeLayers
                  ? `0 0.18em 0.32em color-mix(in srgb, ${depthColor} 24%, rgba(0, 0, 0, 0.42))`
                  : undefined,
            }}
          >
            {text}
          </span>
        ))}
        <span
          className="relative z-10 inline-block"
          style={{
            ...textStyle,
            color: faceColor,
            textShadow: shadow ? "0 0.035em 0.07em rgba(0, 0, 0, 0.28)" : "none",
            transform: "translateZ(0.6px)",
          }}
        >
          {text}
        </span>
      </span>
    </span>
  );
};

export default DepthText;
