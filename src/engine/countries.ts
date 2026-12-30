export type CountryId = "de" | "ie" | "fr" | "nl" | "it" | "at" | "pl" | "hu" | "se" | "fi" | "lt";

export interface Country {
  id: CountryId;
  name: string;
  /** How the masthead finishes "a Bachelor's in ...". */
  phrase: string;
}

export const COUNTRIES: Country[] = [
  { id: "de", name: "Germany", phrase: "Germany" },
  { id: "ie", name: "Ireland", phrase: "Ireland" },
  { id: "fr", name: "France", phrase: "France" },
  { id: "nl", name: "Netherlands", phrase: "the Netherlands" },
  { id: "it", name: "Italy", phrase: "Italy" },
  { id: "at", name: "Austria", phrase: "Austria" },
  { id: "pl", name: "Poland", phrase: "Poland" },
  { id: "hu", name: "Hungary", phrase: "Hungary" },
  { id: "se", name: "Sweden", phrase: "Sweden" },
  { id: "fi", name: "Finland", phrase: "Finland" },
  { id: "lt", name: "Lithuania", phrase: "Lithuania" },
];

export const countryById = (id: CountryId) => COUNTRIES.find((c) => c.id === id)!;
