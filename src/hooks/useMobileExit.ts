import { useCallback, useEffect, useRef } from "react";
import type { MouseEvent, RefObject } from "react";
import { runMobileExit } from "../utils/mobileExit";

export function useMobileExit(root: RefObject<HTMLDivElement | null>, onLeaving: (leaving: boolean) => void) {
  const busy = useRef(false);
  const closeRequested = useRef(false);
  const cancelPending = useRef<(() => void) | null>(null);
  const captureClose = useCallback((event: MouseEvent<HTMLDivElement>) => {
    closeRequested.current = event.target instanceof Element && !!event.target.closest(".mobile-close");
  }, []);
  const cancelExit = useCallback(() => {
    cancelPending.current?.();
    cancelPending.current = null;
    busy.current = false;
    closeRequested.current = false;
    onLeaving(false);
  }, [onLeaving]);
  const beginExit = useCallback((complete: () => void) => {
    if (busy.current) return;
    const container = root.current;
    if (!container) { complete(); return; }
    busy.current = true;
    onLeaving(true);
    cancelPending.current = runMobileExit(container, closeRequested.current, () => {
      busy.current = false;
      closeRequested.current = false;
      cancelPending.current = null;
      onLeaving(false);
      complete();
    });
    closeRequested.current = false;
  }, [root, onLeaving]);
  useEffect(() => () => { cancelPending.current?.(); }, []);
  return { beginExit, cancelExit, captureClose };
}
