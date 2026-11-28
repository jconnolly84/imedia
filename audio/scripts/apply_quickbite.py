"""Put the iMedia Quick Bite player + mind map on topic pages, replacing the old podcast + NotebookLM box.

    python audio/scripts/apply_quickbite.py 01 02 03      # specific topics
    python audio/scripts/apply_quickbite.py all           # every topic with a script, mind map and MP3

Per topic it reads (NN = two-digit topic number):
    audio/scripts/NN-<slug>.txt           podcast script, lines "HIM: ..." / "HER: ..."
    audio/scripts/NN-<slug>.mindmap.txt   mind map (format below)
    audio/quickbite/NN-<slug>.mp3         rendered episode (must exist)

Mind map format:
    CENTRE: Traditional Media
    SUB: Film · TV · Radio · Print
    INTRO: One sentence shown under the heading.
    # Branch title
    Label: leaf; leaf; leaf
    - leaf; leaf               (a group with no label)
Safe to re-run: an existing Quick Bite block / mind map is replaced.
"""
import html, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = ROOT / "audio" / "scripts"
COLOURS = ["#c2410c", "#2563eb", "#7c3aed", "#be185d", "#0f766e", "#15803d", "#475569", "#a16207"]
NAMES = {"HIM": "George", "HER": "Emma"}


def esc(t):
    return html.escape(t.strip(), quote=False)


def parse_mindmap(path):
    mm = {"branches": []}
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line:
            continue
        if line.startswith("# "):
            mm["branches"].append({"title": line[2:].strip(), "groups": []})
        elif re.match(r"^(CENTRE|SUB|INTRO):", line):
            k, v = line.split(":", 1)
            mm[k.lower()] = v.strip()
        elif mm["branches"]:
            if line.startswith("- "):
                label, leaves = "", line[2:]
            else:
                label, leaves = line.split(":", 1)
            mm["branches"][-1]["groups"].append((label.strip(), [l for l in leaves.split(";") if l.strip()]))
        else:
            sys.exit(f"{path.name}: unexpected line {line!r}")
    if not 4 <= len(mm["branches"]) <= 10:
        sys.exit(f"{path.name}: needs 4-10 branches, has {len(mm['branches'])}")
    return mm


def mindmap_html(num, mm, spec):
    n = len(mm["branches"])
    left = (n + 1) // 2
    rows = max(left, n - left)
    items = []
    for i, b in enumerate(mm["branches"]):
        col, row = (1, i + 1) if i < left else (3, i - left + 1)
        parts = [f'<li class="qb-mm-branch" style="--c:{COLOURS[i % len(COLOURS)]};--col:{col};--row:{row}">',
                 f"<h3>{esc(b['title'])}</h3>"]
        for label, leaves in b["groups"]:
            if label:
                parts.append(f'<p class="qb-mm-k">{esc(label)}</p>')
            parts.append('<ul class="qb-mm-leaves">' + "".join(f"<li>{esc(l)}</li>" for l in leaves) + "</ul>")
        parts.append("</li>")
        items.append("\n".join(parts))
    centre = esc(mm["centre"])
    intro = esc(mm.get("intro", "Everything on this page in one picture. Hide the details and test yourself."))
    return f'''<!-- Mind map -->
<section class="topic-section qb-mindmap-section">
<h2>Mind Map – {centre}</h2>
<p class="topic-intro">{intro}</p>
<div class="qb-mm-tools">
<button type="button" class="qb-mm-toggle" data-mm-toggle="mm-topic{num}" aria-pressed="false">Test yourself: hide the details</button>
<span class="qb-mm-hint">Hide the details, try to recall each branch, then click a bubble to check.</span>
</div>
<div class="qb-mm" id="mm-topic{num}" style="--rows:{rows}">
<div class="qb-mm-centre"><span>{esc(spec)}</span><strong>{centre}</strong><small>{esc(mm.get("sub", ""))}</small></div>
<ul class="qb-mm-branches">
{chr(10).join(items)}
</ul>
</div>
</section>
'''


def player_html(num, title, mp3, script):
    lines = []
    for raw in script.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^(HIM|HER):\s*(.+)$", raw.strip())
        if m:
            lines.append(f"<li><b>{NAMES[m.group(1)]}:</b> {esc(m.group(2))}</li>")
    return f'''<h2>iMedia Quick Bite Podcast</h2>
<div class="qb-player" data-ep="{num}" data-topic="{html.escape(title)}">
<audio controls preload="metadata" src="audio/quickbite/{mp3}">
  Your browser does not support the audio element.
</audio>
<details class="qb-transcript">
<summary>Read the transcript</summary>
<ol>
{chr(10).join(lines)}
</ol>
</details>
</div>'''


OLD_BLOCK = re.compile(
    r'<h2>\s*iMedia Matters Podcast\s*</h2>\s*<audio class="podcast-player".*?</audio>\s*'
    r'<section class="notebooklm-box">\s*<h3>\s*Flashcards &amp; Mind Maps\s*</h3>.*?</section>', re.S)
NEW_BLOCK = re.compile(r'<h2>iMedia Quick Bite Podcast</h2>\s*<div class="qb-player".*?</details>\s*</div>', re.S)
OLD_MM = re.compile(r"<!-- Mind map -->\s*<section class=\"topic-section qb-mindmap-section\">.*?</section>\s*", re.S)


def apply(num):
    page = next(ROOT.glob(f"topic-{num}-*.html"))
    slug = page.stem[len("topic-"):]
    script, mmfile = SCRIPTS / f"{slug}.txt", SCRIPTS / f"{slug}.mindmap.txt"
    mp3 = ROOT / "audio" / "quickbite" / f"{slug}.mp3"
    missing = [p.name for p in (script, mmfile, mp3) if not p.exists()]
    if missing:
        return f"{num}: skipped, missing {', '.join(missing)}"
    s = page.read_text(encoding="utf-8")
    mm = parse_mindmap(mmfile)
    ref = re.search(r'<span class="up-ref">R093 · ([\d.]+)', s)
    spec = f"R093 · {ref.group(1)}" if ref else f"R093 · Topic {num}"

    if "assets/css/quickbite.css" not in s:
        anchor = '<link rel="stylesheet" href="assets/css/uplift.css">'
        if anchor not in s:
            return f"{num}: FAILED, no uplift.css link to anchor the assets"
        s = s.replace(anchor, anchor + '\n<link rel="stylesheet" href="assets/css/quickbite.css">\n'
                      '<script defer src="assets/js/quickbite.js"></script>', 1)

    block = player_html(num, mm["centre"], mp3.name, script)
    old_audio = None
    if NEW_BLOCK.search(s):
        s = NEW_BLOCK.sub(lambda _: block, s, count=1)
    elif m := OLD_BLOCK.search(s):
        src = re.search(r'<source src="(audio/[^"]+)"', m.group(0))
        old_audio = ROOT / html.unescape(src.group(1)) if src else None
        s = s[:m.start()] + block + s[m.end():]
    else:
        return f"{num}: FAILED, podcast block not found"
    s = s.replace("<!-- Video + Podcast + NotebookLM -->", "<!-- Video + Podcast + Slides -->", 1)

    mmhtml = mindmap_html(num, mm, spec)
    if OLD_MM.search(s):
        s = OLD_MM.sub(lambda _: mmhtml, s, count=1)
    elif "<!-- Flashcards -->" in s:
        s = s.replace("<!-- Flashcards -->", mmhtml + "<!-- Flashcards -->", 1)
    else:
        return f"{num}: FAILED, no <!-- Flashcards --> marker"

    if "notebooklm.google" in s:
        return f"{num}: FAILED, a NotebookLM link is still on the page"
    page.write_text(s, encoding="utf-8")
    note = ""
    if old_audio and old_audio.exists() and old_audio.parent == ROOT / "audio":
        old_audio.unlink()  # the old podcast is no longer used anywhere
        note = f", deleted {old_audio.name}"
    return f"{num}: ok ({len(mm['branches'])} branches{note})"


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["all"]:
        args = sorted({p.name[:2] for p in SCRIPTS.glob("[0-9][0-9]-*.mindmap.txt")})
    for a in args:
        print(apply(a.zfill(2)))
