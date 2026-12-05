"""Verify P2 document links, source preservation, fixtures, tokens and design evidence."""
import hashlib
import json
import re
import os
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/review/p2'
errors = []
links = 0
files = []
for directory, dirs, names in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in {'.git', 'node_modules', '.expo', 'dist', 'coverage', '__pycache__'}]
    files.extend(Path(directory) / name for name in names)
markdown = [p for p in files if p.suffix == '.md']
for path in markdown:
    content = path.read_text(encoding='utf-8')
    if '\ufffd' in content:
        errors.append(f'Invalid replacement character: {path.relative_to(ROOT)}')
    for target in re.findall(r'\[[^\]]*\]\(([^)]+)\)', content):
        target = target.split('#')[0].split(' "')[0].strip('<>')
        if not target or re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', target):
            continue
        links += 1
        if not (path.parent / unquote(target)).exists():
            errors.append(f'Broken link in {path.relative_to(ROOT)}: {target}')

json_files = [p for p in files if p.suffix == '.json']
for path in json_files:
    json.loads(path.read_text())

inventory = json.loads((OUT / 'source-inventory.json').read_text())
preserve = [row for row in inventory['files'] if row['path'].startswith(('01_', '02_', '03_', '04_', '05_'))]
for row in preserve:
    if hashlib.sha256((ROOT / row['path']).read_bytes()).hexdigest() != row['sha256']:
        errors.append('Original changed: ' + row['path'])

screens = json.loads((ROOT / 'docs/design/prototype/screens.json').read_text())
js = (ROOT / 'docs/design/prototype/prototype.js').read_text()
spec = (ROOT / 'docs/design/SCREEN_SPEC.md').read_text()
known_ac = set(re.findall(r'AC-\d+', (ROOT / 'docs/ACCEPTANCE_SCENARIOS.md').read_text()))
assert len({s['id'] for s in screens}) == len(screens)
for screen in screens:
    if f"case '{screen['id']}':" not in js or screen['id'] not in spec:
        errors.append('Missing route implementation/spec: ' + screen['id'])
    if not set(screen['ac']).issubset(known_ac):
        errors.append('Unknown acceptance ID: ' + screen['id'])

fixtures = json.loads((ROOT / 'docs/design/prototype/fixtures.json').read_text())
assert fixtures['synthetic'] is True
for c in fixtures['campaigns']:
    target, confirmed = int(c['target']), int(c['confirmed'])
    assert int(c['remaining']) == max(target-confirmed, 0)
    assert int(c['surplus']) == max(confirmed-target, 0)

tokens = json.loads((ROOT / 'packages/ui/tokens.json').read_text())
colors = tokens['color']
css = (ROOT / 'docs/design/prototype/tokens.css').read_text()
for name, value in colors.items():
    if f'--{name}: {value};' not in css:
        errors.append('Generated token drift: ' + name)


def luminance(hex_color):
    values = [int(hex_color[i:i+2], 16)/255 for i in (1,3,5)]
    values = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in values]
    return sum(v*w for v,w in zip(values, [.2126,.7152,.0722]))


def contrast(fg, bg):
    a,b = sorted([luminance(fg),luminance(bg)])
    return (b+.05)/(a+.05)


pairs=[]
for bg in ['bg-canvas','bg-surface','bg-subtle']:
    for fg, threshold in [('fg-primary',7),('fg-secondary',4.5),('fg-muted',4.5),('border-control',3),('accent',4.5),('error',4.5),('warning',4.5)]:
        pairs.append((fg,bg,threshold))
pairs += [('accent-fg','accent',4.5),('accent-fg','accent-pressed',4.5),('fg-secondary','bg-subtle',4.5),('error','error-bg',4.5),('warning','warning-bg',4.5)]
contrast_rows=[]
for fg,bg,threshold in pairs:
    ratio=contrast(colors[fg],colors[bg])
    contrast_rows.append({'foreground':fg,'background':bg,'fg':colors[fg],'bg':colors[bg],'ratio':round(ratio,2),'threshold':threshold,'pass':ratio>=threshold})
    if ratio < threshold:
        errors.append(f'Contrast below threshold: {fg} on {bg}')
(ROOT / 'docs/review/expo/contrast.json').write_text(json.dumps({'scope':'P2 static opaque token pairs, standard WCAG relative luminance; not photographic or native overlay contrast','pairs':contrast_rows,'checksPass':all(r['pass'] for r in contrast_rows)},indent=2))

font = ROOT / 'docs/design/assets/fonts/NotoSansArabic.ttf'
report={'date':datetime.now(timezone.utc).date().isoformat(), 'timezone':'UTC','scope':'Current repository documentation, P2 source preservation and static tokens; not runtime product security',
        'baselineFiles':len(inventory['files']),'markdownFiles':len(markdown),'jsonFiles':len(json_files),
        'localLinks':links,'screens':len(screens),'originalFilesPreserved':len(preserve),'contrastPairs':len(pairs),
        'font':{'source':'https://github.com/google/fonts/tree/main/ofl/notosansarabic','bytes':font.stat().st_size,'sha256':hashlib.sha256(font.read_bytes()).hexdigest(),'license':'SIL Open Font License 1.1'},
        'errors':errors,'checksPass':not errors}
(ROOT / 'docs/review/expo/document-checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
raise SystemExit(1 if errors else 0)
