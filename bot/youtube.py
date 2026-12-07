"""YouTube Shorts: autorizar la cuenta y subir los vídeos de Remotion (API de datos de YouTube v3).

Los Shorts son vídeos verticales de hasta 3 min; YouTube los detecta solos. Aun así se añade #Shorts.
OJO: mientras el proyecto de Google Cloud no pase la auditoría de YouTube, todo lo que se sube por la API
queda bloqueado en privado. Por eso solo se sube si YT_ACTIVO=si (actívalo cuando aprueben la auditoría).
"""
from __future__ import annotations

from pathlib import Path
from urllib.parse import urlencode

import requests

from . import config, tokens

SCOPE = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
TOKEN_URL = "https://oauth2.googleapis.com/token"


def enabled() -> bool:
    return bool(config.YT_CLIENT_ID and config.YT_ACTIVO and tokens.exists("youtube"))


def auth_url() -> str:
    q = dict(client_id=config.YT_CLIENT_ID, redirect_uri=config.REDIRECT_URI, response_type="code",
             scope=SCOPE, access_type="offline", prompt="consent", state="youtube")
    return "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode(q)


def exchange_code(code: str):
    from urllib.parse import unquote
    r = requests.post(TOKEN_URL, data=dict(code=unquote(code), client_id=config.YT_CLIENT_ID,
                                           client_secret=config.YT_CLIENT_SECRET,
                                           redirect_uri=config.REDIRECT_URI, grant_type="authorization_code"), timeout=30)
    j = r.json()
    if "refresh_token" not in j:
        raise RuntimeError(f"Google no devolvió refresh token: {j}")
    tokens.save("youtube", {"refresh_token": j["refresh_token"]})


def access_token() -> str:
    tok = tokens.load("youtube")
    r = requests.post(TOKEN_URL, data=dict(client_id=config.YT_CLIENT_ID, client_secret=config.YT_CLIENT_SECRET,
                                           refresh_token=tok["refresh_token"], grant_type="refresh_token"), timeout=30)
    j = r.json()
    if "access_token" not in j:
        raise RuntimeError(f"Error renovando el token de YouTube: {j}")
    return j["access_token"]


def _titulo(t: str) -> str:
    t = (t or "Impresión 3D").strip()
    sufijo = " #Shorts"
    return (t[:100 - len(sufijo)] + sufijo) if "#shorts" not in t.lower() else t[:100]


def upload_short(video: Path, titulo: str, descripcion: str) -> dict:
    token = access_token()
    desc = descripcion.strip()
    if "silberg3d.com" not in desc:
        desc += f"\n\n🧵 Filamento en {config.SHOP_URL}"
    meta = {
        "snippet": {"title": _titulo(titulo), "description": desc[:4900], "categoryId": "26",  # Howto & Style
                    "defaultLanguage": "es", "defaultAudioLanguage": "es",
                    "tags": ["impresion 3d", "impresora 3d", "filamento", "PLA", "PETG", "3d printing", "SILBERG"]},
        "status": {"privacyStatus": config.YT_PRIVACY, "selfDeclaredMadeForKids": False},
    }
    size = video.stat().st_size
    # Subida reanudable: 1) se crea la sesión con los metadatos, 2) se manda el archivo
    r = requests.post("https://www.googleapis.com/upload/youtube/v3/videos",
                      params={"uploadType": "resumable", "part": "snippet,status"},
                      headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8",
                               "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)},
                      json=meta, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"YouTube no aceptó la subida: {r.status_code} {r.text[:500]}")
    with open(video, "rb") as f:
        up = requests.put(r.headers["Location"], data=f,
                          headers={"Authorization": f"Bearer {token}", "Content-Type": "video/mp4",
                                   "Content-Length": str(size)}, timeout=900)
    if up.status_code not in (200, 201):
        raise RuntimeError(f"Fallo subiendo a YouTube: {up.status_code} {up.text[:500]}")
    vid = up.json()["id"]
    return {"yt_id": vid, "yt_url": f"https://youtube.com/shorts/{vid}"}


def stats(ids: list[str]) -> dict[str, dict]:
    """Vistas, likes y comentarios de cada vídeo."""
    token = access_token()
    out = {}
    for i in range(0, len(ids), 50):
        r = requests.get("https://www.googleapis.com/youtube/v3/videos",
                         params={"part": "statistics", "id": ",".join(ids[i:i + 50])},
                         headers={"Authorization": f"Bearer {token}"}, timeout=30)
        for it in r.json().get("items", []):
            s = it.get("statistics", {})
            out[it["id"]] = {"views": int(s.get("viewCount", 0)), "likes": int(s.get("likeCount", 0)),
                             "comments": int(s.get("commentCount", 0))}
    return out
