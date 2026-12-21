import hashlib
import hmac
import json
import os
import re
import threading
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

from flask import Flask, abort, jsonify, request, send_file, session


ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
DEFAULT_CONTENT_PATH = STATIC / "content" / "default.json"
LOCAL_CONTENT_PATH = ROOT / "data" / "workshop.local.json"
LOCAL_POLL_PATH = ROOT / "data" / "poll.local.json"
CONTENT_KEY = "produktywnosc-ai:workshop:content:v1"
POLL_COUNTS_KEY = "produktywnosc-ai:workshop:poll:counts:v1"
POLL_VOTERS_KEY = "produktywnosc-ai:workshop:poll:voters:v1"
ASK_ENABLED_KEY = "produktywnosc-ai:workshop:ask:enabled:v1"
ASK_DAILY_KEY = "produktywnosc-ai:workshop:ask:daily:{day}:v1"
ASK_VOTER_KEY = "produktywnosc-ai:workshop:ask:voter:{voter}:{slot}:v1"
MAX_CONTENT_BYTES = 300_000
ASK_MAX_QUESTION = 600
ASK_MAX_HISTORY = 6
ASK_MAX_HISTORY_CHARS = 1200

app = Flask(__name__, static_folder=str(STATIC), static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_BYTES
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = bool(os.environ.get("VERCEL"))
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(hours=8)

SESSION_SECRET = os.environ.get("SESSION_SECRET", "")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
IS_VERCEL = bool(os.environ.get("VERCEL"))
ADMIN_ENABLED = bool(ADMIN_PASSWORD) and (bool(SESSION_SECRET) or not IS_VERCEL)
app.secret_key = SESSION_SECRET or hashlib.sha256(b"navi-workshop-local-development-only").hexdigest()
_REDIS_CLIENT = None
_LOCAL_POLL_LOCK = threading.Lock()
_ASK_LOCK = threading.Lock()
_ASK_MEMORY = {"enabled": True, "counters": {}}


def _read_default():
    with DEFAULT_CONTENT_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def _redis_config():
    url = os.environ.get("KV_REST_API_URL") or os.environ.get("UPSTASH_REDIS_REST_URL")
    token = os.environ.get("KV_REST_API_TOKEN") or os.environ.get("UPSTASH_REDIS_REST_TOKEN")
    if url and token:
        return {"kind": "rest", "url": url, "token": token}
    redis_url = os.environ.get("REDIS_URL")
    if redis_url:
        return {"kind": "native", "url": redis_url}
    return None


def _redis_command(*args):
    global _REDIS_CLIENT
    config = _redis_config()
    if not config:
        raise RuntimeError("Nie skonfigurowano trwałego magazynu Redis.")
    if config["kind"] == "native":
        if _REDIS_CLIENT is None:
            import redis
            _REDIS_CLIENT = redis.Redis.from_url(
                config["url"],
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5,
            )
        return _REDIS_CLIENT.execute_command(*args)
    url, token = config["url"], config["token"]
    req = urllib.request.Request(
        url,
        data=json.dumps(list(args), ensure_ascii=False).encode("utf-8"),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=5) as response:
        payload = json.loads(response.read().decode("utf-8"))
    if payload.get("error"):
        raise RuntimeError("Baza danych odrzuciła zapis.")
    return payload.get("result")


def storage_mode():
    if _redis_config():
        return "redis"
    return "local" if not IS_VERCEL else "none"


def load_saved_content():
    mode = storage_mode()
    default = _read_default()
    default_version = int(default.get("contentVersion", 1))
    parsed = None
    if mode == "redis":
        raw = _redis_command("GET", CONTENT_KEY)
        if raw:
            parsed = json.loads(raw)
    elif mode == "local" and LOCAL_CONTENT_PATH.exists():
        with LOCAL_CONTENT_PATH.open(encoding="utf-8") as f:
            parsed = json.load(f)
    if parsed is None:
        return default, mode, False, default_version, default_version, False
    if not isinstance(parsed, dict):
        raise ValueError("Zapisana treść warsztatu nie jest prawidłowym obiektem JSON.")
    try:
        saved_version = int(parsed.get("contentVersion", 0))
    except (TypeError, ValueError):
        saved_version = 0
    # A missing version means the content predates explicit versioning.
    parsed["contentVersion"] = saved_version
    validated = _validate_content(parsed)
    stale = saved_version < default_version
    return validated, mode, stale, saved_version, default_version, True


def load_content():
    mode = storage_mode()
    try:
        content, mode, stale, _, _, exists = load_saved_content()
        if exists and stale:
            # Participants always see the current repository content. The
            # older admin copy remains intact and can be exported before sync.
            return _read_default(), f"{mode}-stale"
        return content, mode
    except Exception:
        app.logger.exception("Nie udało się odczytać zapisanej treści warsztatu")
    return _read_default(), mode


def _merge_validate(default, value, path=""):
    if isinstance(default, dict):
        if not isinstance(value, dict) or set(value) - set(default):
            raise ValueError(f"Nieprawidłowa struktura treści: {path or 'root'}")
        result = {}
        for key, default_value in default.items():
            # Fill newly introduced fields from defaults so saved Redis content
            # remains readable after an admin adds a workshop section or tool.
            incoming = value.get(key, default_value)
            if key == "id" and incoming != default_value:
                raise ValueError("Identyfikatorów ćwiczeń i kategorii nie można zmieniać.")
            result[key] = _merge_validate(default_value, incoming, f"{path}.{key}" if path else key)
        return result
    if isinstance(default, list):
        if not isinstance(value, list):
            raise ValueError(f"Nieprawidłowa lista: {path}")
        if default and isinstance(default[0], dict):
            default_ids = {item.get("id"): item for item in default if isinstance(item, dict) and item.get("id")}
            value_ids = {item.get("id"): item for item in value if isinstance(item, dict) and item.get("id")}
            if len(default_ids) == len(default) and len(value_ids) == len(value):
                if set(value_ids) - set(default_ids):
                    raise ValueError(f"Nieznany element listy: {path}")
                return [
                    _merge_validate(item, value_ids.get(item["id"], item), f"{path}[{item['id']}]")
                    for item in default
                ]
            if len(value) != len(default):
                raise ValueError(f"Nie zmieniaj liczby elementów listy: {path}")
            return [_merge_validate(d, v, f"{path}[{i}]") for i, (d, v) in enumerate(zip(default, value))]
        if len(value) > 80 or not all(isinstance(item, str) for item in value):
            raise ValueError(f"Lista musi zawierać do 80 tekstów: {path}")
        return [item[:12000] for item in value]
    if path == "contentVersion":
        if type(value) is not int or value < 0:
            raise ValueError("Nieprawidłowy numer rewizji.")
        return value
    if isinstance(default, str):
        if not isinstance(value, str):
            raise ValueError(f"Pole musi być tekstem: {path}")
        return value[:12000]
    raise ValueError(f"Nieobsługiwany typ pola: {path}")


def _validate_content(value):
    default = _read_default()
    validated = _merge_validate(default, value)
    encoded = json.dumps(validated, ensure_ascii=False).encode("utf-8")
    if len(encoded) > MAX_CONTENT_BYTES:
        raise ValueError("Treść jest zbyt duża.")
    return validated


def save_content(value):
    default_version = int(_read_default().get("contentVersion", 1))
    try:
        submitted_version = int(value.get("contentVersion", 0))
    except (AttributeError, TypeError, ValueError):
        submitted_version = 0
    if submitted_version < default_version:
        raise ValueError(
            "Edytujesz starszą wersję treści. Najpierw pobierz kopię JSON, "
            "następnie wczytaj treść początkową z repozytorium i zapisz ją. "
            "Własne zmiany ze starszej wersji możesz odtworzyć z kopii."
        )
    validated = _validate_content(value)
    payload = json.dumps(validated, ensure_ascii=False)
    mode = storage_mode()
    if mode == "redis":
        _redis_command("SET", CONTENT_KEY, payload)
    elif mode == "local":
        LOCAL_CONTENT_PATH.parent.mkdir(parents=True, exist_ok=True)
        LOCAL_CONTENT_PATH.write_text(payload, encoding="utf-8")
    else:
        raise RuntimeError("Na hostingu nie ma trwałego magazynu. Podłącz Redis.")
    return validated


def _empty_poll():
    return {"counts": {}, "voters": []}


def _load_local_poll():
    if not LOCAL_POLL_PATH.exists():
        return _empty_poll()
    try:
        with LOCAL_POLL_PATH.open(encoding="utf-8") as f:
            data = json.load(f)
        return {"counts": data.get("counts", {}), "voters": data.get("voters", [])}
    except Exception:
        app.logger.exception("Nie udało się odczytać głosów warsztatu")
        return _empty_poll()


def _save_local_poll(data):
    LOCAL_POLL_PATH.parent.mkdir(parents=True, exist_ok=True)
    LOCAL_POLL_PATH.write_text(json.dumps(data), encoding="utf-8")


def poll_results(voter_id=None):
    mode = storage_mode()
    options = _read_default()["poll"]["options"]
    if mode == "redis":
        counts = _redis_command("HGETALL", POLL_COUNTS_KEY) or {}
        if isinstance(counts, list):
            counts = dict(zip(counts[::2], counts[1::2]))
        total = sum(int(counts.get(option["id"], 0)) for option in options)
        has_voted = bool(voter_id and _redis_command("SISMEMBER", POLL_VOTERS_KEY, voter_id))
    elif mode == "local":
        with _LOCAL_POLL_LOCK:
            data = _load_local_poll()
        counts = data["counts"]
        total = sum(int(counts.get(option["id"], 0)) for option in options)
        has_voted = bool(voter_id and voter_id in data["voters"])
    else:
        raise RuntimeError("Głosowanie wymaga podłączonej bazy Redis.")
    return {"counts": {option["id"]: int(counts.get(option["id"], 0)) for option in options}, "total": total, "has_voted": has_voted}


def cast_poll_vote(voter_id, option_id):
    valid_ids = {option["id"] for option in _read_default()["poll"]["options"]}
    if option_id not in valid_ids:
        raise ValueError("Wybierz jedną z dostępnych odpowiedzi.")
    mode = storage_mode()
    if mode == "redis":
        # One Redis operation prevents a failure between recording the voter and
        # incrementing the result, and also handles simultaneous submissions.
        added = _redis_command("EVAL", """
            if redis.call('SADD', KEYS[1], ARGV[1]) == 0 then return 0 end
            redis.call('HINCRBY', KEYS[2], ARGV[2], 1)
            return 1
        """, 2, POLL_VOTERS_KEY, POLL_COUNTS_KEY, voter_id, option_id)
        if int(added or 0) != 1:
            raise ValueError("Z tej przeglądarki oddano już głos.")
    elif mode == "local":
        with _LOCAL_POLL_LOCK:
            data = _load_local_poll()
            if voter_id in data["voters"]:
                raise ValueError("Z tej przeglądarki oddano już głos.")
            data["voters"].append(voter_id)
            data["counts"][option_id] = int(data["counts"].get(option_id, 0)) + 1
            _save_local_poll(data)
    else:
        raise RuntimeError("Głosowanie wymaga podłączonej bazy Redis.")


def is_admin():
    return ADMIN_ENABLED and session.get("admin") is True


def same_origin_request():
    origin = request.headers.get("Origin")
    if not origin:
        return True
    return urllib.parse.urlsplit(origin).netloc == request.host


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.get("/scorm", strict_slashes=False)
def scorm_course():
    return send_file(ROOT / "scorm" / "dist" / "NAVI-kurs.html")


@app.get("/admin")
def admin_page():
    return app.send_static_file("admin.html")


@app.get("/api/workshop")
def workshop_content():
    content, mode = load_content()
    response = jsonify({"content": content, "storage": mode, "contentVersion": int(_read_default().get("contentVersion", 1))})
    response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/api/admin/status")
def admin_status():
    return jsonify({
        "enabled": ADMIN_ENABLED,
        "admin": is_admin(),
        "storage": storage_mode(),
        "defaultVersion": int(_read_default().get("contentVersion", 1))
    })


@app.post("/api/admin/login")
def admin_login():
    if not ADMIN_ENABLED:
        return jsonify({"message": "Panel wymaga ustawienia ADMIN_PASSWORD i SESSION_SECRET."}), 403
    if not same_origin_request():
        abort(403)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"message": "Oczekiwano obiektu JSON."}), 400
    submitted = str(payload.get("password", ""))
    if hmac.compare_digest(submitted, ADMIN_PASSWORD):
        session.clear()
        session.permanent = True
        session["admin"] = True
        return jsonify({"status": "success"})
    return jsonify({"message": "Hasło jest nieprawidłowe."}), 401


@app.post("/api/admin/logout")
def admin_logout():
    session.clear()
    return jsonify({"status": "success"})


@app.get("/api/admin/content")
def admin_get_content():
    if not is_admin():
        abort(403)
    try:
        content, mode, stale, saved_version, default_version, exists = load_saved_content()
        response = jsonify({
            "content": content,
            "storage": mode,
            "stale": stale,
            "savedVersion": saved_version,
            "defaultVersion": default_version,
            "hasSavedContent": exists
        })
        response.headers["Cache-Control"] = "no-store"
        return response
    except Exception as exc:
        app.logger.exception("Nie udało się odczytać treści administratora")
        return jsonify({"message": str(exc)}), 503


@app.put("/api/admin/content")
def admin_save_content():
    if not is_admin() or not same_origin_request():
        abort(403)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"message": "Oczekiwano obiektu JSON."}), 400
    try:
        saved = save_content(payload.get("content"))
    except ValueError as exc:
        return jsonify({"message": str(exc)}), 400
    except Exception as exc:
        app.logger.exception("Nie udało się zapisać treści warsztatu")
        return jsonify({"message": str(exc)}), 503
    return jsonify({"status": "success", "content": saved, "storage": storage_mode(), "stale": False, "savedVersion": int(saved.get("contentVersion", 1)), "defaultVersion": int(_read_default().get("contentVersion", 1))})


@app.get("/api/poll")
def get_poll():
    voter_id = request.args.get("voter", "")
    if voter_id and not re.fullmatch(r"[a-f0-9-]{20,50}", voter_id):
        return jsonify({"message": "Nieprawidłowy identyfikator głosującego."}), 400
    try:
        return jsonify(poll_results(voter_id))
    except Exception as exc:
        return jsonify({"message": str(exc)}), 503


@app.post("/api/poll/vote")
def submit_poll_vote():
    if not same_origin_request():
        abort(403)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"message": "Oczekiwano obiektu JSON."}), 400
    voter_id = str(payload.get("voter", ""))
    if not re.fullmatch(r"[a-f0-9-]{20,50}", voter_id):
        return jsonify({"message": "Nieprawidłowy identyfikator głosującego."}), 400
    try:
        cast_poll_vote(voter_id, str(payload.get("option", "")))
        return jsonify(poll_results(voter_id))
    except ValueError as exc:
        return jsonify({"message": str(exc)}), 409
    except Exception as exc:
        app.logger.exception("Nie udało się zapisać głosu")
        return jsonify({"message": str(exc)}), 503


@app.post("/api/admin/poll/reset")
def reset_poll():
    if not is_admin() or not same_origin_request():
        abort(403)
    try:
        mode = storage_mode()
        if mode == "redis":
            _redis_command("DEL", POLL_COUNTS_KEY, POLL_VOTERS_KEY)
        elif mode == "local":
            with _LOCAL_POLL_LOCK:
                _save_local_poll(_empty_poll())
        else:
            raise RuntimeError("Głosowanie wymaga podłączonej bazy Redis.")
        return jsonify({"status": "success"})
    except Exception as exc:
        return jsonify({"message": str(exc)}), 503


def _int_env(name, default):
    try:
        return max(1, int(os.environ.get(name, default)))
    except ValueError:
        return default


def ask_configured():
    url = os.environ.get("N8N_ASK_WEBHOOK_URL", "")
    return url.startswith(("https://", "http://localhost", "http://127.0.0.1"))


def ask_enabled():
    if _redis_config():
        return _redis_command("GET", ASK_ENABLED_KEY) != "0"
    return _ASK_MEMORY["enabled"]


def set_ask_enabled(value):
    if _redis_config():
        _redis_command("SET", ASK_ENABLED_KEY, "1" if value else "0")
    else:
        _ASK_MEMORY["enabled"] = bool(value)


def _ask_count(key, ttl):
    """Increment a counter and return the new value. Redis when available, memory otherwise."""
    if _redis_config():
        value = int(_redis_command("INCR", key) or 0)
        if value == 1:
            _redis_command("EXPIRE", key, ttl)
        return value
    with _ASK_LOCK:
        counters = _ASK_MEMORY["counters"]
        if len(counters) > 5000:
            counters.clear()
        counters[key] = counters.get(key, 0) + 1
        return counters[key]


def _ask_peek(key):
    if _redis_config():
        return int(_redis_command("GET", key) or 0)
    return int(_ASK_MEMORY["counters"].get(key, 0))


def _ask_today():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def _clean_history(raw):
    history = []
    if not isinstance(raw, list):
        return history
    for item in raw[-ASK_MAX_HISTORY:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if role in ("user", "assistant") and isinstance(content, str) and content.strip():
            history.append({"role": role, "content": content.strip()[:ASK_MAX_HISTORY_CHARS]})
    # The model API needs the conversation to start with a user turn.
    while history and history[0]["role"] != "user":
        history.pop(0)
    return history


def call_n8n_ask(question, history):
    url = os.environ["N8N_ASK_WEBHOOK_URL"]
    body = json.dumps({"question": question, "history": history}).encode("utf-8")
    headers = {"Content-Type": "application/json"}
    secret = os.environ.get("N8N_ASK_SECRET", "")
    if secret:
        headers["X-Navi-Secret"] = secret
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=_int_env("ASK_TIMEOUT_SECONDS", 25)) as response:
        payload = json.loads(response.read().decode("utf-8"))
    answer = payload.get("answer") if isinstance(payload, dict) else None
    if not isinstance(answer, str) or not answer.strip():
        raise RuntimeError("Asystent nie zwrócił odpowiedzi.")
    return answer.strip()[:4000]


@app.get("/api/ask/status")
def ask_status():
    try:
        enabled = ask_configured() and ask_enabled()
    except Exception:
        enabled = ask_configured()
    response = jsonify({"enabled": enabled, "configured": ask_configured(), "maxQuestion": ASK_MAX_QUESTION})
    response.headers["Cache-Control"] = "no-store"
    return response


@app.post("/api/ask")
def ask_assistant():
    if not same_origin_request():
        abort(403)
    if not ask_configured():
        return jsonify({"message": "Asystent nie jest jeszcze podłączony."}), 503
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"message": "Oczekiwano obiektu JSON."}), 400
    question = payload.get("question")
    if not isinstance(question, str) or not question.strip():
        return jsonify({"message": "Wpisz pytanie."}), 400
    question = question.strip()
    if len(question) > ASK_MAX_QUESTION:
        return jsonify({"message": f"Pytanie jest za długie (maksymalnie {ASK_MAX_QUESTION} znaków)."}), 400
    voter_id = str(payload.get("voter", ""))
    if not re.fullmatch(r"[a-f0-9-]{20,50}", voter_id):
        return jsonify({"message": "Nieprawidłowy identyfikator przeglądarki."}), 400
    try:
        if not ask_enabled():
            return jsonify({"message": "Czat jest teraz wyłączony. Włącza go prowadzący na czas warsztatu."}), 503
        slot = int(datetime.now(timezone.utc).timestamp() // 300)
        if _ask_count(ASK_VOTER_KEY.format(voter=voter_id, slot=slot), 600) > _int_env("ASK_VOTER_LIMIT", 8):
            return jsonify({"message": "Za dużo pytań w krótkim czasie. Odczekaj chwilę i spróbuj ponownie."}), 429
        if _ask_count(ASK_DAILY_KEY.format(day=_ask_today()), 172800) > _int_env("ASK_DAILY_LIMIT", 400):
            return jsonify({"message": "Dzienny limit pytań do asystenta został wykorzystany. Wróć jutro lub skorzystaj z materiałów."}), 429
        answer = call_n8n_ask(question, _clean_history(payload.get("history")))
        return jsonify({"answer": answer})
    except Exception:
        app.logger.exception("Asystent warsztatu nie odpowiedział")
        return jsonify({"message": "Asystent chwilowo nie odpowiada. Spróbuj za chwilę."}), 502


@app.get("/api/admin/ask")
def admin_ask_get():
    if not is_admin():
        abort(403)
    try:
        return jsonify({
            "configured": ask_configured(),
            "enabled": ask_enabled(),
            "today": _ask_peek(ASK_DAILY_KEY.format(day=_ask_today())),
            "dailyLimit": _int_env("ASK_DAILY_LIMIT", 400),
            "persistent": bool(_redis_config())
        })
    except Exception as exc:
        return jsonify({"message": str(exc)}), 503


@app.put("/api/admin/ask")
def admin_ask_set():
    if not is_admin() or not same_origin_request():
        abort(403)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("enabled"), bool):
        return jsonify({"message": "Oczekiwano pola enabled (true lub false)."}), 400
    try:
        set_ask_enabled(payload["enabled"])
        return jsonify({"status": "success", "enabled": ask_enabled()})
    except Exception as exc:
        return jsonify({"message": str(exc)}), 503


@app.errorhandler(413)
def request_too_large(_error):
    return jsonify({"message": "Przesłany plik jest zbyt duży."}), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "5000")), debug=True)
