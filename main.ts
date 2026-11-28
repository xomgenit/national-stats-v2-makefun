import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Hand-in program: copy the static site and its screenshots to the output
// directory, then write the dossier the judge reads.
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(out, { recursive: true });
cpSync("app", out + "/app", { recursive: true });
cpSync("screenshots", out + "/screenshots", { recursive: true });
writeFileSync(
  out + "/dossier.json",
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000
  })
);
console.log("handed in: app/, screenshots/, dossier.json -> " + out);
