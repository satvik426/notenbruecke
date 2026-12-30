import { COUNTRIES, CountryId } from "../engine/countries";

/**
 * One entry per agency that embeds the tool. Everything here is public, because it is sent to the
 * visitor's browser. Where an agency's leads go is a Worker secret, see docs/agencies/setup.md.
 */
export interface Partner {
  /** Used in the embed address and in the name of the lead secret: lowercase letters, digits and dashes. */
  id: string;
  name: string;
  /** Path of a logo in public/partners/. The name is shown as text when there is none. */
  logo?: string;
  /** Brand colour as #rrggbb. Shades that would be hard to read are adjusted automatically. */
  accent: string;
  countries: CountryId[];
  /** Sites allowed to show the embed, without https://. Subdomains such as www are included. */
  domains: string[];
  privacyUrl: string;
  /** Shown when a lead cannot be delivered, so the student still reaches the agency. */
  contactEmail: string;
  /** Hold back next steps, universities and documents until the student has sent their details. */
  gate: boolean;
  /** Set to false to switch the embed off everywhere at once. */
  active: boolean;
  /** The public preview: takes a name and colour from the address, and never sends anything. */
  demo?: boolean;
}

export const PARTNERS: Partner[] = [
  {
    id: "demo",
    name: "Your Agency",
    accent: "#1f5fa8",
    countries: COUNTRIES.map((c) => c.id),
    domains: [],
    privacyUrl: "",
    contactEmail: "",
    gate: false,
    active: true,
    demo: true,
  },
];

export const PARTNER_ID = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

export const partnerById = (id: string): Partner | undefined => PARTNERS.find((p) => p.id === id);

/** Name of the Worker secret that holds an agency's lead address: "north-way" becomes LEADS_NORTH_WAY. */
export const leadSecretName = (id: string) => `LEADS_${id.toUpperCase().replace(/-/g, "_")}`;

const HEX = /^#?([0-9a-f]{6})$/i;

/** Applies ?name= and ?color= to the demo only, so nobody can restyle a real agency's embed. */
export function withPreview(partner: Partner, params: URLSearchParams): Partner {
  if (!partner.demo) return partner;
  const name = (params.get("name") ?? "").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40);
  const color = HEX.exec(params.get("color") ?? "");
  return {
    ...partner,
    name: name || partner.name,
    accent: color ? `#${color[1].toLowerCase()}` : partner.accent,
    gate: params.get("gate") === "1",
  };
}
