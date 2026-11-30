"""Refuse to publish a bundle that carries secrets or real-looking keys."""
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
bad = re.compile(rb"(sk-[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJhbGciOi[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[A-Za-z0-9-]{10,})")
hits = []
for f in root.rglob("*"):
    if f.is_file():
        if f.name.startswith(".env") or f.suffix in {".db", ".pem"}:
            hits.append(f"{f}: forbidden file")
        for m in bad.finditer(f.read_bytes()):
            hits.append(f"{f}: {m.group(0)[:12]!r}...")
if hits:
    print("\n".join(hits)); sys.exit("Secret check failed; not publishing.")
print("Secret check passed:", sum(1 for f in root.rglob('*') if f.is_file()), "files")
