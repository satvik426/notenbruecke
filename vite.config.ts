import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

declare const process: { env: Record<string, string | undefined> };

/**
 * The same policy is sent as a header by Cloudflare (public/_headers); the meta tag keeps it if the site is served elsewhere.
 * Build only: the dev server needs inline styles and a websocket for hot reload.
 * The app runs entirely in the browser, so it only ever needs its own files and Google Fonts.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests",
  // No script may turn text into HTML or code, so an injection has nothing to work with.
  "require-trusted-types-for 'script'",
  "trusted-types 'none'",
].join("; ");

function securityMeta(): Plugin {
  return {
    name: "security-meta",
    apply: "build",
    transformIndexHtml: (html) =>
      html.replace(
        "<head>",
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
      ),
  };
}

// Served from the domain root on Cloudflare; set BASE_PATH to serve from a sub-path.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), securityMeta()],
  // The student site, the page agencies embed, and the page that explains it to them.
  build: { rolldownOptions: { input: ["index.html", "embed.html", "agencies.html"] } },
});
