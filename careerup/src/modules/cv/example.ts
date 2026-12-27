import type { CvData } from "./schema";

/** Pessoa e empresas inventadas. Usado só para ilustrar os modelos, sempre identificado como exemplo. */
export const EXAMPLE_CV: CvData = {
  personal: {
    fullName: "Nome de Exemplo",
    headline: "Gestora de Operações",
    email: "nome@exemplo.pt",
    phone: "+351 900 000 000",
    location: "Porto",
    linkedin: "linkedin.com/in/nome-de-exemplo",
    website: "",
  },
  summary:
    "Gestora de operações com experiência em logística e apoio ao cliente. Habituada a coordenar equipas, simplificar processos e trabalhar com indicadores. Procuro uma função em que possa melhorar a operação de uma empresa em crescimento.",
  experience: [
    {
      role: "Coordenadora de Operações",
      company: "Empresa Exemplo A",
      location: "Porto",
      start: "2021",
      end: "atual",
      description:
        "Coordenação de uma equipa de 8 pessoas em dois turnos\nReorganização do processo de expedição, com menos erros e entregas mais rápidas\nRelatório semanal de indicadores para a direção",
    },
    {
      role: "Assistente de Logística",
      company: "Empresa Exemplo B",
      location: "Maia",
      start: "2018",
      end: "2021",
      description: "Planeamento de rotas e contacto diário com transportadoras\nControlo de stock e inventário\nFormação de novos colegas",
    },
  ],
  education: [
    { degree: "Licenciatura em Gestão", institution: "Universidade de Exemplo", start: "2015", end: "2018", description: "" },
  ],
  skills: ["Gestão de equipas", "Excel avançado", "Planeamento", "Gestão de stock", "Análise de indicadores", "Negociação"],
  languages: [{ name: "Português", level: "nativo" }, { name: "Inglês", level: "C1" }, { name: "Espanhol", level: "B1" }],
  certifications: [{ name: "Lean Six Sigma Yellow Belt", issuer: "Entidade Exemplo", year: "2022" }],
};
