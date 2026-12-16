import { useCallback, useEffect, useRef, useState } from "react";

export type StepStatus = "idle" | "listening" | "no-sensor" | "denied";

export type StepCounter = {
  supported: boolean;
  active: boolean;
  status: StepStatus;
  sessionSteps: number;
  start: () => Promise<void>;
  stop: () => void;
};

type MotionPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

/**
 * Counts steps with the phone's accelerometer while the page is open.
 * Uses a simple low-pass filter plus peak detection on acceleration magnitude.
 */
export function useStepCounter(onSteps: (steps: number) => void): StepCounter {
  const supported = typeof window !== "undefined" && "DeviceMotionEvent" in window;
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState<StepStatus>("idle");
  const [sessionSteps, setSessionSteps] = useState(0);
  const callback = useRef(onSteps);
  callback.current = onSteps;

  const stop = useCallback(() => {
    setActive(false);
    setStatus("idle");
  }, []);

  const start = useCallback(async () => {
    if (!supported) {
      setStatus("no-sensor");
      return;
    }
    const permissionApi = DeviceMotionEvent as unknown as MotionPermission;
    if (typeof permissionApi.requestPermission === "function") {
      try {
        const result = await permissionApi.requestPermission();
        if (result !== "granted") {
          setStatus("denied");
          return;
        }
      } catch {
        setStatus("denied");
        return;
      }
    }
    setSessionSteps(0);
    setStatus("listening");
    setActive(true);
  }, [supported]);

  useEffect(() => {
    if (!active) return;
    let smoothed = 9.8;
    let baseline = 9.8;
    let above = false;
    let lastStep = 0;
    let pending = 0;
    let receivedData = false;

    const handleMotion = (event: DeviceMotionEvent) => {
      const a = event.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null) return;
      receivedData = true;
      const magnitude = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
      smoothed = smoothed * 0.75 + magnitude * 0.25;
      baseline = baseline * 0.97 + magnitude * 0.03;
      const diff = smoothed - baseline;
      const now = performance.now();
      if (!above && diff > 1.1 && now - lastStep > 280) {
        above = true;
        lastStep = now;
        pending += 1;
      } else if (above && diff < 0.25) {
        above = false;
      }
    };

    window.addEventListener("devicemotion", handleMotion);
    const flush = window.setInterval(() => {
      if (pending > 0) {
        const count = pending;
        pending = 0;
        setSessionSteps((value) => value + count);
        callback.current(count);
      }
    }, 1500);
    const sensorCheck = window.setTimeout(() => {
      if (!receivedData) {
        setStatus("no-sensor");
        setActive(false);
      }
    }, 3000);

    return () => {
      window.removeEventListener("devicemotion", handleMotion);
      window.clearInterval(flush);
      window.clearTimeout(sensorCheck);
      if (pending > 0) callback.current(pending);
    };
  }, [active]);

  return { supported, active, status, sessionSteps, start, stop };
}
