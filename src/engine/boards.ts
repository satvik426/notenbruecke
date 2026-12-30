export type BoardId = "nios" | "cbse" | "cisce" | "state";

export interface Board {
  id: BoardId;
  name: string;
  /** What students call it, for the form. */
  short: string;
  /** Default minimum pass percentage. anabin: "Commonly it is 33%, more seldom 40%. If no information ... 33% can be assumed." */
  nmin: number;
  note: string;
}

export const BOARDS: Board[] = [
  {
    id: "nios",
    name: "NIOS (Senior Secondary)",
    short: "NIOS",
    nmin: 33,
    note:
      "Use your final consolidated marksheet, including any subjects carried over through Transfer of Credit (TOC). APS only evaluates completed qualifications, so wait until every subject is passed.",
  },
  {
    id: "cbse",
    name: "CBSE (AISSCE)",
    short: "CBSE",
    nmin: 33,
    note: "Enter every subject on the marksheet, including the additional subject. APS's 70% rule counts overall marks, not best of five.",
  },
  {
    id: "cisce",
    name: "CISCE (ISC)",
    short: "ISC",
    nmin: 35,
    note: "Check the pass mark printed on your marksheet and change it below if it differs.",
  },
  {
    id: "state",
    name: "State board (HSC / PUC / Intermediate)",
    short: "State board",
    nmin: 33,
    note: "Pass marks vary by state (many use 35). Set the pass mark printed on your marksheet; anabin assumes 33 when none is shown.",
  },
];

export const boardById = (id: BoardId) => BOARDS.find((b) => b.id === id)!;
