import { useEffect, useRef, useState } from "react";

export type SpatialDirection = "left" | "right" | "up" | "down";

interface ConsoleInputHandlers {
  onPrevPivot: () => void;
  onNextPivot: () => void;
  onSpatialMove?: (direction: SpatialDirection) => boolean;
  onConfirm?: () => void;
  onBack?: () => void;
  onToggleGuide: () => void;
  onInspectBmo?: () => void;
  onControllerInput?: () => void;
  disabled?: boolean;
}

export function findSpatialCandidate(
  container: HTMLElement,
  current: HTMLElement,
  direction: SpatialDirection,
): HTMLElement | null {
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>('[data-metro-tile="true"]'),
  ).filter((el) => {
    if (el === current) return false;
    if (typeof el.checkVisibility === "function") {
      return el.checkVisibility();
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });

  const cur = current.getBoundingClientRect();
  const curCx = (cur.left + cur.right) / 2;
  const curCy = (cur.top + cur.bottom) / 2;
  const tolerance = 6;

  const aligned: { el: HTMLElement; gap: number; perp: number }[] = [];
  const fallback: { el: HTMLElement; score: number }[] = [];

  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    const cx = (r.left + r.right) / 2;
    const cy = (r.top + r.bottom) / 2;

    let gap = -1;
    let overlapsPerp = false;
    let perpOffset = 0;

    if (direction === "right") {
      if (r.left < cur.right - tolerance) continue;
      gap = Math.max(0, r.left - cur.right);
      overlapsPerp = r.bottom > cur.top + tolerance && r.top < cur.bottom - tolerance;
      perpOffset = Math.abs(cy - curCy);
    } else if (direction === "left") {
      if (r.right > cur.left + tolerance) continue;
      gap = Math.max(0, cur.left - r.right);
      overlapsPerp = r.bottom > cur.top + tolerance && r.top < cur.bottom - tolerance;
      perpOffset = Math.abs(cy - curCy);
    } else if (direction === "down") {
      if (r.top < cur.bottom - tolerance) continue;
      gap = Math.max(0, r.top - cur.bottom);
      overlapsPerp = r.right > cur.left + tolerance && r.left < cur.right - tolerance;
      perpOffset = Math.abs(cx - curCx);
    } else {
      if (r.bottom > cur.top + tolerance) continue;
      gap = Math.max(0, cur.top - r.bottom);
      overlapsPerp = r.right > cur.left + tolerance && r.left < cur.right - tolerance;
      perpOffset = Math.abs(cx - curCx);
    }

    if (overlapsPerp) {
      aligned.push({ el, gap, perp: perpOffset });
    } else {
      fallback.push({ el, score: gap + 2.5 * perpOffset });
    }
  }

  if (aligned.length > 0) {
    aligned.sort((a, b) => a.gap - b.gap || a.perp - b.perp);
    return aligned[0].el;
  }

  if (fallback.length > 0) {
    fallback.sort((a, b) => a.score - b.score);
    return fallback[0].el;
  }

  return null;
}

export function useConsoleInput(handlers: ConsoleInputHandlers) {
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [lastButton, setLastButton] = useState<string | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;

      const composed = event.composedPath()[0] as HTMLElement | undefined;
      const target = composed ?? (event.target as HTMLElement | null);
      if (
        target &&
        typeof target.matches === "function" &&
        target.matches('input, textarea, select, [contenteditable="true"], :read-write')
      ) {
        return;
      }

      const h = handlersRef.current;

      if (event.key === "g" || event.key === "G" || event.key === "y" || event.key === "Y") {
        event.preventDefault();
        h.onControllerInput?.();
        h.onToggleGuide();
        return;
      }

      if (h.disabled && document.querySelector("dialog[open]")) return;

      if (event.key === "x" || event.key === "X") {
        if (h.onInspectBmo) {
          event.preventDefault();
          h.onControllerInput?.();
          h.onInspectBmo();
        }
        return;
      }

      if (event.key === "q" || event.key === "Q") {
        event.preventDefault();
        h.onControllerInput?.();
        h.onPrevPivot();
        return;
      }

      if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        h.onControllerInput?.();
        h.onNextPivot();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        h.onControllerInput?.();
        if (!h.onSpatialMove?.("left")) {
          h.onPrevPivot();
        }
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        h.onControllerInput?.();
        if (!h.onSpatialMove?.("right")) {
          h.onNextPivot();
        }
      } else if (event.key === "ArrowUp") {
        if (h.onSpatialMove?.("up")) {
          event.preventDefault();
          h.onControllerInput?.();
        }
      } else if (event.key === "ArrowDown") {
        if (h.onSpatialMove?.("down")) {
          event.preventDefault();
          h.onControllerInput?.();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Gamepad API polling (only active when a controller is connected)
  useEffect(() => {
    if (typeof navigator === "undefined" || !("getGamepads" in navigator)) return;

    let rafId = 0;
    let prevButtons: boolean[] = [];
    let lastStickTime = 0;

    const poll = () => {
      const pads = navigator.getGamepads();
      const pad = pads.find((p) => p && p.connected) ?? null;

      if (!pad) {
        setGamepadName(null);
        rafId = 0;
        return;
      }

      setGamepadName(pad.id);
      const h = handlersRef.current;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (index: number) => Boolean(pressed[index] && !prevButtons[index]);

      if (justPressed(16) || justPressed(9) || justPressed(3)) {
        setLastButton(justPressed(3) ? "Y (Guide)" : "Guide / Start");
        h.onControllerInput?.();
        h.onToggleGuide();
      } else if (!h.disabled) {
        if (justPressed(4)) {
          setLastButton("LB");
          h.onControllerInput?.();
          h.onPrevPivot();
        } else if (justPressed(5)) {
          setLastButton("RB");
          h.onControllerInput?.();
          h.onNextPivot();
        } else if (justPressed(14)) {
          setLastButton("D-Pad Left");
          h.onControllerInput?.();
          if (!h.onSpatialMove?.("left")) h.onPrevPivot();
        } else if (justPressed(15)) {
          setLastButton("D-Pad Right");
          h.onControllerInput?.();
          if (!h.onSpatialMove?.("right")) h.onNextPivot();
        } else if (justPressed(12)) {
          setLastButton("D-Pad Up");
          h.onControllerInput?.();
          h.onSpatialMove?.("up");
        } else if (justPressed(13)) {
          setLastButton("D-Pad Down");
          h.onControllerInput?.();
          h.onSpatialMove?.("down");
        } else if (justPressed(0)) {
          setLastButton("A");
          h.onControllerInput?.();
          h.onConfirm?.();
        } else if (justPressed(1)) {
          setLastButton("B");
          h.onControllerInput?.();
          h.onBack?.();
        } else if (justPressed(2)) {
          setLastButton("X (BMO)");
          h.onControllerInput?.();
          h.onInspectBmo?.();
        }

        const now = performance.now();
        if (now - lastStickTime > 260) {
          const axisX = pad.axes[0] ?? 0;
          const axisY = pad.axes[1] ?? 0;
          if (axisX < -0.7) {
            lastStickTime = now;
            setLastButton("Stick Left");
            h.onControllerInput?.();
            if (!h.onSpatialMove?.("left")) h.onPrevPivot();
          } else if (axisX > 0.7) {
            lastStickTime = now;
            setLastButton("Stick Right");
            h.onControllerInput?.();
            if (!h.onSpatialMove?.("right")) h.onNextPivot();
          } else if (axisY < -0.7) {
            lastStickTime = now;
            setLastButton("Stick Up");
            h.onControllerInput?.();
            h.onSpatialMove?.("up");
          } else if (axisY > 0.7) {
            lastStickTime = now;
            setLastButton("Stick Down");
            h.onControllerInput?.();
            h.onSpatialMove?.("down");
          }
        }
      } else if (justPressed(1)) {
        setLastButton("B");
        h.onBack?.();
      }

      prevButtons = pressed;
      rafId = window.requestAnimationFrame(poll);
    };

    const startPolling = () => {
      if (!rafId) rafId = window.requestAnimationFrame(poll);
    };

    const onConnected = (event: GamepadEvent) => {
      setGamepadName(event.gamepad.id);
      startPolling();
    };

    const onDisconnected = () => {
      const pads = navigator.getGamepads();
      if (!pads.some((p) => p && p.connected)) {
        setGamepadName(null);
      }
    };

    window.addEventListener("gamepadconnected", onConnected);
    window.addEventListener("gamepaddisconnected", onDisconnected);

    if (navigator.getGamepads().some((p) => p && p.connected)) {
      startPolling();
    }

    return () => {
      window.removeEventListener("gamepadconnected", onConnected);
      window.removeEventListener("gamepaddisconnected", onDisconnected);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return { gamepadName, lastButton };
}
