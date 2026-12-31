# Before a real clinic uses this
1. **A doctor reads and approves every medical line** in `tools/words.py`, in both languages.
2. Real names, photographs, medical council numbers, and the clinic's registration under the ART Act 2021. Keep the notice under the PCPNDT Act.
3. The clinic's own success figures, counted as births, with the year and the number of transfers. Until then keep the UK figures and their label.
4. Real prices in `src/domain/clinic.js`.
5. The label journey must match what the lab really does. If one person signs, the site must not say two.
6. Questions need a safe home: a server in India, access for named staff only, and a privacy notice under the DPDP Act 2023. Today `src/home.js` keeps them in the visitor's browser.
7. The desk needs a login.
8. A native Hindi reader checks the Hindi.
9. Set `IS_DEMO` to false, remove the concept line and the `noindex` line.
