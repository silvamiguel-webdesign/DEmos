import path from "node:path";
import { Font, Link, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { CvData } from "../schema";

const dir = path.join(process.cwd(), "src/modules/cv/pdf/fonts");
Font.register({
  family: "Hanken",
  fonts: [400, 600, 700].map((w) => ({ src: path.join(dir, `hanken-grotesk-${w}.ttf`), fontWeight: w })),
});
Font.registerHyphenationCallback((word) => [word]);

export const FONT = "Hanken";
export const NAVY = "#0b1b3b";
export const INK = "#1d2636";
export const MUTED = "#56617a";
export const LINE = "#cfd6e4";

/** O que muda entre modelos. As secções são sempre as mesmas. */
export type Theme = { size: number; gap: number; heading: "rule" | "plain" | "navy" };

const has = (...v: string[]) => v.some((x) => x.trim());
const join = (sep: string, ...v: string[]) => v.map((x) => x.trim()).filter(Boolean).join(sep);
const period = (start: string, end: string) => join(" – ", start, end);

export function Section({ title, theme, children }: { title: string; theme: Theme; children: ReactNode }) {
  const s = StyleSheet.create({
    wrap: { marginTop: theme.gap * 1.6 },
    title: {
      fontSize: theme.size + 2,
      fontWeight: 700,
      color: NAVY,
      marginBottom: theme.gap * 0.6,
      ...(theme.heading === "rule" ? { borderBottomWidth: 0.75, borderBottomColor: LINE, paddingBottom: 3 } : {}),
      ...(theme.heading === "navy" ? { borderBottomWidth: 1.5, borderBottomColor: NAVY, paddingBottom: 3 } : {}),
    },
  });
  return (
    <View style={s.wrap}>
      <Text style={s.title} minPresenceAhead={40}>{title}</Text>
      {children}
    </View>
  );
}

/** Cada linha do texto passa a ser um ponto; uma única linha fica como parágrafo. */
function Description({ text, theme }: { text: string; theme: Theme }) {
  const lines = text.split("\n").map((l) => l.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  if (!lines.length) return null;
  if (lines.length === 1) return <Text style={{ marginTop: 2 }}>{lines[0]}</Text>;
  return (
    <View style={{ marginTop: 2 }}>
      {lines.map((line, i) => (
        <View key={i} style={{ flexDirection: "row", marginTop: theme.gap * 0.15 }} wrap={false}>
          <Text style={{ width: 10, color: MUTED }}>•</Text>
          <Text style={{ flex: 1 }}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

function Entry(props: { title: string; subtitle: string; when: string; text: string; theme: Theme }) {
  const { title, subtitle, when, text, theme } = props;
  return (
    <View style={{ marginBottom: theme.gap * 0.8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }} minPresenceAhead={24}>
        <Text style={{ fontWeight: 600, flex: 1, paddingRight: 12, color: INK }}>{title || subtitle}</Text>
        {when ? <Text style={{ color: MUTED }}>{when}</Text> : null}
      </View>
      {title && subtitle ? <Text style={{ color: MUTED }}>{subtitle}</Text> : null}
      <Description text={text} theme={theme} />
    </View>
  );
}

export function Summary({ cv, theme }: { cv: CvData; theme: Theme }) {
  if (!cv.summary.trim()) return null;
  return (
    <Section title="Perfil" theme={theme}>
      {cv.summary.split("\n").filter((l) => l.trim()).map((l, i) => <Text key={i}>{l.trim()}</Text>)}
    </Section>
  );
}

export function Experience({ cv, theme }: { cv: CvData; theme: Theme }) {
  const items = cv.experience.filter((e) => has(e.role, e.company, e.description));
  if (!items.length) return null;
  return (
    <Section title="Experiência profissional" theme={theme}>
      {items.map((e, i) => (
        <Entry key={i} title={e.role.trim()} subtitle={join(", ", e.company, e.location)} when={period(e.start, e.end)} text={e.description} theme={theme} />
      ))}
    </Section>
  );
}

export function Education({ cv, theme }: { cv: CvData; theme: Theme }) {
  const items = cv.education.filter((e) => has(e.degree, e.institution));
  if (!items.length) return null;
  return (
    <Section title="Formação" theme={theme}>
      {items.map((e, i) => (
        <Entry key={i} title={e.degree.trim()} subtitle={e.institution.trim()} when={period(e.start, e.end)} text={e.description} theme={theme} />
      ))}
    </Section>
  );
}

export function Skills({ cv, theme, stacked }: { cv: CvData; theme: Theme; stacked?: boolean }) {
  const items = cv.skills.map((s) => s.trim()).filter(Boolean);
  if (!items.length) return null;
  return (
    <Section title="Competências" theme={theme}>
      {stacked ? items.map((s, i) => <Text key={i} style={{ marginBottom: 2 }}>{s}</Text>) : <Text>{items.join(", ")}</Text>}
    </Section>
  );
}

export function Languages({ cv, theme, stacked }: { cv: CvData; theme: Theme; stacked?: boolean }) {
  const items = cv.languages.filter((l) => l.name.trim()).map((l) => (l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim()));
  if (!items.length) return null;
  return (
    <Section title="Idiomas" theme={theme}>
      {stacked ? items.map((s, i) => <Text key={i} style={{ marginBottom: 2 }}>{s}</Text>) : <Text>{items.join(", ")}</Text>}
    </Section>
  );
}

export function Certifications({ cv, theme }: { cv: CvData; theme: Theme }) {
  const items = cv.certifications.filter((c) => c.name.trim());
  if (!items.length) return null;
  return (
    <Section title="Certificações" theme={theme}>
      {items.map((c, i) => <Text key={i} style={{ marginBottom: 2 }}>{join(", ", c.name, c.issuer, c.year)}</Text>)}
    </Section>
  );
}

const webUrl = (v: string) => (/^https?:\/\//i.test(v) ? v : `https://${v}`);
const label = (v: string) => v.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

export function contactItems(cv: CvData): { text: string; href?: string }[] {
  const p = cv.personal;
  return [
    { text: p.email.trim(), href: `mailto:${p.email.trim()}` },
    { text: p.phone.trim() },
    { text: p.location.trim() },
    { text: label(p.linkedin.trim()), href: webUrl(p.linkedin.trim()) },
    { text: label(p.website.trim()), href: webUrl(p.website.trim()) },
  ].filter((c) => c.text);
}

export function Contact({ item, color }: { item: { text: string; href?: string }; color: string }) {
  return item.href ? (
    <Link src={item.href} style={{ color, textDecoration: "none" }}>{item.text}</Link>
  ) : (
    <Text style={{ color }}>{item.text}</Text>
  );
}
