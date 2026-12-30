import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { partnerById, withPreview } from "../partners";
import { brandTokens } from "../partners/theme";
import { EmbedApp } from "./EmbedApp";
import "../styles.css";
import "./embed.css";

// The address is /embed/<id>. Vite's dev server has no Worker, so /embed.html shows the demo there.
const id = /^\/embed\/([^/]+)/.exec(window.location.pathname)?.[1] ?? "demo";
const params = new URLSearchParams(window.location.search);
const found = partnerById(id);

if (found) {
  const partner = withPreview(found, params);
  for (const [token, value] of Object.entries(brandTokens(partner.accent))) document.documentElement.style.setProperty(token, value);
  document.title = `Class XII eligibility check | ${partner.name}`;
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <EmbedApp partner={partner} page={params.get("page") ?? ""} />
    </StrictMode>,
  );
}
