"""Pinterest (API v5): autorizar la cuenta y publicar Pins de vídeo (Remotion) y de carrusel, enlazando a la tienda.

Requisitos: cuenta de empresa de Pinterest y una app en developers.pinterest.com con acceso *Standard*
(con acceso Trial los Pins solo los ves tú y no se pueden crear Pins de vídeo).
"""
from __future__ import annotations

import time
from pathlib import Path
from urllib.parse import urlencode

import requests

from . import config, tokens

SCOPES = "boards:read,boards:write,pins:read,pins:write,user_accounts:read"


def enabled() -> bool:
    return bool(config.PINTEREST_APP_ID and tokens.exists("pinterest"))


def auth_url() -> str:
    q = dict(client_id=config.PINTEREST_APP_ID, redirect_uri=config.REDIRECT_URI, response_type="code",
             scope=SCOPES, state="pinterest")
    return "https://www.pinterest.com/oauth/?" + urlencode(q)


def _token_request(data: dict) -> dict:
    r = requests.post(f"{config.PINTEREST_API}/oauth/token", data=data,
                      auth=(config.PINTEREST_APP_ID, config.PINTEREST_APP_SECRET), timeout=30)
    j = r.json()
    if "access_token" not in j:
        raise RuntimeError(f"Error de token de Pinterest: {j}")
    return j


def exchange_code(code: str):
    from urllib.parse import unquote
    j = _token_request({"grant_type": "authorization_code", "code": unquote(code),
                        "redirect_uri": config.REDIRECT_URI, "continuous_refresh": "true"})
    tokens.save("pinterest", {"refresh_token": j["refresh_token"]})


def access_token() -> str:
    tok = tokens.load("pinterest")
    j = _token_request({"grant_type": "refresh_token", "refresh_token": tok["refresh_token"],
                        "continuous_refresh": "true"})
    if j.get("refresh_token") and j["refresh_token"] != tok["refresh_token"]:
        tokens.save("pinterest", {"refresh_token": j["refresh_token"]})  # el refresh token se renueva: hay que guardarlo
    return j["access_token"]


def _req(method: str, path: str, token: str, **kw) -> dict:
    r = requests.request(method, f"{config.PINTEREST_API}/{path.lstrip('/')}",
                         headers={"Authorization": f"Bearer {token}"}, timeout=60, **kw)
    if r.status_code >= 400:
        raise RuntimeError(f"Pinterest {path}: {r.status_code} {r.text[:500]}")
    return r.json() if r.text else {}


def board_id(token: str) -> str:
    """Tablero donde van los Pins: PINTEREST_BOARD_ID, o el que se llame PINTEREST_BOARD (se crea si no existe)."""
    if config.PINTEREST_BOARD_ID:
        return config.PINTEREST_BOARD_ID
    bookmark = None
    while True:
        params = {"page_size": 100, **({"bookmark": bookmark} if bookmark else {})}
        j = _req("GET", "boards", token, params=params)
        for b in j.get("items", []):
            if b["name"].strip().lower() == config.PINTEREST_BOARD.strip().lower():
                return b["id"]
        bookmark = j.get("bookmark")
        if not bookmark:
            break
    b = _req("POST", "boards", token, json={
        "name": config.PINTEREST_BOARD, "privacy": "PUBLIC",
        "description": f"Trucos, datos curiosos e ideas de impresión 3D. Filamento PLA y PETG en {config.SHOP_URL}"})
    return b["id"]


def _texto(titulo: str, descripcion: str) -> tuple[str, str]:
    desc = descripcion.strip()
    if "silberg3d.com" not in desc:
        desc += f" · Filamento en {config.SHOP_URL}"
    return (titulo or "Impresión 3D").strip()[:100], desc[:500]


def pin_video(video: Path, titulo: str, descripcion: str) -> dict:
    token = access_token()
    # 1) registrar la subida, 2) mandar el archivo al almacenamiento de Pinterest, 3) esperar a que lo procese
    m = _req("POST", "media", token, json={"media_type": "video"})
    with open(video, "rb") as f:
        up = requests.post(m["upload_url"], data=m["upload_parameters"],
                           files={"file": (video.name, f, "video/mp4")}, timeout=900)
    if up.status_code >= 300:
        raise RuntimeError(f"Fallo subiendo el vídeo a Pinterest: {up.status_code} {up.text[:300]}")
    t0 = time.time()
    while True:
        st = _req("GET", f"media/{m['media_id']}", token).get("status")
        if st == "succeeded":
            break
        if st == "failed" or time.time() - t0 > 900:
            raise RuntimeError(f"Pinterest no pudo procesar el vídeo (estado: {st})")
        time.sleep(10)
    t, d = _texto(titulo, descripcion)
    pin = _req("POST", "pins", token, json={
        "board_id": board_id(token), "title": t, "description": d, "link": config.SHOP_URL,
        "media_source": {"source_type": "video_id", "media_id": m["media_id"],
                         "cover_image_key_frame_time": config.PINTEREST_PORTADA_SEG}})
    return {"pin_id": pin["id"], "pin_url": f"https://www.pinterest.com/pin/{pin['id']}/"}


def pin_carrusel(image_urls: list[str], titulo: str, descripcion: str) -> dict:
    token = access_token()
    t, d = _texto(titulo, descripcion)
    items = [{"url": u, "title": t, "description": d, "link": config.SHOP_URL} for u in image_urls]
    pin = _req("POST", "pins", token, json={
        "board_id": board_id(token), "title": t, "description": d, "link": config.SHOP_URL,
        "media_source": {"source_type": "multiple_image_urls", "items": items, "index": 0}})
    return {"pin_id": pin["id"], "pin_url": f"https://www.pinterest.com/pin/{pin['id']}/"}
