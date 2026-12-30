import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AgenciesPage } from "./AgenciesPage";
import "../styles.css";
import "./agencies.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AgenciesPage />
  </StrictMode>,
);
