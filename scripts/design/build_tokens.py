"""Compile the P2 review stylesheet from the shared Android design tokens."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
tokens = json.loads((ROOT / 'packages/ui/tokens.json').read_text())
rows = [f'  --{name}: {value};' for name, value in tokens['color'].items()]
rows += [f'  --touch-target: {tokens["layout"]["touchTarget"]}px;',
         f'  --press-ms: {tokens["motion"]["pressMs"]}ms;']
(ROOT / 'docs/design/prototype/tokens.css').write_text(':root {\n' + '\n'.join(rows) + '\n}\n')
