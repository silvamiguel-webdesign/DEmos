"use client";
import Image from "next/image";
import { useState } from "react";
import { CV_TEMPLATE_IDS, PLANS } from "@/config/plans";
import { cn } from "@/lib/cn";
import { TEMPLATE_INFO } from "@/modules/cv/schema";

/** As imagens são exportações reais da plataforma (npm run templates:preview). */
export function TemplateGallery() {
  const [selected, setSelected] = useState<(typeof CV_TEMPLATE_IDS)[number]>("executivo");
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1" role="group" aria-label="Modelos de CV">
        {CV_TEMPLATE_IDS.map((id) => (
          <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}
            className={cn("rounded-control border p-4 text-left transition-colors", selected === id ? "border-electric bg-white" : "border-transparent hover:bg-white")}>
            <span className="font-bold text-navy">{TEMPLATE_INFO[id].name}</span>
            <span className="ml-2 text-sm text-muted">{PLANS.free.templates.includes(id) ? "Gratuito" : "Premium"}</span>
            <span className="mt-1 block text-sm text-muted">{TEMPLATE_INFO[id].description}</span>
          </button>
        ))}
      </div>
      <figure>
        <div className="relative aspect-[4/3] overflow-hidden rounded-panel border border-line bg-white">
          <Image src={`/modelos/${selected}.png`} alt={`CV de exemplo no modelo ${TEMPLATE_INFO[selected].name}`} fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover object-top" />
        </div>
        <figcaption className="mt-3 text-sm text-muted">Exportação real da plataforma, com dados de exemplo.</figcaption>
      </figure>
    </div>
  );
}
