"""Verify that each requested root project can be separated without parent imports."""
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
errors=[]
projects=[]
for name in ['customer','admin','backend']:
    base=ROOT/name
    package=json.loads((base/'package.json').read_text())
    for expected in ['package.json','pnpm-lock.yaml','README.md','tsconfig.json']:
        if not (base/expected).is_file(): errors.append(f'{name}: missing {expected}')
    files=list((base/'src').rglob('*.ts'))+list((base/'src').rglob('*.tsx'))
    files += [base/'App.tsx',base/'index.ts'] if name != 'backend' else []
    imports=0
    for file in files:
        code=file.read_text()
        for target in re.findall(r'(?:from\s*|require\()\s*[\'"]([^\'"]+)[\'"]',code):
            if target.startswith('.'):
                imports+=1
                if not (file.parent/target).resolve().is_relative_to(base): errors.append(f'{file.relative_to(ROOT)} escapes project: {target}')
            else:
                module='/'.join(target.split('/')[:2]) if target.startswith('@') else target.split('/')[0]
                if module not in package.get('dependencies',{}) and not module.startswith('node:'):
                    errors.append(f'{file.relative_to(ROOT)} undeclared dependency: {module}')
    projects.append({'name':name,'localImportsChecked':imports,'package':package['name'],'separateLockfile':True})

for relative,original in [('assets/icon.jpg','02_التصميم_والهوية/atta_app_icon.jpg'),('assets/intro.mp4','02_التصميم_والهوية/ataa_intro.mp4'),('assets/NotoSansArabic.ttf','docs/design/assets/fonts/NotoSansArabic.ttf'),('src/tokens.json','packages/ui/tokens.json')]:
    expected=hashlib.sha256((ROOT/original).read_bytes()).hexdigest()
    for name in ['customer','admin']:
        if hashlib.sha256((ROOT/name/relative).read_bytes()).hexdigest()!=expected: errors.append(f'{name}/{relative}: snapshot drift')
if (ROOT/'customer/src/ui.tsx').read_bytes()!=(ROOT/'admin/src/ui.tsx').read_bytes(): errors.append('Shared preview UI snapshot drift')

identities=[json.loads((ROOT/name/'app.json').read_text())['expo'] for name in ['customer','admin']]
assert len({c['slug'] for c in identities})==2
assert len({c['scheme'] for c in identities})==2
assert len({c['android']['package'] for c in identities})==2
for app,name in zip(identities,['customer','admin']):
    if not app['extra']['previewOnly']: errors.append(f'{name}: missing preview marker')

report={'date':datetime.now(timezone.utc).date().isoformat(),'projects':projects,'identities':identities,'errors':errors,'checksPass':not errors,
        'scope':'Standalone manifests, local imports and shared design/asset snapshots; does not verify APK/device or backend security'}
(ROOT/'docs/review/expo/structure-checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'projects':len(projects),'checksPass':not errors,'errors':errors},ensure_ascii=False))
raise SystemExit(1 if errors else 0)
