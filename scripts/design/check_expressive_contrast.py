"""Check opaque and decorated gradient text pairs used by the expressive native theme."""
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
palette = json.loads((ROOT/'packages/ui/tokens.json').read_text())['expressive']


def rgb(color): return [int(color[i:i+2], 16)/255 for i in (1, 3, 5)]
def luminance(channels):
    linear = [c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4 for c in channels]
    return sum(a*b for a,b in zip(linear,[0.2126,0.7152,0.0722]))
def ratio(fg, bg):
    a,b = sorted([luminance(rgb(fg)), luminance(rgb(bg))])
    return (b+0.05)/(a+0.05)
def blend(base, overlay, opacity):
    return '#'+''.join(f'{round((a*(1-opacity)+b*opacity)*255):02X}' for a,b in zip(rgb(base),rgb(overlay)))

pairs = []
for bg in ['#FFF9EF','#E6F5F3','#F4EBDD','#FFFCF6','#E1EFEB','#FFE8D8','#DFEEE5','#FBE9C5']:
    for fg in ['#132A20','#52675A',palette['forest']]: pairs.append((fg,bg,4.5,'body and secondary text'))
    pairs.append((palette['control'],bg,3,'interactive borders/icons'))
for fg,bg in [(palette['goldInk'],palette['gold']),('#703B2A',palette['peach']),(palette['coral'],palette['peach'])]: pairs.append((fg,bg,4.5,'warm accents'))
for bg in ['#073F39','#086859','#135B52','#075B61','#974B38','#643127','#356958','#204B42','#435F74','#2A4050']:
    for fg in ['#FFFFFF',palette['onDarkMuted']]: pairs.append((fg,bg,4.5,'gradient endpoint'))
    pairs.append((palette['onDarkMuted'],blend(bg,'#FFFFFF',0.1),4.5,'art ring/text overlap'))
for bg in ['#073F39','#086859','#135B52']:
    for fg in [palette['gold'],'#FFFFFF']: pairs.append((fg,bg,4.5,'hero title and accent'))
for bg in ['#D4E4DA','#FFFFFF']: pairs.append((palette['emerald'],bg,3,'progress and icons'))
rows=[{'foreground':fg,'background':bg,'ratio':round(ratio(fg,bg),2),'threshold':limit,'purpose':purpose,'pass':ratio(fg,bg)>=limit} for fg,bg,limit,purpose in pairs]
report={'checkedAt':datetime.now(timezone.utc).isoformat(),'pairs':rows,'checksPass':all(x['pass'] for x in rows),'scope':'Actual solid theme colors plus gradient endpoints and 10% white art overlays; screenshot/device reading still required'}
(ROOT/'docs/review/expo/expressive-contrast.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'pairs':len(rows),'checksPass':report['checksPass'],'failures':[x for x in rows if not x['pass']]}))
raise SystemExit(0 if report['checksPass'] else 1)
