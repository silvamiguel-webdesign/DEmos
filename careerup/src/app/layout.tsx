import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CareerUp: CV e preparação para entrevistas", template: "%s | CareerUp" },
  description: "Cria um CV profissional, treina entrevistas para a profissão que procuras e recebe uma avaliação de cada resposta.",
};
export const viewport: Viewport = { themeColor: "#0b1b3b" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT">
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-2">
          Saltar para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
