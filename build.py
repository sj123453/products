#!/usr/bin/env python3
"""Bundle src/ into one index.html. Styles and scripts join in plain filename order (later CSS overrides earlier).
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
def cat(pattern): return "\n".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(root, pattern))))
html = open(os.path.join(root, "src/index.html"), encoding="utf-8").read()
out = html.replace("/*STYLES*/", cat("src/styles/*.css")).replace("/*SCRIPTS*/", assets()+"\n"+cat("src/scripts/*.js"))
lp = os.path.join(root, "src/landing/index.html")
if os.path.exists(lp) and "--check" not in sys.argv:
    open(os.path.join(root, "landing.html"), "w", encoding="utf-8").write(open(lp, encoding="utf-8").read().replace("/*FONT*/", open(os.path.join(root, "src/styles/00-font.css"), encoding="utf-8").read()))
dest = os.path.join(root, "index.html")
if "--check" in sys.argv:
    cur = open(dest, encoding="utf-8").read() if os.path.exists(dest) else ""
    sys.exit(0 if cur == out else 1)
open(dest, "w", encoding="utf-8").write(out)
print("index.html", len(out) // 1024, "KB")
