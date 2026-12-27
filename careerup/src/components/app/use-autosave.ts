"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionState } from "@/lib/action-state";

export type SaveStatus = "saved" | "dirty" | "saving" | "error";

/** Guarda sempre a versão mais recente, uma gravação de cada vez. */
export function useAutosave<T>(value: T, save: (value: T) => Promise<ActionState>, delay = 900) {
  const latest = useRef(value);
  const saved = useRef(value);
  const running = useRef<Promise<boolean> | null>(null);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [error, setError] = useState<string>();
  const [version, setVersion] = useState(0);

  const flush = useCallback((): Promise<boolean> => {
    running.current ??= (async () => {
      try {
        while (saved.current !== latest.current) {
          const snapshot = latest.current;
          setStatus("saving");
          const result = await save(snapshot);
          if (!result?.ok) {
            setError(result?.message ?? "Não foi possível guardar.");
            setStatus("error");
            return false;
          }
          saved.current = snapshot;
          setVersion((v) => v + 1);
        }
        setError(undefined);
        setStatus("saved");
        return true;
      } catch {
        setError("Sem ligação. As alterações ainda não foram guardadas.");
        setStatus("error");
        return false;
      } finally {
        running.current = null;
      }
    })();
    return running.current;
  }, [save]);

  useEffect(() => {
    latest.current = value;
    if (value === saved.current) return;
    setStatus((s) => (s === "saving" ? s : "dirty"));
    const timer = setTimeout(flush, delay);
    return () => clearTimeout(timer);
  }, [value, delay, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (saved.current !== latest.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      // Ao sair para outra página da aplicação, guarda o que faltar.
      if (saved.current !== latest.current) void flush();
    };
  }, [flush]);

  return { status, error, version, flush };
}
