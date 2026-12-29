"""Resume extraction, editable facts and revision management."""
import base64
import json
import re
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from pypdf import PdfReader

KEY = "portfolio:active-resume:v1"
LIMIT = 2_000_000
FIELDS = ("cgpa", "profile", "education", "skills", "experience", "projects", "achievements", "certifications", "notes")
HEADINGS = {
    "profile": "summary|profile|professional summary|objective",
    "education": "education|academic qualifications",
    "skills": "technical skills|skills|technologies",
    "experience": "experience|work experience|professional experience|internships",
    "projects": "projects|selected projects|personal projects|technical projects",
    "achievements": "achievements(?: and leadership)?|awards(?: and honors)?|accomplishments",
    "certifications": "certifications|certificates",
}
GRADE = re.compile(r"(?i)\b(?:cgpa|cumulative gpa)\s*[:=-]?\s*(\d{1,2}(?:\.\d+)?)\b|\b(\d{1,2}(?:\.\d+)?)\s+cgpa\b")


def extract(pdf):
    if not pdf.startswith(b"%PDF-") or len(pdf) > LIMIT:
        raise ValueError("Choose a PDF of up to 2 MB.")
    reader = PdfReader(BytesIO(pdf))
    if reader.is_encrypted or len(reader.pages) > 30:
        raise ValueError("Choose an unlocked PDF of up to 30 pages.")
    text = "\n".join(page.extract_text() or "" for page in reader.pages).strip()
    if not text or len(text) > 100000:
        raise ValueError("Choose a text-based resume PDF.")
    return text


def parse(text):
    fields = dict.fromkeys(FIELDS, "")
    section = "profile"
    grades = set()
    for raw in text.splitlines():
        line = raw.strip().replace("\x7f", "•")
        if not line:
            continue
        heading = line.lower().rstrip(":").replace("&", "and")
        match = next((key for key, pattern in HEADINGS.items() if re.fullmatch(pattern, heading)), None)
        if match:
            section = match
            continue
        for grade in GRADE.finditer(line):
            grades.add(grade[1] or grade[2])
        line = GRADE.sub("[CGPA]", line)
        fields[section] += line + "\n"
    fields = {k: v.strip() for k, v in fields.items()}
    if len(grades) == 1:
        fields["cgpa"] = grades.pop()
    fields["projects"] = re.sub(r"\n(?=[A-Z][^\n]{1,75}(?:: | \())", "\n\n", fields["projects"])
    fields["achievements"] = re.sub(r"\n(?=[•*-] )", "\n\n", fields["achievements"])
    return fields


def merge(current, incoming):
    result = {k: incoming[k] or current[k] for k in FIELDS}
    for key in ("projects", "achievements", "certifications"):
        entries = {}
        for value in (current[key], incoming[key]):
            for entry in re.split(r"\n\s*\n", value.strip()):
                if not entry:
                    continue
                name = re.split(r": | \(| \| ", entry, maxsplit=1)[0] if key == "projects" else entry
                identity = " ".join(name.casefold().split())
                entries[identity] = entry
        result[key] = "\n\n".join(entries.values())
    return result


def validate(fields):
    if not isinstance(fields, dict) or any(not isinstance(fields.get(k), str) for k in FIELDS):
        raise ValueError("Missing profile fields.")
    values = {k: fields[k].strip() for k in FIELDS}
    if sum(map(len, values.values())) > 180000:
        raise ValueError("Profile too large.")
    if values["cgpa"] and not re.fullmatch(r"(?:[0-9](?:\.\d{1,3})?|10(?:\.0+)?)", values["cgpa"]):
        raise ValueError("Enter a CGPA between 0 and 10.")
    return values


def chunks(fields):
    grade = fields["cgpa"]
    text = "\n".join(k.upper() + "\n" + value for k, value in fields.items() if value)
    text = GRADE.sub("[CGPA]", text).replace("[CGPA]", "CGPA " + grade if grade else "CGPA unavailable")
    return [text[i:i+1200] for i in range(0, len(text), 1000)]


def load(redis):
    raw = redis("GET", KEY)
    if raw:
        record = json.loads(raw)
        if "fields" in record:
            return record
        pdf = base64.b64decode(record["pdf"])
    else:
        pdf = (Path(__file__).parent / "public/resume.pdf").read_bytes()
    return {"pdf": base64.b64encode(pdf).decode(), "fields": parse(extract(pdf)),
            "revision": "legacy" if raw else "initial", "date": "Original resume", "history": []}


def summary(record):
    return {k: record[k] for k in ("revision", "date", "fields", "history")}


def previous(redis, current, revision):
    if not any(row["revision"] == revision for row in current["history"]):
        raise ValueError("Version unavailable. Reload the page.")
    return json.loads(redis("GET", KEY + ":" + revision))


# Archive the exact previous value and promote the new one in a single Redis operation.
SAVE = """
local old = redis.call('GET', KEYS[1])
local revision = 'initial'
if old then revision = cjson.decode(old).revision or 'legacy' end
if revision ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[2], ARGV[3] ~= '' and ARGV[3] or old)
redis.call('SET', KEYS[1], ARGV[2])
if KEYS[3] then redis.call('DEL', KEYS[3]) end
return 1
"""


def save(redis, current, expected, fields, pdf):
    if current["revision"] != expected:
        return None
    history = [{k: current[k] for k in ("date", "revision")}] + current["history"]
    record = {"revision": uuid4().hex, "date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
              "fields": validate(fields), "pdf": pdf, "history": history[:10]}
    keys = [KEY, KEY + ":" + expected]
    if len(history) > 10:
        keys.append(KEY + ":" + history[-1]["revision"])
    initial = json.dumps(current) if expected in ("initial", "legacy") else ""
    if redis("EVAL", SAVE, len(keys), *keys, expected, json.dumps(record), initial):
        return summary(record)
    return None
