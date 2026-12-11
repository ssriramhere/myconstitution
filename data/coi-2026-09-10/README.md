# Constitution of India, as on 10 September 2026

Source: *The Constitution of India [As on 10th September, 2026]*, Legislative Department, Ministry of Law and Justice, Government of India (legislative.gov.in). The PDF (402 pages) is not stored here.

- File: `The_Constution_of_India_-_10_sept_2026.pdf`
- SHA-256: `c2e0f5f7a670d362038190d6792a688a37c25b3918b62f924cb7fe7444ae2608`

`constitution.json` is produced from that file alone by `scripts/extract_constitution.py`. It holds the Preamble, every Part (with its Chapters and sub-headings), all 504 printed articles (in force and omitted) and the twelve Schedules. The Appendices are not part of the Constitution and are left out.

Each article keeps its printed heading, its paragraphs and their indentation, the printed page numbers, the edition's footnotes and the runs it prints in italics. Footnote markers stay in the text as `[^PDFPAGE.MARK]`: a number for an ordinary footnote, asterisks for the edition's own notes (for example, amendments not yet in force in Article 22). `pageNotes` keeps every note on every page, whether or not a marker for it was found.

Check: every word on the pages read (PDF pages 32–381) appears in the output except the running page headers, the First Schedule's column labels and the footnote marker numbers, which are kept as markers.

Known layout limits: the First Schedule is rebuilt as a two-column table; a few rows of the Fourth Schedule's table run together where the edition stacks several footnote markers.
