"""Extract the whole Constitution of India (Preamble, Parts, Schedules) from the
official Legislative Department PDF "As on 10th September, 2026" into JSON.

Usage: python3 scripts/extract_constitution.py PATH/TO/PDF OUT.json

Reads only the PDF. For every article and schedule it keeps the printed text,
indentation, printed page numbers, the edition's footnotes and the runs it
prints in italics (the edition marks struck-down words in italics).

Footnote markers stay in the text as [^PDFPAGE.MARK]: MARK is the printed
number, or asterisks for the edition's notes on amendments not yet in force.
"""
import hashlib, json, re, sys
import pymupdf

PDF, OUT = sys.argv[1], sys.argv[2]
FIRST = 32            # PDF page of the Preamble
doc = pymupdf.open(PDF)
sha = hashlib.sha256(open(PDF, "rb").read()).hexdigest()

def is_sym(s): return "Symbol" in s["font"]
def symtxt(t): return "*" * t.count("")

def find_last_page():
    for i in range(len(doc) - 1, FIRST, -1):
        t = doc[i].get_text()
        if re.search(r"^\s*APPENDIX I\s*$", t, re.M):
            continue
        if "APPENDIX I" not in t:
            pass
    for i in range(FIRST, len(doc)):
        for b in doc[i].get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(s["text"] for s in l["spans"]).strip()
                if t == "APPENDIX I" and l["bbox"][1] < 200:
                    return i     # 1-based last page = i (page before the appendices)
    return len(doc)

LAST = find_last_page()

# ---------------------------------------------------------------- page reading
rows = []          # (pdfpage, printedpage, x0, kind, parts)  kind: body
raw_lines = {}     # pdfpage -> [(x0, y0, parts)] before merging, for the First Schedule table
footnotes = {}     # pdfpage -> {mark: text}
printed_of = {}

for pno in range(FIRST - 1, LAST):
    page = doc[pno]
    printed = None
    lines, notes = [], []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            sp = [s for s in l["spans"] if s["text"] != ""]
            txt = "".join(s["text"] for s in sp).strip()
            if not txt:
                continue
            x0, y0 = l["bbox"][0], l["bbox"][1]
            if y0 < 100 and (re.fullmatch(r"\d+", txt) or "THE CONSTITUTION OF INDIA" == txt.strip() or txt.startswith("(") and txt.endswith(")") and y0 < 95):
                if re.fullmatch(r"\d+", txt): printed = int(txt)
                continue
            if y0 > 735 and re.fullmatch(r"\d+", txt):
                printed = int(txt); continue
            textual = [s for s in sp if s["text"].strip() and not is_sym(s)]
            small = sum(len(s["text"].strip()) for s in textual if s["size"] < 12.8)
            large = sum(len(s["text"].strip()) for s in textual if s["size"] >= 12.8)
            if textual and small > large and y0 > 300 and (x0 < 110 or large <= 2):
                notes.append((x0, y0, "".join(symtxt(s["text"]) + " " if is_sym(s) else s["text"] for s in sp).strip()))
                continue
            parts = []
            for s in sp:
                t = s["text"]
                if is_sym(s) and "" in t:
                    parts.append(("marker", symtxt(t)))
                elif s["size"] < 11 and re.fullmatch(r"\s*\d+\s*", t):
                    parts.append(("marker", t.strip()))
                elif "Bold" in s["font"]:
                    parts.append(("bold", t))
                elif "Italic" in s["font"]:
                    parts.append(("italic", t))
                else:
                    parts.append(("text", t))
            lines.append([x0, y0, l["bbox"][2], parts])
    # footnotes
    fn, cur = {}, None
    for x0, y0, t in sorted(notes, key=lambda n: (round(n[1]), n[0])):
        m = (re.match(r"^(\d{1,2})\s*\.\s*(.*)$", t) if x0 < 105 else None) or (re.match(r"^(\d{1,2})\s+(.*)$", t) if x0 < 92 else None)
        ms = re.match(r"^(\*+)\s*(.*)$", t)
        if m:
            cur = m.group(1); fn[cur] = m.group(2)
        elif ms and x0 < 92:
            cur = ms.group(1); fn[cur] = ms.group(2)
        elif cur is not None:
            fn[cur] += " " + t
        else:
            fn["_"] = (fn.get("_", "") + " " + t).strip()   # an unnumbered note, e.g. under an omitted Part
    footnotes[pno + 1] = fn
    printed_of[pno + 1] = printed
    raw_lines[pno + 1] = [(l[0], l[1], l[3]) for l in lines]
    # merge lines that share a baseline (table cells, "* * *" runs) into one row
    lines.sort(key=lambda l: l[1])
    clusters = []
    for l in lines:
        if clusters and abs(clusters[-1][0][1] - l[1]) < 4:
            clusters[-1].append(l)
        else:
            clusters.append([l])
    lines = [l for c in clusters for l in sorted(c, key=lambda l: l[0])]
    table_page = "(First Schedule)" in page.get_text() or "FIRST SCHEDULE" in page.get_text()
    merged = []
    for l in lines:
        if merged and abs(merged[-1][1] - l[1]) < 4 and merged[-1][1] <= l[1] + 4:
            prev = merged[-1]
            gap = l[0] - prev[2]
            col_break = table_page and prev[0] < 150 and l[0] >= 180 and gap > 4 and not prev[4]
            if col_break: prev[4] = True
            sep = " " if not col_break or "".join(t for k, t in l[3]).strip() in ("*", "*]") else " | "
            prev[3] = prev[3] + [("text", sep)] + l[3]
            prev[2] = l[2]
        else:
            merged.append(list(l) + [False])
    for x0, y0, x1, parts, _ in merged:
        if "*" in fn:   # a plain asterisk glued to a word or bracket is the edition's marker for its "*" note
            split = []
            for k, t in parts:
                if k in ("text", "bold") and re.search(r"(?<!\*)\*(?!\*)(?=[\[A-Za-z])", t):
                    bits = re.split(r"((?<!\*)\*(?!\*)(?=[\[A-Za-z]))", t)
                    split += [("marker", "*") if b == "*" else (k, b) for b in bits if b]
                else:
                    split.append((k, t))
            parts = split
        rows.append((pno + 1, printed, x0, parts))

# ---------------------------------------------------------------- structure
def lead_of(parts): return "".join(t for k, t in parts if k != "marker").strip()
def plain(parts, pdfp):
    return "".join(f"[^{pdfp}.{t}]" if k == "marker" else t for k, t in parts)
def markers(parts): return [t for k, t in parts if k == "marker"]

SCHED = re.compile(r"^\[?(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH|ELEVENTH|TWELFTH) SCHEDULE\]?$")
PARTH = re.compile(r"^\[?PART\s+([IVXL]+[A-Z]?)\]?$")

preamble = {"paragraphs": [], "indent": [], "pdfPages": [], "printedPages": [], "markers": []}
parts_out, articles, schedules = [], [], []
mode = "start"
part = chapter = group = None
cur = None              # current article or schedule
prev_x = None
expect_part_name = False
chapter_open = False
groups_out = []

def new_para(container, text, x0):
    container["paragraphs"].append(text.strip()); container["xs"].append(x0)

def touch_page(container, pdfp, printed):
    if pdfp not in container["pdfPages"]:
        container["pdfPages"].append(pdfp); container["printedPages"].append(printed)

for pdfp, printed, x0, parts in rows:
    lead = lead_of(parts)
    text = plain(parts, pdfp)
    is_italic_line = all(k in ("italic", "marker") or not t.strip() for k, t in parts)
    bold_lead = "".join(t for k, t in parts if k == "bold").strip()

    if mode == "start":
        if re.sub(r"\s+", "", lead) == "PREAMBLE":
            mode = "preamble"; continue
        continue

    # Part heading
    pm = PARTH.match(lead)
    if pm and x0 > 150 and mode != "schedule":
        part = {"id": pm.group(1), "name": None, "markers": markers(parts), "pdfPage": pdfp, "chapters": []}
        parts_out.append(part); chapter = group = None; cur = None; mode = "part"; expect_part_name = True; continue
    sm = SCHED.match(lead)
    if sm and x0 > 150:
        cur = {"id": sm.group(1).lower(), "name": sm.group(1).title() + " Schedule", "refs": None, "markers": markers(parts),
               "paragraphs": [], "xs": [], "pdfPages": [pdfp], "printedPages": [printed], "italics": []}
        schedules.append(cur); mode = "schedule"; part = None; prev_x = None; continue

    if mode == "preamble":
        if preamble["paragraphs"] and x0 < 110 and not re.match(r"^(\[\^)", text.strip()):
            preamble["paragraphs"][-1] += " " + text.strip()
        else:
            preamble["paragraphs"].append(text.strip()); preamble["indent"].append(0 if x0 < 110 else 1)
        if pdfp not in preamble["pdfPages"]:
            preamble["pdfPages"].append(pdfp); preamble["printedPages"].append(printed)
        continue

    if mode == "part":
        if expect_part_name and x0 > 110 and not re.match(r"^\[?(\d|C\s*HAPTER)", lead) and lead.upper() == lead:
            name = re.sub(r"\s*\*+\s*", " ", lead).strip()
            part["name"] = ((part["name"] or "") + " " + name).strip()
            part.setdefault("nameMarkers", []).extend(markers(parts)); continue
        if expect_part_name and part["name"]:
            part["name"] = re.sub(r"\s+", " ", part["name"]).strip().strip("[]. ").replace("[", "").replace("]", "").strip()
        expect_part_name = False
        cm = re.match(r"^\[?CHAPTER\s+([IVXL]+[A-Z]?)\.?\s*[—–-]+\s*(.*?)\]?$", lead, re.I)
        if cm and x0 > 120:
            chapter = {"id": cm.group(1), "name": cm.group(2).strip(), "markers": markers(parts), "pdfPage": pdfp}
            part["chapters"].append(chapter); group = None; cur = None; chapter_open = True; continue
        if chapter and cur is None and chapter_open and x0 > 110 and lead.upper() == lead and not re.match(r"^\[?\d", lead):
            chapter["name"] += " " + lead.strip(); continue
        chapter_open = False
        if x0 > 180 and is_italic_line and lead:
            group = lead.strip("[] "); cur = None; prev_x = None
            groups_out.append({"part": part["id"], "chapter": chapter["id"] if chapter else None, "name": group, "pdfPage": pdfp, "markers": markers(parts)})
            continue
        if x0 > 180 and lead.replace(" ", "") in ("*", "***", "****", "*****"):
            cur = None; prev_x = None; continue
        m = re.match(r"^\[?(\d+[A-Z]{0,3})\.(?:\s|$)", lead)
        firstreal = next(((k, t) for k, t in parts if k != "marker" and t.strip() and t.strip() != "["), None)
        is_head = bool(m) and firstreal is not None and firstreal[0] == "bold" and re.match(r"^\[?\d+[A-Z]{0,3}\.?", firstreal[1].strip())
        if is_head:
            cur = {"id": m.group(1), "part": part["id"], "chapter": chapter["id"] if chapter else None, "group": group,
                   "paragraphs": [text.strip()], "xs": [x0], "pdfPages": [pdfp], "printedPages": [printed], "italics": []}
            articles.append(cur); prev_x = x0
        elif cur is None:
            # text under a part heading that is not an article (e.g. an omitted part's note)
            part.setdefault("notes", []).append(text.strip())
            continue
        else:
            touch_page(cur, pdfp, printed)
            bare = re.sub(r"^(\[\^[^\]]+\])+\[?", "", text.strip())
            starts_new = x0 >= 100 and (prev_x is None or x0 > prev_x + 5 or re.match(r"^(\(|Provided|Explanation|\*)", bare) or text.strip().startswith("[("))
            if starts_new:
                new_para(cur, text, x0)
            else:
                sep = "" if cur["paragraphs"][-1].endswith("-") else " "
                cur["paragraphs"][-1] = (cur["paragraphs"][-1] + sep + text.strip()).strip()
            prev_x = x0
        cur["italics"] += [t.strip() for k, t in parts if k == "italic" and len(t.strip()) > 3]
        continue

    if mode == "schedule" and cur["id"] == "first" and cur["refs"] is not None:
        # The First Schedule is a two-column table (Name | Territories) whose cells wrap
        touch_page(cur, pdfp, printed)
        t = text.strip()
        cells = [c.strip() for c in t.split(" | ")]
        if x0 > 150 and not cur.get("row"):
            new_para(cur, t, x0); cur["row"] = None; continue
        starts_row = x0 < 150 and re.match(r"^(\[\^[^\]]+\])*\[?\d+\.", t)
        if starts_row or (x0 < 150 and len(cells) == 2 and cells[1] == "Territories"):
            cur["paragraphs"].append(None); cur["xs"].append(x0)
            cur["row"] = [cells[0], cells[1] if len(cells) > 1 else ""]
        elif cur.get("row") is not None and x0 < 150:
            cur["row"][0] += " " + cells[0]
            if len(cells) > 1: cur["row"][1] += " " + cells[1]
        elif cur.get("row") is not None:
            cur["row"][1] += " " + t
        else:
            new_para(cur, t, x0); continue
        cur["paragraphs"][-1] = (cur["row"][0].strip() + " | " + cur["row"][1].strip()).strip()
        cur["italics"] += [t.strip() for k, t in parts if k == "italic" and len(t.strip()) > 3]
        continue

    if mode == "schedule":
        touch_page(cur, pdfp, printed)
        if cur["refs"] is None and re.match(r"^\(?\[?(Articles?|See)", lead):
            cur["refs"] = text.strip(); continue
        if cur["refs"] is None:
            cur["refs"] = ""
        starts_new = (x0 > 150 and (bold_lead or is_italic_line)) or x0 >= 100 and (prev_x is None or x0 > prev_x + 5 or re.match(r"^(\[\^|\(|\[|\d+[A-Z]?\.|Provided|Explanation|\*|PART|List)", text.strip())) or " | " in text or re.match(r"^(\[\^[^\]]+\]|\[)*\d+[A-Z]?\.\]?\s", text.strip()) or re.match(r"^(TABLE|Total)\b", text.strip())
        if starts_new or not cur["paragraphs"]:
            new_para(cur, text, x0)
        else:
            sep = "" if cur["paragraphs"][-1].endswith("-") else " "
            cur["paragraphs"][-1] = (cur["paragraphs"][-1] + sep + text.strip()).strip()
        cur["italics"] += [t.strip() for k, t in parts if k == "italic" and len(t.strip()) > 3]
        prev_x = x0

# ---------------------------------------------------------------- finish
def note_list(text):
    refs = []
    for p, n in re.findall(r"\[\^(\d+)\.(\d+|\*+)\]", text):
        if (p, n) not in refs: refs.append((p, n))
    return [{"ref": f"{p}.{n}", "pdfPage": int(p), "printedPage": printed_of.get(int(p)), "mark": n,
             "pendingAmendment": not n.isdigit(), "text": footnotes.get(int(p), {}).get(n)} for p, n in refs]

def indent_of(x): return 0 if x < 125 else 1 if x < 160 else 2

out_articles = []
for a in articles:
    paras = []
    xs = []
    for para, x in zip(a["paragraphs"], a["xs"]):
        if paras and re.fullmatch(r"[\*\s\]]+", para):
            paras[-1] += " " + para
        else:
            paras.append(para); xs.append(x)
    paras = [re.sub(r"\)\*(\s*\*)+", ") * * * *", p) for p in paras]
    raw = " ".join(paras)
    hm = re.match(r"^(?:\[\^[^\]]+\])*\[?" + re.escape(a["id"]) + r"\.\s+(.*?)(?:\.\]?\s*[—–-]+|\.?\]?\s*—|\.?––)(.*)$", raw)
    heading = re.sub(r"\[\^[^\]]+\]", "", hm.group(1)).strip().strip("[]").rstrip(".").strip() if hm else None
    if heading: heading = re.sub(r"\s+", " ", heading).replace("[", "").replace("]", "")
    if heading and heading.endswith(" etc"): heading += "."
    first = re.sub(r"^(?:\[\^[^\]]+\])*\[?" + re.escape(a["id"]) + r"\..*?(?:\.\]?\s*[—–-]+|\.?\]?\s*—|\.?––)\s*", "", paras[0], count=1)
    lead_m = re.match(r"^((?:\[\^[^\]]+\])+)\[", paras[0])
    if lead_m: first = lead_m.group(1) + "[" + first
    out_articles.append({
        "id": a["id"], "part": a["part"], "chapter": a["chapter"], "group": a["group"], "heading": heading,
        "omitted": bool(re.search(r"—\s*\[?Omitted\b", raw[:400])) and len(raw) < 600,
        "printedPages": a["printedPages"], "pdfPages": a["pdfPages"],
        "paragraphs": paras, "body": [first] + paras[1:], "indent": [0] + [indent_of(x) for x in xs[1:]],
        "italicSpans": a["italics"], "footnotes": note_list(raw)})

def first_schedule_rows(pages):
    """Rebuild the First Schedule's two-column table (Name | Territories). Each
    span is put in a column by where it starts; a row begins at each numbered
    entry in the Name column, and Territories text belongs to the row whose
    start lies at or above it."""
    SPLIT = 175
    out = []
    for pg in pages:
        page = doc[pg - 1]
        cells = []   # (y, column, parts)
        cutoff = 735
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(x["text"] for x in l["spans"]).strip()
                if l["bbox"][1] > 400 and l["bbox"][0] < 105 and re.match(r"^\d{1,2}\s*\.", t) and all(x["size"] < 12.8 for x in l["spans"] if x["text"].strip()):
                    cutoff = min(cutoff, l["bbox"][1])
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                y0 = l["bbox"][1]
                if y0 < 100 or y0 >= cutoff - 2:
                    continue
                for col in (0, 1):
                    sp = [x for x in l["spans"] if x["text"] != "" and ((x["bbox"][0] < SPLIT) == (col == 0))]
                    if not "".join(x["text"] for x in sp).strip():
                        continue
                    parts = []
                    for x in sp:
                        t = x["text"]
                        if is_sym(x) and "\uf02a" in t: parts.append(("marker", symtxt(t)))
                        elif x["size"] < 11 and re.fullmatch(r"\s*\d+\s*", t): parts.append(("marker", t.strip()))
                        else: parts.append(("text", t))
                    cells.append((y0, col, sp[0]["bbox"][0], parts))
        cells.sort(key=lambda c: (round(c[0]), c[1], c[2]))
        # split a Name cell that runs into the Territories text within one span
        fixed = []
        for y0, col, x0, parts in cells:
            t = "".join(x for k, x in parts if k != "marker")
            m = re.search(r"\s(?=\[?The territor)", t) if col == 0 else None
            if m and re.match(r"^[\[\s]*\d+", t):
                cut = m.start(); acc = 0; left, right = [], []
                for k, x in parts:
                    if k == "marker" or acc + len(x) <= cut:
                        (left if acc <= cut else right).append((k, x)); acc += 0 if k == "marker" else len(x)
                    elif acc >= cut:
                        right.append((k, x)); acc += len(x)
                    else:
                        left.append((k, x[: cut - acc])); right.append((k, x[cut - acc:])); acc += len(x)
                fixed += [(y0, 0, x0, left), (y0, 1, 190, right)]
            else:
                fixed.append((y0, col, x0, parts))
        cells = fixed
        rows_pg = []
        anchors = []
        for y0, col, x0, parts in cells:
            lead = lead_of(parts)
            if re.match(r"^(I|II)\. ?[—-]? ?THE", lead):
                anchors.append({"y": y0, "head": plain(parts, pg).strip()})
            elif col == 0 and (re.match(r"^[\[\s]*\d+\.", lead) or (re.fullmatch(r"[\[\]\*\s]+", lead) and "*" in lead)):
                anchors.append({"y": y0, "name": [], "terr": [], "x": x0})
        anchors.sort(key=lambda r: r["y"])
        for y0, col, x0, parts in cells:
            t = plain(parts, pg).strip()
            lead = lead_of(parts)
            if not t or lead in ("Name", "Territories", "Extent") or re.fullmatch(r"\[?FIRST SCHEDULE|\[Articles 1 and 4\]", lead):
                continue
            if re.match(r"^(I|II)\. ?[—-]? ?THE", lead):
                continue
            target = None
            for r in anchors:
                if "head" not in r and r["y"] <= y0 + 10:
                    target = r
            if target is None:
                if out and "head" not in out[-1][0]:
                    target = out[-1][0]
                else:
                    continue
            y0 = y0 + (1000 * pg if target not in anchors else 0)
            (target["name"] if col == 0 else target["terr"]).append((round(y0 / 8), x0, t))
        rows_pg = anchors
        out += [(r, pg) for r in rows_pg]
    paras, xs = [], []
    for r, pg in out:
        if "head" in r:
            paras.append(r["head"]); xs.append(200)
        else:
            name = " ".join(t for _, _, t in sorted(r["name"], key=lambda c: (c[0], c[1])))
            terr = " ".join(t for _, _, t in r["terr"])
            paras.append(re.sub(r"\s+", " ", name).strip() + " | " + re.sub(r"\s+", " ", terr).strip()); xs.append(80)
    return paras, xs

out_schedules = []
for s in schedules:
    if s["id"] == "first":
        s["paragraphs"], s["xs"] = first_schedule_rows(s["pdfPages"])
    raw = " ".join(f"[^{pg}.{m}]" for pg in s["pdfPages"] for m in footnotes.get(pg, {}) if m != "_")
    out_schedules.append({"id": s["id"], "name": s["name"], "refs": s["refs"], "printedPages": s["printedPages"], "pdfPages": s["pdfPages"],
                          "paragraphs": s["paragraphs"], "indent": [indent_of(x) for x in s["xs"]], "italicSpans": s["italics"],
                          "footnotes": note_list(raw)})

# a note that runs on from the previous page belongs to that page's last footnote
omitted_part_pages = {p["pdfPage"] for p in parts_out if not p["name"]}
for k in sorted(footnotes):
    cont = footnotes[k].get("_")
    if cont and k not in omitted_part_pages and footnotes.get(k - 1):
        last = list(footnotes[k - 1])[-1]
        footnotes[k - 1][last] += " " + cont
        del footnotes[k]["_"]
for p in parts_out:
    if not p["name"] and p.get("notes"):
        p["name"] = re.sub(r"\[\^[^\]]+\]", "", p["notes"][0]).strip("[]. ")
        p["omitted"] = True
        p["omissionNote"] = footnotes.get(p["pdfPage"], {}).get("_")
# a page whose number was not found takes the number after its predecessor's
prev = None
for k in sorted(printed_of):
    if printed_of[k] is None and prev is not None:
        printed_of[k] = prev + 1
    prev = printed_of[k]
for coll in (out_articles, out_schedules):
    for x in coll:
        x["printedPages"] = [printed_of[p] for p in x["pdfPages"]]
        for f in x["footnotes"]: f["printedPage"] = printed_of.get(f["pdfPage"])
preamble["printedPages"] = [printed_of[p] for p in preamble["pdfPages"]]
pre_raw = " ".join(preamble["paragraphs"])
out = {
    "source": {"title": "The Constitution of India [As on 10th September, 2026]",
               "publisher": "Legislative Department, Ministry of Law and Justice, Government of India",
               "file": "The_Constution_of_India_-_10_sept_2026.pdf", "sha256": sha, "pdfPagesRead": [FIRST, LAST]},
    "preamble": {"paragraphs": preamble["paragraphs"], "indent": preamble["indent"], "printedPages": preamble["printedPages"],
                 "pdfPages": preamble["pdfPages"], "footnotes": note_list(pre_raw)},
    "parts": [{"id": p["id"], "name": p["name"], "omitted": p.get("omitted", False), "omissionNote": p.get("omissionNote"), "pdfPage": p["pdfPage"],
               "chapters": [{"id": c["id"], "name": c["name"], "footnotes": note_list(" ".join(f"[^{c['pdfPage']}.{m}]" for m in c["markers"]))} for c in p["chapters"]], "notes": p.get("notes", []),
               "footnotes": note_list(" ".join(f"[^{p['pdfPage']}.{m}]" for m in p["markers"] + p.get("nameMarkers", [])) + " " + " ".join(p.get("notes", [])))}
              for p in parts_out],
    "groups": [{"part": g["part"], "chapter": g["chapter"], "name": g["name"], "pdfPage": g["pdfPage"],
                "footnotes": note_list(" ".join(f"[^{g['pdfPage']}.{m}]" for m in g["markers"]))} for g in groups_out],
    "articles": out_articles,
    "pageNotes": {str(k): v for k, v in sorted(footnotes.items()) if v},
    "schedules": out_schedules,
}
json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=1)
print("pages", FIRST, LAST, "parts", len(parts_out), "articles", len(out_articles), "schedules", len(out_schedules))
