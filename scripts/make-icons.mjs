// The old drawn placeholder house is retired. Icons and logo files now come only from the original
// HomeBase artwork in brand/homebase-logo-source.png, via scripts/make-icons.py (crop/pad/resize only).
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
execFileSync("python3", [path.join(here, "make-icons.py")], { stdio: "inherit" });
