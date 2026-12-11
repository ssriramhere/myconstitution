# My Constitution

Indian reasoning for the Indian Constitution. https://myconstitution.app

A civic site that lets any citizen read, understand and reason about the Constitution of India with the methods of Nyāya and Mīmāṃsā. The site takes no position on what the Constitution ought to say.

## What is here

- **Read:** the whole Constitution as printed in the official edition: the Preamble, every Part with its Chapters and sub-headings, all 504 printed articles (in force and omitted), and the twelve Schedules. Each article page shows the printed text with the edition's own footnotes and its notes on amendments not yet in force.
- **Reason:** worked examples that apply a provision to a situation, step by step.
- **Audit:** findings from reading the text with the classical theory of faulty reasoning. Every rule of the audit comes from a classical text (see `docs/audit-rulebook.md`).
- **Method:** the ontology of terms (Nyāya, Mīmāṃsā, Navya-Nyāya), each with its source.

English only for now. Hindi and Tamil are planned.

## Source of the text

*The Constitution of India [As on 10th September, 2026]*, Legislative Department, Ministry of Law and Justice, Government of India. `scripts/extract_constitution.py` produces `data/coi-2026-09-10/constitution.json` from that PDF alone. The PDF is not stored in the repository; `data/coi-2026-09-10/README.md` gives its SHA-256 so anyone can check they have the same file.

## Independence

The audit is run blind. Its rules are written and frozen with a date before the run, and the results are frozen before they are compared with any other project's findings, including Leanvidhan's. No text or finding from another project is used on the site.

## Documents

- `docs/audit-rulebook.md`: the audit's rules, each with its classical source, translation and test (draft, not yet frozen)
- `docs/sample-audit-article-22.md`: the method worked through on one article

## Run

    npm install
    npm run dev

To rebuild the text from the PDF:

    pip install pymupdf
    python3 scripts/extract_constitution.py PATH/TO/PDF data/coi-2026-09-10/constitution.json

## Content

- `data/coi-2026-09-10/constitution.json`: the extracted text (generated; do not edit by hand)
- `content/articles/<id>.json`: deeper analysis of an article (three questions, worked examples)
- `content/findings.json`: audit findings (empty until the blind run is frozen)
- `content/reason.json`: worked examples
- `content/ontology.json`: terms and their classical sources

Content that has not been reviewed shows a draft banner.
