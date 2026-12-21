"""Flag hard-to-see web gesture markers in the same screenshots used for visual QA.

Run after capture-postures. This is an image regression heuristic, never an OS or
accessibility threshold. A flagged crop needs visual review, especially on photos.
"""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageStat


def read(file):
    return json.loads(file.read_text(encoding='utf-8'))


def probe(img, logical_width):
    # The 108 × 4 logical marker sits 8 from the bottom in os7-components.css.
    # Android's half-rail offset keeps the center on the application window.
    width, height = img.size
    unit = width / logical_width
    center, half_span = width // 2, round(unit * 36)
    def gray(distance):
        y = int(height - unit * distance)
        return ImageStat.Stat(img.crop((center-half_span, y, center+half_span, y+1)).convert('L')).median[0]
    fg = (gray(9) + gray(10)) / 2
    bg = (gray(5) + gray(16)) / 2
    return [fg, bg, round(abs(fg-bg))]


def audit(archive, run):
    folder = archive / run
    meta = read(folder / 'cases.json')
    profiles = [c for c in meta['profiles'] if c['os'] in ('android','harmony')]
    if not profiles or not meta['ledger']:
        raise ValueError('empty capture set')
    results = []
    # A vehicle run retains the whole navigation ledger, but only recaptures car-0.
    records = [r for r in meta['ledger'] if archive.parent.name != 'vehicles' or r['key'] == 'car-0']
    if not records:
        raise ValueError('empty selection')
    for record in records:
        group = folder / record['key']
        checks = read(group / 'checks.json')
        for c in profiles:
            key = c['id']
            if not checks[key]['inset'][2]:
                continue
            with Image.open(group / (key+'.jpg')) as img:
                if abs(img.width*c['height']/c['width'] - img.height) > 5:
                    raise ValueError((group, key, 'wrong profile'))
                results.append([record['key'], key, *probe(img,c['width'])])
    if not results:
        raise ValueError('no gesture markers expected')
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--runs', nargs='+', default=['after', 'webkit', 'dark', 'rotated'])
    parser.add_argument('--threshold', type=int, default=55)
    parser.add_argument('--strict', action='store_true')
    args = parser.parse_args()
    output = {'threshold': args.threshold, 'columns': ['state', 'window', 'gray', 'surrounding', 'difference'], 'runs': {}}
    issues = 0
    count = 0
    for prefix in ('', 'vehicles/m6', 'vehicles/ultra'):
        folder = args.archive / prefix
        if prefix and not folder.is_dir():
            continue
        for run in args.runs:
            rows = audit(folder,run)
            name = str(Path(prefix) / run)
            flagged = [r for r in rows if r[-1] < args.threshold]
            print(name, len(rows), 'review', len(flagged), flagged[:4], flush=True)
            output['runs'][name] = {'count': len(rows), 'minimum': min(r[-1] for r in rows), 'review': flagged}
            count += len(rows)
            issues += len(flagged)
    (args.archive / 'gesture-review.json').write_text(json.dumps(output,indent=2) + '\n',encoding='utf-8')
    print(count,'screens,',issues,'flagged')
    if args.strict and issues:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
