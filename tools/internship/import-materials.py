"""Copy the player-facing pictures out of the course's case-set archive into art/.

Usage: python3 -I tools/internship/import-materials.py <Xiwei_20_Case_Sets.zip> art

Takes, for each case, the field evidence (Shared/Field.svg) and the two result charts (A/ and
B/14_Result.svg); crops the prop catalog (Props.png, four across and five down, M01 to T10 in
reading order) into one picture per case; and scales the village concept art (Harbor.png). The
Director folder (scripts and decision routes) is for teachers and is never read. The case number
printed at the top of every chart is removed, because the game names a case only at its closing
meeting. Every SVG is checked to hold nothing but shapes and text before it is written.
"""
import io, re, sys, zipfile
from pathlib import Path
from PIL import Image

CASES = [f'M{k:02d}' for k in range(1, 11)] + [f'T{k:02d}' for k in range(1, 11)]
ALLOWED = {'svg', 'title', 'rect', 'circle', 'text'}


def clean_svg(raw, case):
    text = raw.decode('utf-8')
    tags = set(re.findall(r'<([a-zA-Z][\w:-]*)', text))
    if not tags <= ALLOWED or re.search(r'\son\w+\s*=|href|javascript:', text, re.I):
        raise SystemExit(f'{case}: unexpected content in an SVG: {sorted(tags - ALLOWED)}')
    text = re.sub(re.escape(case) + r'\s*/\s*', '', text)
    if case in text:
        raise SystemExit(f'{case}: the case number is still printed in a chart')
    return text


def main(archive, out):
    out = Path(out)
    with zipfile.ZipFile(archive) as z:
        names = set(z.namelist())
        for case in CASES:
            d = out / 'cases' / case
            d.mkdir(parents=True, exist_ok=True)
            for src, dst in [('Shared/Field.svg', 'field.svg'), ('A/14_Result.svg', 'result-A.svg'), ('B/14_Result.svg', 'result-B.svg')]:
                name = f'{case}/{src}'
                if name not in names:
                    raise SystemExit(f'missing {name}')
                (d / dst).write_text(clean_svg(z.read(name), case), encoding='utf-8')
        props = Image.open(io.BytesIO(z.read('Props.png'))).convert('RGB')
        w, h = props.size
        for k, case in enumerate(CASES):
            col, row = k % 4, k // 4
            inset = 8  # keep the edges of the neighboring drawings out of each tile
            tile = props.crop((round(col * w / 4) + inset, round(row * h / 5) + inset, round((col + 1) * w / 4) - inset, round((row + 1) * h / 5) - inset))
            tile.save(out / 'cases' / case / 'prop.jpg', quality=84, optimize=True)
        harbor = Image.open(io.BytesIO(z.read('Harbor.png'))).convert('RGB')
        harbor.resize((1400, round(1400 * harbor.size[1] / harbor.size[0])), Image.LANCZOS).save(out / 'harbor.jpg', quality=82, optimize=True)
    print(f'{len(CASES)} cases written to {out}')


if __name__ == '__main__':
    main(*sys.argv[1:3])
