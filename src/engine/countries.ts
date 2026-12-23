export type CountryId = "de" | "lt" | "it";

export interface Country {
  id: CountryId;
  name: string;
  /** How the masthead finishes "a Bachelor's in ...". */
  phrase: string;
}

export const COUNTRIES: Country[] = [
  { id: "de", name: "Germany", phrase: "Germany" },
  { id: "lt", name: "Lithuania", phrase: "Lithuania" },
  { id: "it", name: "Italy", phrase: "Italy" },
];

export const countryById = (id: CountryId) => COUNTRIES.find((c) => c.id === id)!;
