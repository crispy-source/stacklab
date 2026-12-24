import type { Exercise } from "../exercise"

const bac = {
  institution: "Ministerul Educației și Cercetării",
  short: "BAC",
  exam: "Bacalaureat · Informatică C/C++",
  year: 2025,
  session: "iunie · varianta 1",
  url: "http://subiecte2025.edu.ro/2025/bacalaureat/Subiecte_si_bareme/E_d_2025_ses_iunie.zip",
  archive: true,
}
export const documents = {
  mi: { ...bac, exam: bac.exam + " · matematică-informatică", short: "BAC MI" },
  sn: { ...bac, exam: bac.exam + " · științe ale naturii", short: "BAC SN" },
  ubb: {
    institution: "Universitatea Babeș-Bolyai din Cluj-Napoca",
    short: "UBB",
    exam: "Concurs Mate-Info · Informatică",
    year: 2025,
    session: "12 aprilie",
    url: "https://www.cs.ubbcluj.ro/files/admitere/2025-concurs/621204687b2770cef4316644d4bc05f3/subiect%20Informatica%20concurs%20MateInfo%20UBB%202025%20RO.pdf",
  },
  ub: {
    institution: "Universitatea din București",
    short: "UniBuc",
    exam: "Admitere FMI · Informatică",
    year: 2026,
    session: "iulie · varianta 1",
    url: "https://drive.google.com/file/d/1DCMJAMi4Z_DnPmrkzUXxZYYlfkvlWmpz/view",
    key: "https://drive.google.com/file/d/1O6ZhTixhargNocf51ju4drjBWKY8fS5p/view",
  },
  uaic: {
    institution: "Universitatea Alexandru Ioan Cuza din Iași",
    short: "UAIC",
    exam: "Admitere · Informatică",
    year: 2024,
    session: "iulie",
    url: "https://profs.info.uaic.ro/alex.moruz/admitere/subiect-info-2024.pdf",
    key: "https://profs.info.uaic.ro/alex.moruz/admitere/barem-info-2024.pdf",
  },
  uvt: {
    institution: "Universitatea de Vest din Timișoara",
    short: "UVT",
    exam: "Admitere FMI · Informatică",
    year: 2023,
    session: "septembrie",
    url: "https://admitere.uvt.ro/wp-content/uploads/listing-uploads/modele-subiecte-prob-admitere-su/2024/07/Subiect_Barem-Informatica_Admitere_FMI_UVT__Septembrie_2023-3.pdf",
  },
}
export type Source =
  | { kind: "original" }
  | ((typeof documents)[keyof typeof documents] & {
      number: string
    } & ({ kind: "adapted" } | { kind: "authentic"; permission: string }))

export function adapt(document: keyof typeof documents, number: string, item: Exercise): Exercise {
  return { ...item, source: { kind: "adapted", ...documents[document], number } }
}
