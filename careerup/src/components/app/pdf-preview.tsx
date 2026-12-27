"use client";
import { useEffect, useRef, useState } from "react";

/** Desenha o PDF real, para que a pré-visualização seja igual ao ficheiro exportado. */
export function PdfPreview({ url, version }: { url: string; version: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const response = await fetch(`${url}?v=${version}`);
        if (!response.ok) throw new Error(String(response.status));
        const task = pdfjs.getDocument({ data: await response.arrayBuffer() });
        destroy = () => void task.destroy();
        const doc = await task.promise;
        const pages: HTMLCanvasElement[] = [];
        for (let n = 1; n <= doc.numPages && !cancelled; n++) {
          const page = await doc.getPage(n);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = "block w-full border border-line bg-white shadow-[0_1px_3px_rgb(11_27_59/0.12)]";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `Página ${n} de ${doc.numPages} do CV`);
          await page.render({ canvas, viewport }).promise;
          pages.push(canvas);
        }
        // Troca tudo de uma vez, para não piscar a cada alteração.
        if (!cancelled) {
          box.current?.replaceChildren(...pages);
          setState("ready");
        }
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [url, version]);
  return (
    <div>
      {state === "loading" ? <p className="text-sm text-muted">A preparar a pré-visualização…</p> : null}
      {state === "error" ? <p role="alert" className="mb-3 text-sm text-bad">Não foi possível atualizar a pré-visualização. O CV está guardado e pode ser descarregado.</p> : null}
      <div ref={box} className="space-y-4" data-testid="pdf-preview" />
    </div>
  );
}
