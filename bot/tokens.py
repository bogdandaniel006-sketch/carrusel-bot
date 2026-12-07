"""Tokens OAuth de YouTube y Pinterest, guardados cifrados en data/ (igual que el de TikTok)."""
from __future__ import annotations

import json
import time

from . import config
from .tiktok import _fernet


def path(red: str):
    return config.DATA / f"{red}_token.enc"


def save(red: str, tok: dict):
    tok["saved_at"] = int(time.time())
    path(red).write_bytes(_fernet().encrypt(json.dumps(tok).encode()))


def load(red: str) -> dict:
    p = path(red)
    if not p.exists():
        raise RuntimeError(f"No hay token de {red}: ejecuta primero el workflow 'Autorizar' con red={red}")
    return json.loads(_fernet().decrypt(p.read_bytes()))


def exists(red: str) -> bool:
    return path(red).exists()
