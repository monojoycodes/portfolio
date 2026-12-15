import json
import os
import re
from http.server import BaseHTTPRequestHandler
from urllib.request import Request, urlopen


class handler(BaseHTTPRequestHandler):
    def respond(self, status):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps({"sent": status == 200}).encode())

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 18000:
                return self.respond(413)
            fields = json.loads(self.rfile.read(size))
            name, email, message = (fields[key].strip() for key in ("name", "email", "message"))
            if not (0 < len(name) <= 80 and 0 < len(message) <= 3000 and len(email) <= 254
                    and re.fullmatch(r"[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+", email)):
                return self.respond(400)
        except (ValueError, KeyError, AttributeError, TypeError):
            return self.respond(400)
        try:
            body = {"from": os.environ["CONTACT_FROM"], "to": ["24deym@rbunagpur.in"],
                    "subject": "Portfolio inquiry", "reply_to": email,
                    "text": f"{name} <{email}>\n\n{message}"}
            req = Request("https://api.resend.com/emails", data=json.dumps(body).encode(),
                          headers={"Content-Type": "application/json", "User-Agent": "MonojoyPortfolio/1.0",
                                   "Authorization": "Bearer " + os.environ["RESEND_API_KEY"]})
            with urlopen(req, timeout=12) as response:
                if not json.load(response).get("id"):
                    return self.respond(502)
            self.respond(200)
        except Exception:
            self.respond(503)
