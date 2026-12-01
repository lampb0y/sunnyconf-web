#!/usr/bin/env python3
"""Bundle the current SunnyConf Web assets into a standalone, direct-connect HTML file."""

from base64 import b64encode
from hashlib import sha256
from pathlib import Path

root = Path(__file__).resolve().parent
dist = root / "dist"
page = (dist / "index.html").read_text(encoding="utf-8")
css = (dist / "style.css").read_text(encoding="utf-8")
scripts = [(dist / name).read_text(encoding="utf-8") for name in ("translations.js", "app.js")]
icon = "data:image/svg+xml;base64," + b64encode((dist / "icon.svg").read_bytes()).decode("ascii")
assert not any("</script" in script.lower() for script in scripts)
assert "</style" not in css.lower()

hashes = " ".join("'sha256-" + b64encode(sha256(script.encode()).digest()).decode("ascii") + "'" for script in scripts)
policy = ("default-src 'none'; style-src 'unsafe-inline'; img-src data:; "
          f"script-src {hashes}; connect-src http:; base-uri 'none'; form-action 'none'")
page = page.replace('<html lang="zh-CN">', '<html lang="zh-CN" data-transport="direct">')
page = page.replace('<meta charset="utf-8">', f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="{policy}">')
page = page.replace('"/icon.svg"', f'"{icon}"')
page = page.replace('<link rel="stylesheet" href="/style.css">', f"<style>{css}</style>")
for name in ("translations.js", "app.js"):
    page = page.replace(f'<script defer src="/{name}"></script>\n', "")
page = page.replace("</body>", "\n".join(f"<script>{script}</script>" for script in scripts) + "\n</body>")
output = root / "SunnyConf-Offline.html"
output.write_text(page, encoding="utf-8")
print(output)
