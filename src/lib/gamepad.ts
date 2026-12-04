import { useEffect, useRef, useState } from "react";

interface ConsoleInputHandlers {
  onPrevBlade: () => void;
  onNextBlade: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onConfirm?: () => void;
  onBack?: () => void;
  onToggleGuide: () => void;
  onControllerInput?: () => void;
  disabled?: boolean;
}

export function useConsoleInput(handlers: ConsoleInputHandlers) {
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [lastButton, setLastButton] = useState<string | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const h = handlersRef.current;

      if (event.key === "g" || event.key === "G") {
        event.preventDefault();
        h.onControllerInput?.();
        h.onToggleGuide();
        return;
      }

      if (h.disabled && document.querySelector("dialog[open]")) return;

      if (event.key === "ArrowLeft" || event.key === "q" || event.key === "Q") {
        event.preventDefault();
        h.onControllerInput?.();
        h.onPrevBlade();
      } else if (event.key === "ArrowRight" || event.key === "e" || event.key === "E") {
        event.preventDefault();
        h.onControllerInput?.();
        h.onNextBlade();
      } else if (event.key === "ArrowUp" && h.onMoveUp) {
        event.preventDefault();
        h.onControllerInput?.();
        h.onMoveUp();
      } else if (event.key === "ArrowDown" && h.onMoveDown) {
        event.preventDefault();
        h.onControllerInput?.();
        h.onMoveDown();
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

      if (justPressed(16) || justPressed(9)) {
        setLastButton("Guide / Start");
        h.onControllerInput?.();
        h.onToggleGuide();
      } else if (!h.disabled) {
        if (justPressed(4) || justPressed(14)) {
          setLastButton(justPressed(4) ? "LB" : "D-Pad Left");
          h.onControllerInput?.();
          h.onPrevBlade();
        } else if (justPressed(5) || justPressed(15)) {
          setLastButton(justPressed(5) ? "RB" : "D-Pad Right");
          h.onControllerInput?.();
          h.onNextBlade();
        } else if (justPressed(12)) {
          setLastButton("D-Pad Up");
          h.onControllerInput?.();
          h.onMoveUp?.();
        } else if (justPressed(13)) {
          setLastButton("D-Pad Down");
          h.onControllerInput?.();
          h.onMoveDown?.();
        } else if (justPressed(0)) {
          setLastButton("A");
          h.onControllerInput?.();
          h.onConfirm?.();
        } else if (justPressed(1)) {
          setLastButton("B");
          h.onControllerInput?.();
          h.onBack?.();
        }

        const now = performance.now();
        if (now - lastStickTime > 260) {
          const axisX = pad.axes[0] ?? 0;
          const axisY = pad.axes[1] ?? 0;
          if (axisX < -0.7) {
            lastStickTime = now;
            setLastButton("Stick Left");
            h.onControllerInput?.();
            h.onPrevBlade();
          } else if (axisX > 0.7) {
            lastStickTime = now;
            setLastButton("Stick Right");
            h.onControllerInput?.();
            h.onNextBlade();
          } else if (axisY < -0.7 && h.onMoveUp) {
            lastStickTime = now;
            setLastButton("Stick Up");
            h.onControllerInput?.();
            h.onMoveUp();
          } else if (axisY > 0.7 && h.onMoveDown) {
            lastStickTime = now;
            setLastButton("Stick Down");
            h.onControllerInput?.();
            h.onMoveDown();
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
