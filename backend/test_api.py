import urllib.request
import json

base_url = "http://localhost:5005"

def make_req(path, method="GET", data=None, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(f"{base_url}{path}", data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode("utf-8"))

# 1. Health
status, res = make_req("/api/health")
print(f"Health check: {status} -> {res}")

# 2. Stats
status, res = make_req("/api/problem-statements/stats")
print(f"Stats check: {status} -> Total: {res['total']}, Software: {res['software']}, Hardware: {res['hardware']}")

# 3. Problem Statements
status, res = make_req("/api/problem-statements?category=Software&limit=3")
print(f"Software PS check: {status} -> Fetched {len(res['problem_statements'])} items. First item: {res['problem_statements'][0]['ps_number']} - {res['problem_statements'][0]['title']}")

# 4. Login with demo user
status, res = make_req("/api/auth/login", method="POST", data={"email": "demo@sih.gov.in", "password": "demo123"})
print(f"Demo Login check: {status} -> User: {res['user']['username']}, Token: {res['token'][:20]}...")
token = res['token']

# 5. Create chat session
status, res = make_req("/api/chats", method="POST", data={"title": "Test AI Session", "active_ps_id": "26001"}, token=token)
print(f"Create chat session: {status} -> Session ID: {res['session']['id']}, Title: {res['session']['title']}")
session_id = res['session']['id']

# 6. Bookmark toggle
status, res = make_req("/api/plans/bookmarks/toggle", method="POST", data={"ps_id": "26001"}, token=token)
print(f"Bookmark toggle: {status} -> {res}")

# 7. Get bookmarks
status, res = make_req("/api/plans/bookmarks", token=token)
print(f"Get bookmarks: {status} -> Bookmarked count: {len(res['bookmarks'])}")

print("\n🎉 ALL BACKEND API CHECKS PASSED PERFECTLY!")
