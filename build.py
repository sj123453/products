#!/usr/bin/env python3
"""Bundle src/ into one index.html. Styles and scripts join in plain filename order (later CSS overrides earlier).
   python3 build.py          write index.html
   python3 build.py --check  exit 1 if index.html is out of date"""
import sys, glob, os
root = os.path.dirname(os.path.abspath(__file__))
def cat(pattern): return "\n".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(root, pattern))))
html = open(os.path.join(root, "src/index.html"), encoding="utf-8").read()
out = html.replace("/*STYLES*/", cat("src/styles/*.css")).replace("/*SCRIPTS*/", cat("src/scripts/*.js"))
dest = os.path.join(root, "index.html")
if "--check" in sys.argv:
    cur = open(dest, encoding="utf-8").read() if os.path.exists(dest) else ""
    sys.exit(0 if cur == out else 1)
open(dest, "w", encoding="utf-8").write(out)
print("index.html", len(out) // 1024, "KB")
