/** Gera as imagens dos modelos em public/modelos a partir dos próprios PDFs. Requer pdftoppm (poppler). */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { CV_TEMPLATE_IDS } from "@/config/plans";
import { EXAMPLE_CV } from "@/modules/cv/example";
import { renderCvPdf } from "@/modules/cv/pdf/render";

mkdirSync("public/modelos", { recursive: true });
for (const id of CV_TEMPLATE_IDS) {
  const pdf = `public/modelos/${id}.pdf`;
  writeFileSync(pdf, await renderCvPdf(EXAMPLE_CV, id));
  execFileSync("pdftoppm", ["-png", "-singlefile", "-r", "110", pdf, `public/modelos/${id}`]);
  rmSync(pdf);
  console.log(`public/modelos/${id}.png`);
}
