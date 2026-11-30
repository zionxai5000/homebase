"""Rewire a throwaway copy of the app so it runs fully in the browser (GitHub Pages).

Usage: python3 scripts/static/prepare.py <stage-dir>

The same pages, queries, seed and actions run in the browser against SQLite (sql.js) kept in
IndexedDB. Every rewrite asserts what it expects, so an upstream change fails the build loudly
instead of publishing something half-wired.
"""
import pathlib, re, shutil, sys

S = pathlib.Path(sys.argv[1])
RT = S / "lib" / "static-runtime"


def read(p):
    return (S / p).read_text()


def write(p, text):
    path = S / p
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def must(cond, msg):
    if not cond:
        sys.exit(f"prepare.py: {msg}")


# 1. Runtime files.
RT.mkdir(parents=True, exist_ok=True)
for f in (S / "static-runtime").iterdir():
    shutil.copy(f, RT / f.name)

# 2. Schema and seed version, lifted from the real lib/db.ts.
db_src = read("lib/db.ts")
m = re.search(r"const SCHEMA = `(.*?)`;", db_src, re.S)
v = re.search(r'export const SEED_VERSION = "([^"]+)"', db_src)
must(m and v, "could not find SCHEMA / SEED_VERSION in lib/db.ts")
write(
    "lib/static-runtime/schema.ts",
    "// Generated from lib/db.ts by scripts/static/prepare.py.\n"
    f'export const SEED_VERSION = "{v.group(1)}";\n'
    f"export const SCHEMA = `{m.group(1)}`;\n"
    "export const EXTRA_SCHEMA = `CREATE TABLE IF NOT EXISTS uploads (file_name TEXT PRIMARY KEY, data_url TEXT NOT NULL);`;\n",
)

# 3. Browser db / auth / slots in place of the server ones.
shutil.copy(RT / "db.ts", S / "lib" / "db.ts")
shutil.copy(RT / "auth.ts", S / "lib" / "auth.ts")
shutil.copy(RT / "slots.tsx", S / "components" / "static-slots.tsx")

# 4. Server actions -> browser functions running the same code.
a = read("app/actions.ts")
for old, new in [
    ('"use server";\n', ""),
    ('import fs from "node:fs";\n', ""),
    ('import path from "node:path";\n', ""),
    ('import { revalidatePath } from "next/cache";\n',
     'import { redirect, revalidatePath, saveUpload } from "@/lib/static-runtime/bridge";\n'),
    ('import { redirect } from "next/navigation";\n', ""),
    ('import { one, run } from "@/lib/db";\n', 'import { dbReady, one, run } from "@/lib/db";\n'),
    ('''    const dir = path.join(process.cwd(), "data", "uploads");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, fileName), Buffer.from(await file.arrayBuffer()));''',
     "    await saveUpload(fileName, file);"),
]:
    must(old in a, f"app/actions.ts no longer contains {old[:50]!r}")
    a = a.replace(old, new)
a = re.sub(r"(?m)^(\s*)(if \([^\n]*\) )?redirect\(", lambda x: f"{x.group(1)}{x.group(2) or ''}return redirect(", a)
out, pos, count = [], 0, 0
for fm in re.finditer(r"export async function \w+\(", a):
    end = a.index(") {\n", fm.end()) + len(") {\n")
    out.append(a[pos:end] + "  await dbReady();\n")
    pos = end
    count += 1
out.append(a[pos:])
a = "".join(out)
must(count >= 10, f"expected the exported actions, found {count}")
must("node:" not in a and "process.cwd" not in a, "actions still touch the server")
write("app/actions.ts", a)

# 5. Pages under app/(app) run in the browser through StaticRoute.
child_ids = sorted(set(re.findall(r'"(child_[a-z0-9]+)"', read("lib/seed.ts"))))
must(child_ids, "no sample child ids in lib/seed.ts")
ids_ts = "[" + ", ".join(f'"{c}"' for c in child_ids) + "]"
dynamic_params = {
    "child/[id]": f"return {ids_ts}.map((id) => ({{ id }}));",
    "lesson/[id]": "return LESSONS.map((lesson) => ({ id: lesson.id }));",
    "pods/[id]": "return PODS.map((pod) => ({ id: pod.id }));",
}
app_dir = S / "app" / "(app)"
registry = []
for page in sorted(app_dir.rglob("page.tsx")):
    key = page.parent.relative_to(app_dir).as_posix()
    mod = "p_" + re.sub(r"[^a-zA-Z0-9]+", "_", key).strip("_")
    target = RT / "pages" / f"{mod}.tsx"
    target.parent.mkdir(exist_ok=True)
    src = page.read_text()
    must('from "./' not in src and 'from "../' not in src, f"{key} uses relative imports")
    target.write_text(src)
    registry.append((key, mod))
    if key in dynamic_params:
        imports = 'import { StaticRoute } from "@/lib/static-runtime/route";\n'
        if key == "lesson/[id]":
            imports = 'import { LESSONS } from "@/lib/catalog";\n' + imports
        if key == "pods/[id]":
            imports = 'import { PODS } from "@/lib/catalog";\n' + imports
        stub = (
            imports + "\nexport const dynamicParams = false;\n\n"
            f"export function generateStaticParams() {{\n  {dynamic_params[key]}\n}}\n\n"
            "export default async function Page({ params }: { params: Promise<{ id: string }> }) {\n"
            f'  return <StaticRoute name="{key}" params={{await params}} />;\n}}\n'
        )
    else:
        must("[" not in key, f"unexpected dynamic route {key}")
        stub = (
            'import { StaticRoute } from "@/lib/static-runtime/route";\n\n'
            "export default function Page() {\n"
            f'  return <StaticRoute name="{key}" params={{{{}}}} />;\n}}\n'
        )
    page.write_text(stub)

layout = app_dir / "layout.tsx"
(RT / "pages" / "layout.tsx").write_text(layout.read_text())
layout.write_text(
    'import { StaticLayout } from "@/lib/static-runtime/route";\n\n'
    "export default function AppLayout({ children }: { children: React.ReactNode }) {\n"
    "  return <StaticLayout>{children}</StaticLayout>;\n}\n"
)

lines = ['"use client";', "// Generated by scripts/static/prepare.py.", "/* eslint-disable @typescript-eslint/no-explicit-any */"]
lines.append('import Layout from "@/lib/static-runtime/pages/layout";')
for key, mod in registry:
    lines.append(f'import * as {mod} from "@/lib/static-runtime/pages/{mod}";')
lines.append("")
lines.append("export const LAYOUT = Layout as unknown as (props: { children: React.ReactNode }) => Promise<React.ReactNode>;")
lines.append("export const PAGES: Record<string, { default: (props: any) => Promise<React.ReactNode> | React.ReactNode; generateMetadata?: (props: any) => Promise<{ title?: any }> | { title?: any }; metadata?: { title?: any } }> = {")
for key, mod in registry:
    lines.append(f'  "{key}": {mod} as any,')
lines.append("};")
write("lib/static-runtime/registry.tsx", "\n".join(lines) + "\n")

# 6. 404.html renders pages for children added on this device.
shutil.copy(S / "app" / "not-found.tsx", RT / "not-found-original.tsx")
write("app/not-found.tsx", 'export { default } from "@/lib/static-runtime/not-found";\n')

# 7. No server routes; the SQLite engine ships as a static file.
shutil.rmtree(S / "app" / "api", ignore_errors=True)
shutil.copy(S / "node_modules" / "sql.js" / "dist" / "sql-wasm-browser.wasm", S / "public" / "sql-wasm-browser.wasm")
print(f"prepare.py: {len(registry)} pages run in the browser; sample children {child_ids}")
