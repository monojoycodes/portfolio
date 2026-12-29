import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from urllib.request import Request, urlopen

USERNAME = "monojoycodes"
QUERY = """
query($username: String!) {
  matchedUser(username: $username) {
    submitStats { acSubmissionNum { difficulty count } }
    userCalendar {
      streak
      totalActiveDays
      submissionCalendar
    }
  }
}
"""



URLS = {
    "GitHub": "https://github.com/monojoycodes",
    "LeetCode": "https://leetcode.com/u/monojoycodes/",
    "Codolio": "https://codolio.com/profile/monojoycodes",
}


def fetch(url, body=None):
    req = Request(url, data=json.dumps(body).encode() if body else None,
                  headers={"User-Agent": "MonojoyPortfolio/1.0", "Content-Type": "application/json",
                           "Referer": URLS["LeetCode"] if body else url})
    with urlopen(req, timeout=5) as response:
        return response.read().decode()


def leetcode():
    result = json.loads(fetch("https://leetcode.com/graphql", {"query": QUERY, "variables": {"username": USERNAME}}))
    user = result["data"]["matchedUser"]
    cal = user["userCalendar"]
    solved = {row["difficulty"]: row["count"] for row in user["submitStats"]["acSubmissionNum"]}
    return {"calendar": json.loads(cal["submissionCalendar"]), "solved": solved,
            "streak": cal["streak"], "totalActiveDays": cal["totalActiveDays"]}


def github_year(year):
    url = f"https://github.com/users/{USERNAME}/contributions?from={year}-01-01&to={year}-12-31"
    html = fetch(url)
    days = re.findall(r'data-date="([0-9-]+)"[^>]*>.*?<tool-tip[^>]*>\s*(No|[\d,]+) contribution', html, re.S)
    days = [(day, count) for day, count in days if day.startswith(f"{year}-")]
    if not days:
        raise ValueError("Missing contribution dates")
    calendar = {str((date.fromisoformat(day)-date(1970,1,1)).days*86400):
                0 if count == "No" else int(count.replace(",", "")) for day, count in days}
    return calendar


def github():
    # monojoycodes joined GitHub in July 2023.
    today = datetime.now(timezone.utc).date()
    calendar = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for year in pool.map(github_year, range(2023, today.year + 1)):
            calendar.update(year)
    return {"calendar": calendar, "contributions": sum(calendar.values())}


def repositories():
    rows = []
    page = 1
    while True:
        batch = json.loads(fetch(f"https://api.github.com/users/{USERNAME}/repos?type=owner&per_page=100&sort=updated&page={page}"))
        if not isinstance(batch, list):
            raise ValueError("GitHub unavailable")
        rows.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return [{"name": row["name"], "url": row["html_url"], "language": row["language"],
             "description": (row["description"] or "")[:180]} for row in rows]


def codolio():
    html = fetch(URLS["Codolio"])
    title = re.search(r'<title>([^<]+)</title>', html)
    if not title or USERNAME not in title[1].lower():
        raise ValueError("Profile unavailable")
    return {"profile": title[1], "url": URLS["Codolio"]}
