import subprocess
import tempfile
import unittest
from pathlib import Path
from scan_secrets import scan


class SecretScanTests(unittest.TestCase):
    def test_blocks_private_material_without_echoing_values(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            subprocess.run(['git','init','-q'],cwd=root,check=True)
            (root/'token.txt').write_text('gh'+'p_'+'a'*36)
            (root/'google-services.json').write_text('{}')
            (root/'key.txt').write_text('-----BEGIN '+'PRIVATE KEY-----')
            (root/'.env.example').write_text('EXPO_PUBLIC_ENABLE_PUSH=false\n')
            rows=scan(root)
            self.assertEqual({r['rule'] for r in rows},{'github_token','credential_file','private_key'})
            self.assertTrue(all(set(r)=={'file','rule'} for r in rows))


if __name__=='__main__': unittest.main()
