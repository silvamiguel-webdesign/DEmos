import { Document, Page, Text, View } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import type { CvTemplateId } from "@/config/plans";
import type { CvData } from "../schema";
import {
  Certifications, Contact, contactItems, Education, Experience, FONT, INK, Languages, MUTED, NAVY, Skills, Summary, type Theme,
} from "./parts";

const page = (theme: Theme) => ({ fontFamily: FONT, fontSize: theme.size, lineHeight: 1.4, color: INK }) as const;
const nameOf = (cv: CvData) => cv.personal.fullName.trim() || "O teu nome";

function ContactRow({ cv, color }: { cv: CvData; color: string }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 1, marginTop: 6 }}>
      {contactItems(cv).map((item, i) => <Contact key={i} item={item} color={color} />)}
    </View>
  );
}

function Body({ cv, theme }: { cv: CvData; theme: Theme }) {
  return (
    <>
      <Summary cv={cv} theme={theme} />
      <Experience cv={cv} theme={theme} />
      <Education cv={cv} theme={theme} />
      <Skills cv={cv} theme={theme} />
      <Languages cv={cv} theme={theme} />
      <Certifications cv={cv} theme={theme} />
    </>
  );
}

function Essencial({ cv }: { cv: CvData }) {
  const theme: Theme = { size: 10, gap: 10, heading: "rule" };
  return (
    <Page size="A4" style={{ ...page(theme), padding: 48 }}>
      <Text style={{ fontSize: 24, fontWeight: 700, color: NAVY, lineHeight: 1.15 }}>{nameOf(cv)}</Text>
      {cv.personal.headline.trim() ? <Text style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{cv.personal.headline}</Text> : null}
      <ContactRow cv={cv} color={INK} />
      <Body cv={cv} theme={theme} />
    </Page>
  );
}

function Executivo({ cv }: { cv: CvData }) {
  const theme: Theme = { size: 10, gap: 10, heading: "navy" };
  return (
    <Page size="A4" style={{ ...page(theme), paddingVertical: 44 }}>
      <View style={{ backgroundColor: NAVY, marginTop: -44, paddingHorizontal: 48, paddingTop: 40, paddingBottom: 28 }}>
        <Text style={{ fontSize: 28, fontWeight: 700, color: "#ffffff", lineHeight: 1.15 }}>{nameOf(cv)}</Text>
        {cv.personal.headline.trim() ? <Text style={{ fontSize: 13, color: "#c9d6f2", marginTop: 3 }}>{cv.personal.headline}</Text> : null}
        <ContactRow cv={cv} color="#ffffff" />
      </View>
      <View style={{ paddingHorizontal: 48 }}>
        <Body cv={cv} theme={theme} />
      </View>
    </Page>
  );
}

function Lateral({ cv }: { cv: CvData }) {
  const theme: Theme = { size: 9.5, gap: 10, heading: "plain" };
  const contacts = contactItems(cv);
  return (
    <Page size="A4" style={{ ...page(theme), paddingVertical: 44 }}>
      <View fixed style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 190, backgroundColor: "#eef2fa" }} />
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: 190, paddingHorizontal: 24 }}>
          {contacts.length ? (
            <View>
              <Text style={{ fontSize: theme.size + 2, fontWeight: 700, color: NAVY, marginBottom: 6 }}>Contactos</Text>
              {contacts.map((item, i) => <View key={i} style={{ marginBottom: 2 }}><Contact item={item} color={INK} /></View>)}
            </View>
          ) : null}
          <Skills cv={cv} theme={theme} stacked />
          <Languages cv={cv} theme={theme} stacked />
          <Certifications cv={cv} theme={theme} />
        </View>
        <View style={{ flex: 1, paddingLeft: 28, paddingRight: 40 }}>
          <Text style={{ fontSize: 26, fontWeight: 700, color: NAVY, lineHeight: 1.1 }}>{nameOf(cv)}</Text>
          {cv.personal.headline.trim() ? <Text style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>{cv.personal.headline}</Text> : null}
          <Summary cv={cv} theme={theme} />
          <Experience cv={cv} theme={theme} />
          <Education cv={cv} theme={theme} />
        </View>
      </View>
    </Page>
  );
}

function Compacto({ cv }: { cv: CvData }) {
  const theme: Theme = { size: 8.75, gap: 6.5, heading: "rule" };
  return (
    <Page size="A4" style={{ ...page(theme), lineHeight: 1.32, paddingVertical: 32, paddingHorizontal: 38 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 19, fontWeight: 700, color: NAVY, lineHeight: 1.15 }}>{nameOf(cv)}</Text>
          {cv.personal.headline.trim() ? <Text style={{ fontSize: 10.5, color: MUTED }}>{cv.personal.headline}</Text> : null}
        </View>
        <View style={{ alignItems: "flex-end", maxWidth: 230 }}>
          {contactItems(cv).map((item, i) => <Contact key={i} item={item} color={INK} />)}
        </View>
      </View>
      <Body cv={cv} theme={theme} />
    </Page>
  );
}

const TEMPLATES: Record<CvTemplateId, (props: { cv: CvData }) => ReactElement> = {
  essencial: Essencial,
  executivo: Executivo,
  lateral: Lateral,
  compacto: Compacto,
};

export function CvDocument({ cv, template }: { cv: CvData; template: CvTemplateId }) {
  const Template = TEMPLATES[template];
  return (
    <Document title={`CV ${nameOf(cv)}`} author={cv.personal.fullName} creator="CareerUp" producer="CareerUp" language="pt-PT">
      <Template cv={cv} />
    </Document>
  );
}
