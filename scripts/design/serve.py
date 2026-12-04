"""Serve the local P2 review artifacts without exposing Git or workspace files."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]


class ReviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == '/':
            self.send_response(302)
            self.send_header('Location', '/docs/design/prototype/')
            self.end_headers()
            return
        resolved = (ROOT / path.lstrip('/')).resolve()
        allowed = [ROOT / 'docs/design', ROOT / 'packages/ui', ROOT / '02_التصميم_والهوية']
        if not any(resolved.is_relative_to(base) for base in allowed):
            self.send_error(404)
            return
        super().do_GET()

    def list_directory(self, path):
        self.send_error(404)
        return None


if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', 3000), ReviewHandler).serve_forever()
