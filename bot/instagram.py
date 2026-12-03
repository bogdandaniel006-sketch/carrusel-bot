"""Instagram: publica el mismo carrusel (3 fotos) y lee sus estadísticas.

Usa la API de Instagram con inicio de sesión de Instagram (cuenta profesional: creador o empresa).
Instagram NO tiene borradores por API: el carrusel se publica directamente.

El token de larga duración dura 60 días; se renueva solo en cada ejecución y se guarda cifrado
en data/ig_token.enc (la primera vez se toma del secreto IG_ACCESS_TOKEN).
"""
from __future__ import annotations

import json
import time

import requests

from . import config
from .tiktok import _fernet

TOKEN_FILE = config.DATA / "ig_token.enc"


def _save(tok: dict):
    tok["saved_at"] = int(time.time())
    TOKEN_FILE.write_bytes(_fernet().encrypt(json.dumps(tok).encode()))


def _load() -> dict | None:
    if TOKEN_FILE.exists():
        return json.loads(_fernet().decrypt(TOKEN_FILE.read_bytes()))
    if config.IG_ACCESS_TOKEN:
        return {"access_token": config.IG_ACCESS_TOKEN, "saved_at": 0}
    return None


def enabled() -> bool:
    return _load() is not None


def access_token() -> str:
    tok = _load()
    if not tok:
        raise RuntimeError("No hay token de Instagram (secreto IG_ACCESS_TOKEN)")
    # Renovar si tiene más de 1 día (el token dura 60 días; renovarlo lo alarga otros 60)
    if time.time() - tok.get("saved_at", 0) > 86400 and _base(tok["access_token"]) == config.IG_API:
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token", "access_token": tok["access_token"]}, timeout=30)
        j = r.json()
        if "access_token" in j:
            tok = {"access_token": j["access_token"]}
            _save(tok)
        else:
            print(f"Aviso: no se pudo renovar el token de Instagram: {j}")
    return tok["access_token"]


_BASE = {}
FB_API = "https://graph.facebook.com/v23.0"
IG_USER_ID = __import__("os").getenv("IG_USER_ID", "17841479708363290")  # silberg3d


def _base(token: str) -> str:
    """Token de 'inicio de sesión con Instagram' → graph.instagram.com;
    token de 'inicio de sesión unificado' (usuario del sistema, no caduca) → graph.facebook.com."""
    if token not in _BASE:
        r = requests.get(f"{config.IG_API}/me", params={"fields": "user_id", "access_token": token}, timeout=30).json()
        _BASE[token] = (config.IG_API, str(r["user_id"])) if "user_id" in r else (FB_API, IG_USER_ID)
    return _BASE[token][0]


def _req(method: str, path: str, token: str, **params) -> dict:
    r = requests.request(method, f"{_base(token)}/{path.lstrip('/')}",
                         params={**params, "access_token": token}, timeout=60)
    j = r.json()
    if "error" in j:
        raise RuntimeError(f"Instagram {path}: {j['error']}")
    return j


def user_id(token: str) -> str:
    _base(token)
    return _BASE[token][1]


def _wait_container(token: str, cid: str, timeout_s: int = 180):
    t0 = time.time()
    while time.time() - t0 < timeout_s:
        st = _req("GET", cid, token, fields="status_code").get("status_code")
        if st == "FINISHED":
            return
        if st in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Instagram no pudo procesar el contenedor {cid}: {st}")
        time.sleep(5)
    raise RuntimeError("Instagram tardó demasiado en procesar las imágenes")


def publish_carousel(image_urls: list[str], caption: str) -> dict:
    token = access_token()
    uid = user_id(token)
    children = []
    for url in image_urls:
        c = _req("POST", f"{uid}/media", token, image_url=url, is_carousel_item="true")
        children.append(c["id"])
    for cid in children:
        _wait_container(token, cid)
    car = _req("POST", f"{uid}/media", token, media_type="CAROUSEL", children=",".join(children), caption=caption[:2200])
    _wait_container(token, car["id"])
    pub = _req("POST", f"{uid}/media_publish", token, creation_id=car["id"])
    info = _req("GET", pub["id"], token, fields="permalink")
    return {"ig_id": pub["id"], "ig_url": info.get("permalink")}


def insights(token: str, media_id: str) -> dict:
    """Visualizaciones, alcance, likes, comentarios, guardados y compartidos de un post."""
    out = {}
    for metric in ("views", "reach", "likes", "comments", "saved", "shares"):
        try:
            d = _req("GET", f"{media_id}/insights", token, metric=metric)
            out[metric] = d["data"][0]["values"][0]["value"]
        except Exception:
            pass
    return out


def publish_reel(video_url: str, caption: str) -> dict:
    """Publica un vídeo como Reel (Instagram lo descarga de video_url)."""
    token = access_token()
    uid = user_id(token)
    c = _req("POST", f"{uid}/media", token, media_type="REELS", video_url=video_url,
             caption=caption[:2200], share_to_feed="true")
    _wait_container(token, c["id"], timeout_s=600)
    pub = _req("POST", f"{uid}/media_publish", token, creation_id=c["id"])
    info = _req("GET", pub["id"], token, fields="permalink")
    return {"ig_id": pub["id"], "ig_url": info.get("permalink")}
