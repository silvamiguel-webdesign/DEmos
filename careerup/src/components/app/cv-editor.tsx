"use client";
import { ArrowDown, ArrowUp, Circle, CircleCheck, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useId, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/display";
import { FieldShell, inputClass } from "@/components/ui/form";
import { allowedTemplate, CV_TEMPLATE_IDS, PLANS, type CvTemplateId, type PlanId } from "@/config/plans";
import { cn } from "@/lib/cn";
import { saveCv } from "@/modules/cv/actions";
import { cvChecklist, emptyCertification, emptyEducation, emptyExperience, emptyLanguage, TEMPLATE_INFO, type CvData } from "@/modules/cv/schema";
import { PdfPreview } from "./pdf-preview";
import { useAutosave } from "./use-autosave";

type Draft = { title: string; template: CvTemplateId; data: CvData };

function Text({ label, value, onChange, hint, placeholder, area, type, max }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; area?: number; type?: string; max?: number;
}) {
  const id = useId();
  const common = { id, value, placeholder, className: inputClass, "aria-describedby": hint ? `${id}-note` : undefined };
  return (
    <FieldShell id={id} label={label} hint={hint}>
      {area ? (
        <textarea rows={area} maxLength={max ?? 3000} onChange={(e) => onChange(e.target.value)} {...common} />
      ) : (
        <input type={type ?? "text"} maxLength={max ?? 160} onChange={(e) => onChange(e.target.value)} {...common} />
      )}
    </FieldShell>
  );
}

function EditorSection({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex list-none items-center justify-between py-4 text-lg font-bold text-navy [&::-webkit-details-marker]:hidden">
        {title}
        <ArrowDown aria-hidden className="size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-5 pb-7">{children}</div>
    </details>
  );
}

/** Lista de blocos repetíveis (experiência, formação…): acrescentar, ordenar e retirar. */
function Repeater<T>({ items, onChange, empty, max, addLabel, itemLabel, children }: {
  items: T[]; onChange: (items: T[]) => void; empty: T; max: number; addLabel: string; itemLabel: (item: T, i: number) => string;
  children: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <>
      {items.map((item, i) => {
        const name = itemLabel(item, i);
        return (
          <fieldset key={i} className="rounded-control border border-line p-4">
            <legend className="sr-only">{name}</legend>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="min-w-0 truncate font-semibold text-navy">{name}</p>
              <div className="flex">
                <Button variant="ghost" size="sm" disabled={i === 0} aria-label={`Subir ${name}`} onClick={() => move(i, i - 1)}><ArrowUp aria-hidden className="size-4" /></Button>
                <Button variant="ghost" size="sm" disabled={i === items.length - 1} aria-label={`Descer ${name}`} onClick={() => move(i, i + 1)}><ArrowDown aria-hidden className="size-4" /></Button>
                <Button variant="ghost" size="sm" aria-label={`Retirar ${name}`} onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 aria-hidden className="size-4" /></Button>
              </div>
            </div>
            <div className="space-y-4">{children(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}</div>
          </fieldset>
        );
      })}
      {items.length < max ? <Button variant="outline" size="sm" onClick={() => onChange([...items, { ...empty }])}><Plus aria-hidden className="size-4" />{addLabel}</Button> : null}
    </>
  );
}

const Pair = ({ children }: { children: ReactNode }) => <div className="grid gap-4 sm:grid-cols-2">{children}</div>;

const STATUS = { saved: "Guardado", dirty: "Por guardar", saving: "A guardar…", error: "Não guardado" };

export function CvEditor({ id, plan, initial }: { id: string; plan: PlanId; initial: Draft }) {
  const [draft, setDraft] = useState(initial);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [skillsText, setSkillsText] = useState(initial.data.skills.join("\n"));
  const save = useCallback((value: Draft) => saveCv(id, value), [id]);
  const { status, error, version, flush } = useAutosave(draft, save);

  const { data } = draft;
  const set = <K extends keyof CvData>(key: K, value: CvData[K]) => setDraft((d) => ({ ...d, data: { ...d.data, [key]: value } }));
  const personal = (key: keyof CvData["personal"]) => ({
    value: data.personal[key],
    onChange: (v: string) => setDraft((d) => ({ ...d, data: { ...d.data, personal: { ...d.data.personal, [key]: v } } })),
  });
  const shown = allowedTemplate(plan, draft.template);
  const checklist = cvChecklist(data);
  const missing = checklist.filter((c) => !c.done).length;

  const download = async () => {
    // É uma descarga de ficheiro, não uma mudança de página.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (await flush()) window.location.assign(`/api/cv/${id}/pdf?descarregar`);
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64">
          <Link href="/cv" className="text-sm text-electric hover:underline">Currículos</Link>
          <h1 className="sr-only">Editar CV</h1>
          <input
            aria-label="Nome do CV"
            value={draft.title}
            maxLength={120}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            className="mt-1 w-full rounded-control border border-transparent py-1 text-2xl font-bold text-navy hover:border-line focus:border-line"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span role="status" className={cn("text-sm", status === "error" ? "text-bad" : "text-muted")}>{STATUS[status]}</span>
          <ButtonLink href={`/cv/${id}/analise`} variant="outline">Analisar</ButtonLink>
          <Button onClick={download}>Exportar PDF</Button>
        </div>
      </div>
      {error ? <div className="mb-5"><Alert tone="bad" action={<Button size="sm" variant="outline" onClick={() => void flush()}>Guardar agora</Button>}>{error}</Alert></div> : null}
      {shown !== draft.template ? (
        <div className="mb-5">
          <Alert tone="warn" action={<ButtonLink href="/subscricao" size="sm" variant="navy">Ver planos</ButtonLink>}>
            O modelo {TEMPLATE_INFO[draft.template].name} faz parte do Premium. O teu CV é apresentado no modelo Essencial.
          </Alert>
        </div>
      ) : null}

      <div className="mb-5 grid grid-cols-2 gap-1 rounded-control bg-surface p-1 xl:hidden">
        {(["edit", "preview"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("min-h-10 rounded-md font-semibold", view === v ? "bg-white text-navy shadow-sm" : "text-muted")}>
            {v === "edit" ? "Editar" : "Pré-visualizar"}
          </button>
        ))}
      </div>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
        <div className={cn("min-w-0", view === "preview" && "hidden xl:block")}>
          <fieldset className="border-b border-line pb-6">
            <legend className="mb-3 text-lg font-bold text-navy">Modelo</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {CV_TEMPLATE_IDS.map((t) => {
                const allowed = PLANS[plan].templates.includes(t);
                return (
                  <label key={t} className={cn("flex gap-3 rounded-control border p-3", shown === t ? "border-electric bg-electric-soft/50" : "border-line", allowed ? "cursor-pointer hover:border-electric" : "text-muted")}>
                    <input type="radio" name="template" className="mt-1 size-4 accent-electric" checked={shown === t} disabled={!allowed} onChange={() => setDraft((d) => ({ ...d, template: t }))} />
                    <span className="text-sm">
                      <span className="block font-semibold text-navy">{TEMPLATE_INFO[t].name}{allowed ? "" : " (Premium)"}</span>
                      {TEMPLATE_INFO[t].description}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <EditorSection title="Dados pessoais" open>
            <Pair><Text label="Nome completo" {...personal("fullName")} /><Text label="Título profissional" placeholder="Ex.: Técnica de contabilidade" {...personal("headline")} /></Pair>
            <Pair><Text label="Email" type="email" {...personal("email")} /><Text label="Telefone" type="tel" {...personal("phone")} /></Pair>
            <Text label="Localidade" placeholder="Ex.: Braga" {...personal("location")} />
            <Pair><Text label="LinkedIn" placeholder="linkedin.com/in/…" {...personal("linkedin")} /><Text label="Site ou portefólio" {...personal("website")} /></Pair>
          </EditorSection>
          <EditorSection title="Resumo profissional">
            <Text label="Resumo" area={5} value={data.summary} onChange={(v) => set("summary", v)} hint="Três ou quatro frases: o que fazes, há quanto tempo e o que procuras." />
          </EditorSection>
          <EditorSection title="Experiência profissional">
            <Repeater items={data.experience} onChange={(v) => set("experience", v)} empty={emptyExperience} max={20} addLabel="Acrescentar experiência" itemLabel={(e, i) => e.role || `Experiência ${i + 1}`}>
              {(e, up) => (
                <>
                  <Pair><Text label="Função" value={e.role} onChange={(role) => up({ role })} /><Text label="Empresa" value={e.company} onChange={(company) => up({ company })} /></Pair>
                  <Text label="Localidade" value={e.location} onChange={(location) => up({ location })} />
                  <Pair><Text label="Início" placeholder="Ex.: mar. 2021" value={e.start} onChange={(start) => up({ start })} /><Text label="Fim" placeholder="Ex.: atual" value={e.end} onChange={(end) => up({ end })} /></Pair>
                  <Text label="O que fizeste" area={5} value={e.description} onChange={(description) => up({ description })} hint="Uma ideia por linha. Cada linha passa a ser um ponto." />
                </>
              )}
            </Repeater>
          </EditorSection>
          <EditorSection title="Formação">
            <Repeater items={data.education} onChange={(v) => set("education", v)} empty={emptyEducation} max={20} addLabel="Acrescentar formação" itemLabel={(e, i) => e.degree || `Formação ${i + 1}`}>
              {(e, up) => (
                <>
                  <Pair><Text label="Curso ou grau" value={e.degree} onChange={(degree) => up({ degree })} /><Text label="Instituição" value={e.institution} onChange={(institution) => up({ institution })} /></Pair>
                  <Pair><Text label="Ano de início" value={e.start} onChange={(start) => up({ start })} /><Text label="Ano de fim" value={e.end} onChange={(end) => up({ end })} /></Pair>
                  <Text label="Notas" area={2} value={e.description} onChange={(description) => up({ description })} />
                </>
              )}
            </Repeater>
          </EditorSection>
          <EditorSection title="Competências">
            <Text
              label="Competências"
              area={7}
              value={skillsText}
              onChange={(v) => {
                setSkillsText(v);
                set("skills", v.split("\n").map((s) => s.trim().slice(0, 160)).filter(Boolean).slice(0, 40));
              }}
              hint="Uma por linha, até 40. Começa pelas que o anúncio pede."
            />
          </EditorSection>
          <EditorSection title="Idiomas">
            <Repeater items={data.languages} onChange={(v) => set("languages", v)} empty={emptyLanguage} max={15} addLabel="Acrescentar idioma" itemLabel={(l, i) => l.name || `Idioma ${i + 1}`}>
              {(l, up) => <Pair><Text label="Idioma" value={l.name} onChange={(name) => up({ name })} /><Text label="Nível" placeholder="Ex.: B2 ou nativo" value={l.level} onChange={(level) => up({ level })} /></Pair>}
            </Repeater>
          </EditorSection>
          <EditorSection title="Certificações">
            <Repeater items={data.certifications} onChange={(v) => set("certifications", v)} empty={emptyCertification} max={20} addLabel="Acrescentar certificação" itemLabel={(c, i) => c.name || `Certificação ${i + 1}`}>
              {(c, up) => (
                <>
                  <Text label="Nome" value={c.name} onChange={(name) => up({ name })} />
                  <Pair><Text label="Entidade" value={c.issuer} onChange={(issuer) => up({ issuer })} /><Text label="Ano" value={c.year} onChange={(year) => up({ year })} /></Pair>
                </>
              )}
            </Repeater>
          </EditorSection>
        </div>

        <div className={cn("min-w-0", view === "edit" && "hidden xl:block")}>
          <div className="space-y-5 xl:sticky xl:top-6">
            <PdfPreview url={`/api/cv/${id}/pdf`} version={version} />
            <details className="rounded-control border border-line px-4 py-3">
              <summary className="font-semibold text-navy">{missing ? `Faltam ${missing} de ${checklist.length} pontos` : "CV completo"}</summary>
              <ul className="mt-3 space-y-2 text-sm">
                {checklist.map((c) => (
                  <li key={c.label} className="flex items-center gap-2">
                    {c.done ? <CircleCheck aria-hidden className="size-4 text-electric" /> : <Circle aria-hidden className="size-4 text-muted" />}
                    {c.label}<span className="sr-only">{c.done ? "(feito)" : "(em falta)"}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </>
  );
}
