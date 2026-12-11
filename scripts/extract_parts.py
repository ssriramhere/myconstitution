"""Extract Parts II and III of the Constitution of India from the official
Legislative Department PDF ("As on 10th September, 2026") into JSON.

Usage: python3 scripts/extract_parts.py PATH/TO/PDF OUTDIR
Reads only the PDF. Keeps printed page numbers, footnote markers, footnotes
and italic spans (the edition marks struck-down words in italics).
"""
import hashlib, json, re, sys
import pymupdf

PDF, OUT = sys.argv[1], sys.argv[2]
FIRST, LAST = 35, 52          # PDF pages holding Part II to the start of Part IV
doc = pymupdf.open(PDF)
sha = hashlib.sha256(open(PDF, "rb").read()).hexdigest()

def spans_of(line):
    return [s for s in line["spans"] if s["text"] != ""]

lines_out = []   # (pdf_page, printed_page, x0, [(kind, text)])
footnotes = {}   # printed_page -> {n: text}
for pno in range(FIRST - 1, LAST):
    page = doc[pno]
    printed = None
    body, notes = [], []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            sp = spans_of(l)
            txt = "".join(s["text"] for s in sp).strip()
            if not txt:
                continue
            x0, y0 = l["bbox"][0], l["bbox"][1]
            if y0 < 100 and ("THE CONSTITUTION OF INDIA" in txt or txt.startswith("(Part") or re.fullmatch(r"\d+", txt)):
                if re.fullmatch(r"\d+", txt): printed = int(txt)
                continue
            if y0 > 730 and re.fullmatch(r"\d+", txt):
                printed = int(txt); continue
            sym = lambda s_: "Symbol" in s_["font"]
            def symtxt(t): return "*" * t.count("\uf02a")
            textual = [s_ for s_ in sp if s_["text"].strip() and not sym(s_)]
            small = sum(len(s_["text"].strip()) for s_ in textual if s_["size"] < 13)
            large = sum(len(s_["text"].strip()) for s_ in textual if s_["size"] >= 13)
            if textual and small > large:
                notes.append((x0, "".join(symtxt(s_["text"]) + " " if sym(s_) else s_["text"] for s_ in sp).strip())); continue
            parts = []
            for s in sp:
                t = s["text"]
                if sym(s) and "\uf02a" in t:
                    parts.append(("marker", symtxt(t)))
                elif s["size"] < 11 and re.fullmatch(r"\s*\d+\s*", t):
                    parts.append(("marker", t.strip()))
                elif "Bold" in s["font"]:
                    parts.append(("bold", t))
                elif "Italic" in s["font"]:
                    parts.append(("italic", t))
                else:
                    parts.append(("text", t))
            body.append((x0, y0, parts))
    # footnotes: "N. text" with continuation lines
    fn, cur = {}, None
    for x0, t in notes:
        m = re.match(r"^(\d+)\.\s+(.*)$", t)
        ms = re.match(r"^(\*+)\s*(.*)$", t)
        if m and x0 < 90:
            cur = m.group(1); fn[cur] = m.group(2)
        elif ms and x0 < 90:
            cur = ms.group(1); fn[cur] = ms.group(2)
        elif cur is not None:
            fn[cur] += " " + t
    footnotes[printed] = fn
    def is_star(ps): return "".join(t for k, t in ps if k != "marker").strip() == "*"
    for x0, y0, parts in body:
        inline = is_star(parts) and any(abs(y1 - y0) < 4 and not is_star(p1) for _, y1, p1 in body)
        if inline:
            continue   # stars inside a clause, e.g. "[(f) * * *]": kept by the clause's own line
        lines_out.append((pno + 1, printed, x0, parts))

# Walk lines into headings and articles
items, cur, prev_x = [], None, None
def plain(parts, page):
    out = ""
    for k, t in parts:
        out += f"[^{page}.{t}]" if k == "marker" else t
    return out

for pdfp, printed, x0, parts in lines_out:
    lead = "".join(t for k, t in parts if k != "marker").lstrip()
    bold_lead = "".join(t for k, t in parts if k == "bold").strip()
    m = re.match(r"^\[?(\d+[A-Z]{0,2})\.\s", lead)
    is_head = m and parts and any(k == "bold" and re.match(r"^\[?\d+[A-Z]{0,2}\.$", t.strip()) for k, t in parts[:3])
    is_head = is_head or (m and re.match(r"^\[?\d+[A-Z]{0,2}\.", bold_lead or "x"))
    firstreal = next(((k, t) for k, t in parts if k != "marker" and t.strip()), None)
    is_head = is_head or (m and firstreal and firstreal[0] == "bold" and re.match(r"^\[?\d+[A-Z]{0,2}$", firstreal[1].strip()))
    text = plain(parts, printed)
    if is_head:
        cur = {"id": m.group(1), "pdfPages": [pdfp], "printedPages": [printed], "paras": [text.strip()], "xs": [x0], "italics": [], "lines": [parts]}
        items.append(cur); prev_x = x0; continue
    if re.fullmatch(r"PART [IVX]+[A-Z]?", lead.strip()) or lead.strip() in ("CITIZENSHIP", "FUNDAMENTAL RIGHTS", "DIRECTIVE PRINCIPLES OF STATE POLICY"):
        items.append({"heading": lead.strip()}); cur = None; continue
    if x0 > 200 and all(k in ("italic", "marker") or not t.strip() for k, t in parts):
        items.append({"subheading": lead.strip().strip("[]"), "markers": [t for k, t in parts if k == "marker"], "printedPage": printed})
        cur = None; prev_x = None; continue
    if x0 > 200 and lead.strip() == "*":
        if not (items and items[-1].get("subheading") == "* * *"):
            items.append({"subheading": "* * *", "markers": [t for k, t in parts if k == "marker"], "printedPage": printed})
        cur = None; prev_x = None; continue
    if cur is None:
        continue
    starts_new = x0 >= 100 and (prev_x is None or x0 > prev_x + 5 or re.match(r"^(\[\^|\(|\[|Provided|Explanation)", text.strip()))
    # an italic sub-heading on its own line, centred (e.g. "Right to Equality")
    if printed not in cur["printedPages"]:
        cur["printedPages"].append(printed); cur["pdfPages"].append(pdfp)
    if starts_new:
        cur["paras"].append(text.strip()); cur["xs"].append(x0)
    else:
        sep = "" if cur["paras"][-1].endswith("-") else " "   # a word broken across lines keeps its hyphen
        cur["paras"][-1] = (cur["paras"][-1] + sep + text.strip()).strip()
    cur["lines"].append(parts)
    prev_x = x0

# Build articles with group and part, footnotes, italics
part, group, arts, subs = None, None, [], []
for it in items:
    if "heading" in it:
        if it["heading"].startswith("PART"): part = it["heading"].split()[1]; group = None
        continue
    if "subheading" in it:
        if it["subheading"] != "* * *":
            group = it["subheading"]
        else:
            group = None
        subs.append({"part": part, "text": it["subheading"], "printedPage": it["printedPage"],
                     "footnotes": [footnotes.get(it["printedPage"], {}).get(m) for m in it["markers"]]})
        continue
    a = it
    paras = []
    for para in a["paras"]:
        if paras and re.fullmatch(r"[\*\s\]]+", para):
            a["xs"].pop(len(paras))
            paras[-1] = paras[-1] + " " + para
        else:
            paras.append(para)
    a["paras"] = [re.sub(r"\)\*(\s*\*)+", ") * * * *", x) for x in paras]
    raw = " ".join(a["paras"])
    first = re.sub(r"^(?:\[\^[^\]]+\])?\[?" + re.escape(a["id"]) + r"\..*?—\s*", "", a["paras"][0], count=1)
    lead_m = re.match(r"^(\[\^[^\]]+\])\[", a["paras"][0])
    if lead_m:   # the article was inserted by an amendment: keep its marker and opening bracket
        first = lead_m.group(1) + "[" + first
    hm = re.match(r"^(?:\[\^[\d.]+\])?\[?" + re.escape(a["id"]) + r"\.\s+(.*?)(?:\.\]?)?\s*\.?—(.*)$", raw)
    heading = hm.group(1).strip().strip("[]").rstrip(".").strip() if hm else None
    if heading and heading.endswith(" etc"):
        heading += "."
    ital = []
    for parts in a["lines"]:
        for k, t in parts:
            if k == "italic" and len(t.strip()) > 3: ital.append(t.strip())
    refs = sorted(set(re.findall(r"\[\^(\d+)\.(\d+|\*+)\]", raw)), key=lambda r: (int(r[0]), r[1].isdigit(), int(r[1]) if r[1].isdigit() else len(r[1])))
    notes = [{"ref": f"{p}.{n}", "printedPage": int(p), "mark": n, "pendingAmendment": not n.isdigit(), "text": footnotes.get(int(p), {}).get(n)} for p, n in refs]
    arts.append({"id": a["id"], "part": part, "group": group, "heading": heading,
                 "omitted": bool(re.search(r"—\s*Omitted by", raw)),
                 "printedPages": a["printedPages"], "pdfPages": a["pdfPages"],
                 "paragraphs": a["paras"], "body": [first] + a["paras"][1:], "indent": [0] + [0 if x < 125 else 1 if x < 160 else 2 for x in a["xs"][1:]], "italicSpans": ital, "footnotes": notes})

src = {"title": "The Constitution of India [As on 10th September, 2026]", "publisher": "Legislative Department, Ministry of Law and Justice, Government of India",
       "file": "The_Constution_of_India_-_10_sept_2026.pdf", "sha256": sha, "pdfPagesRead": [FIRST, LAST]}
for p in ("II", "III"):
    out = {"source": src, "part": p, "subheadings": [x for x in subs if x["part"] == p], "articles": [a for a in arts if a["part"] == p]}
    json.dump(out, open(f"{OUT}/part{p.lower()}.json", "w"), ensure_ascii=False, indent=1)
    print(p, len(out["articles"]))
