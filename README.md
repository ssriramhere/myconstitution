# My Constitution

Indian reasoning for the Indian Constitution. https://myconstitution.app A civic site that lets any citizen read, understand and reason about the Constitution of India with Nyāya and Mīmāṃsā.

Phase 1: Part III (Fundamental Rights), English.

## Run

    npm install
    npm run dev

## Content

All content lives in `content/` as JSON and is rendered statically:

- `part3.json`: Part III article list and status
- `articles/<id>.json`: article pages (three questions, worked examples)
- `pages.json`: page-by-page view of the printed text, with margin notes
- `findings.json`: audit findings
- `reason.json`: worked-example index
- `ontology.json`: the five-layer ontology and classical citations

Every file carries a `reviewed` flag; unreviewed content shows a draft banner.
The constitutional text is to be re-extracted from the official 2026 edition before launch.
