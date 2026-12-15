import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit
from profiles import github, leetcode


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        source = parse_qs(urlsplit(self.path).query).get("source", ["leetcode"])[0]
        try:
            payload = {"github": github, "leetcode": leetcode}[source]()
            self.send_response(200)
            self.send_header("Cache-Control", "public, max-age=900, s-maxage=3600, stale-while-revalidate=86400")
        except Exception:
            payload = {"error": "Activity unavailable"}
            self.send_response(503)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode())
