import { z } from "zod";
import { CV_TEMPLATE_IDS, type CvTemplateId } from "@/config/plans";

const short = z.string().max(160, "Texto demasiado longo (máx. 160 caracteres).");
const long = z.string().max(3000, "Texto demasiado longo (máx. 3000 caracteres).");

export const cvDataSchema = z.object({
  personal: z.object({
    fullName: short,
    headline: short,
    email: short,
    phone: short,
    location: short,
    linkedin: short,
    website: short,
  }),
  summary: long,
  experience: z
    .array(z.object({ role: short, company: short, location: short, start: short, end: short, description: long }))
    .max(20),
  education: z.array(z.object({ degree: short, institution: short, start: short, end: short, description: long })).max(20),
  skills: z.array(short).max(40),
  languages: z.array(z.object({ name: short, level: short })).max(15),
  certifications: z.array(z.object({ name: short, issuer: short, year: short })).max(20),
});
export type CvData = z.infer<typeof cvDataSchema>;

export const cvUpdateSchema = z.object({
  title: z.string().trim().min(1, "Dá um nome ao CV.").max(120),
  template: z.enum(CV_TEMPLATE_IDS),
  data: cvDataSchema,
});

export const emptyExperience = { role: "", company: "", location: "", start: "", end: "", description: "" };
export const emptyEducation = { degree: "", institution: "", start: "", end: "", description: "" };
export const emptyLanguage = { name: "", level: "" };
export const emptyCertification = { name: "", issuer: "", year: "" };

export function emptyCv(personal: Partial<CvData["personal"]> = {}): CvData {
  return {
    personal: { fullName: "", headline: "", email: "", phone: "", location: "", linkedin: "", website: "", ...personal },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    languages: [],
    certifications: [],
  };
}

export const TEMPLATE_INFO: Record<CvTemplateId, { name: string; description: string }> = {
  essencial: { name: "Essencial", description: "Uma coluna, leitura direta. Fácil de ler por sistemas de triagem." },
  executivo: { name: "Executivo", description: "Cabeçalho escuro e hierarquia forte." },
  lateral: { name: "Lateral", description: "Contactos e competências numa coluna lateral." },
  compacto: { name: "Compacto", description: "Mais informação por página, para percursos longos." },
};

/** O que falta preencher, por ordem de importância. */
export function cvChecklist(cv: CvData) {
  const p = cv.personal;
  return [
    { label: "Nome e título profissional", done: Boolean(p.fullName.trim() && p.headline.trim()) },
    { label: "Email e telefone", done: Boolean(p.email.trim() && p.phone.trim()) },
    { label: "Resumo profissional", done: cv.summary.trim().length >= 80 },
    { label: "Experiência com descrição", done: cv.experience.some((e) => e.role.trim() && e.description.trim()) },
    { label: "Formação", done: cv.education.some((e) => e.degree.trim()) },
    { label: "Pelo menos 5 competências", done: cv.skills.filter((s) => s.trim()).length >= 5 },
    { label: "Idiomas", done: cv.languages.some((l) => l.name.trim()) },
  ];
}
export function cvCompleteness(cv: CvData) {
  const list = cvChecklist(cv);
  return Math.round((list.filter((i) => i.done).length / list.length) * 100);
}
