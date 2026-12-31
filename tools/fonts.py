"""Cuts the fonts down to the letters this site uses. Run it again after changing words.
python3 tools/fonts.py <folder with the @fontsource packages>   (needs: pip install fonttools brotli)"""
import json, os, subprocess, sys
S = sys.argv[1]; words = "".join(v["hi"] for v in json.load(open("src/data/words.json", encoding="utf8")).values())
hindi = "U+0900-097F,U+200C,U+200D"; used = ",".join(f"U+{ord(c):04X}" for c in sorted(set(words)) if 0x900 <= ord(c) <= 0x97F or ord(c) in (0x200C, 0x200D)); latin = "U+0020-007E,U+00A0,U+00D7,U+2013,U+2014,U+2018-201D,U+2026"
for fam, w in (("tiro-devanagari-hindi", 400), ("hind", 400), ("hind", 600)):
    for sub, codes in (("latin", latin), ("devanagari", hindi if (fam, w) == ("none", 0) else used)):
        src = f"{S}/{fam}/files/{fam}-{sub}-{w}-normal.woff2"; out = f"src/fonts/{fam.split('-')[0]}-{'hi' if sub != 'latin' else 'en'}-{w}.woff2"
        subprocess.run(["pyftsubset", src, f"--unicodes={codes}", "--flavor=woff2", "--layout-features=*", "--no-hinting", f"--output-file={out}"], check=True); print(out, os.path.getsize(out) // 1024, "KB")
