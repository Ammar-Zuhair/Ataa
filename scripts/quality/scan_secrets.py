"""Scan tracked and non-ignored project files without printing matched secret values."""
import re
import subprocess
import sys
from pathlib import Path

PATTERNS = [
    ('private_key', re.compile(rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----')),
    ('github_token', re.compile(rb'\bgh[pousr]_[A-Za-z0-9]{36,}\b')),
    ('github_fine_grained', re.compile(rb'github_pat_[A-Za-z0-9_]{60,}')),
    ('aws_access_key', re.compile(rb'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b')),
    ('google_api_key', re.compile(rb'\bAIza[0-9A-Za-z_-]{35}\b')),
    ('supabase_secret', re.compile(rb'\bsb_secret_[A-Za-z0-9_-]{20,}\b')),
    ('service_role_jwt', re.compile(rb'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}')),
]
BANNED_NAMES = {'google-services.json', 'GoogleService-Info.plist', 'credentials.json', '.env', '.env.local', '.env.production'}


def scan(root):
    files = subprocess.check_output(['git','ls-files','-z','--cached','--others','--exclude-standard'],cwd=root).decode().split('\0')
    findings=[]
    for filename in sorted(set(files)-{''}):
        path=root/filename
        if not path.is_file() or path.is_symlink(): continue
        if path.name in BANNED_NAMES or (path.name.startswith('.env.') and path.name != '.env.example') or path.suffix in {'.jks','.keystore','.p12','.pfx'}:
            findings.append({'file':filename,'rule':'credential_file'}); continue
        if path.stat().st_size > 2*1024*1024: continue
        content=path.read_bytes()
        if b'\0' in content: continue
        for name,pattern in PATTERNS:
            if pattern.search(content): findings.append({'file':filename,'rule':name})
    return findings


if __name__ == '__main__':
    import json
    root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
    findings=scan(root)
    print(json.dumps({'checksPass':not findings,'findings':findings}))
    raise SystemExit(1 if findings else 0)
