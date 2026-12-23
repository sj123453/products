#!/usr/bin/env python3
"""Bundle src/ into one index.html (and landing.html). Styles and scripts join in the order listed in src/manifest.txt (later CSS overrides earlier).
   python3 build.py          write index.html
   python3 build.py --check  exit 1 if index.html is out of date"""
import sys, glob, os
root = os.path.dirname(os.path.abspath(__file__))
import base64
def assets():
    d={}
    for f in sorted(glob.glob(os.path.join(root, "src/assets/*/*.*"))):
        g=os.path.basename(os.path.dirname(f));n=os.path.splitext(os.path.basename(f))[0];ext=os.path.splitext(f)[1][1:]
        d.setdefault(g,{})[n]="data:image/%s;base64,%s"%(ext,base64.b64encode(open(f,"rb").read()).decode())
    import json
    return "const IMG="+json.dumps(d,separators=(",",":"))+";"
def listed(kind):
    """Files for 'styles' or 'scripts', in manifest order. Refuses to build if a file on disk is missing from the manifest, or the other way round."""
    names = [l.strip() for l in open(os.path.join(root, "src/manifest.txt"), encoding="utf-8") if l.strip() and not l.startswith("#") and l.startswith(kind + "/")]
    ext = ".css" if kind == "styles" else ".js"
    on_disk = {os.path.relpath(f, os.path.join(root, "src")) for f in glob.glob(os.path.join(root, "src", kind, "**", "*" + ext), recursive=True)}
    if on_disk != set(names):
        sys.exit("src/manifest.txt is out of step with src/%s/. Missing from the manifest: %s. Listed but missing: %s." % (kind, sorted(on_disk - set(names)), sorted(set(names) - on_disk)))
    return names
def cat(kind): return "\n".join(open(os.path.join(root, "src", f), encoding="utf-8").read() for f in listed(kind))
html = open(os.path.join(root, "src/index.html"), encoding="utf-8").read()
out = html.replace("/*STYLES*/", cat("styles")).replace("/*SCRIPTS*/", assets()+"\n"+cat("scripts"))
lp = os.path.join(root, "src/landing/index.html")
if os.path.exists(lp) and "--check" not in sys.argv:
    open(os.path.join(root, "landing.html"), "w", encoding="utf-8").write(open(lp, encoding="utf-8").read().replace("/*FONT*/", open(os.path.join(root, "src/styles/base/font.css"), encoding="utf-8").read()))
dest = os.path.join(root, "index.html")
if "--check" in sys.argv:
    cur = open(dest, encoding="utf-8").read() if os.path.exists(dest) else ""
    sys.exit(0 if cur == out else 1)
open(dest, "w", encoding="utf-8").write(out)
print("index.html", len(out) // 1024, "KB")
