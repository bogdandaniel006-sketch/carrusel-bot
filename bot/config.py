import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
MEDIA = ROOT / "docs" / "media"
REFS = ROOT / "assets" / "refs"

TZ = "Europe/Madrid"
# Días de publicación (0=lunes ... 6=domingo) y hora a partir de la cual se prepara el borrador
POST_WEEKDAYS = [int(x) for x in os.getenv("POST_WEEKDAYS", "0,1,2,3,4,5,6").split(",")]

# Calendario en ciclo de 5 días: vídeo, descanso, vídeo, carrusel, descanso (y vuelta a empezar).
# Se alterna con lamina-bot para no gastar a la vez los créditos de ElevenLabs.
CICLO_INICIO = os.getenv("CICLO_INICIO", "2026-12-02")  # este día es el primero del ciclo (vídeo)
CICLO = os.getenv("CICLO", "video,descanso,video,carrusel,descanso").split(",")


def que_toca(d) -> str:
    """'video', 'carrusel' o 'descanso' para la fecha d (date)."""
    from datetime import date
    n = (d - date.fromisoformat(CICLO_INICIO)).days
    return CICLO[n % len(CICLO)] if n >= 0 else "descanso"
POST_HOUR = int(os.getenv("POST_HOUR", "17"))
POST_MINUTE = int(os.getenv("POST_MINUTE", "30"))
SLIDES = 3

# Modelos: se prueba en orden hasta que uno funcione (los nombres cambian con el tiempo)
TEXT_MODELS = os.getenv("TEXT_MODELS", "gemini-3.8-flash").split(",")
IMAGE_MODELS = os.getenv("IMAGE_MODELS", "gemini-3.1-flash-image").split(",")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
TIKTOK_CLIENT_KEY = os.getenv("TIKTOK_CLIENT_KEY", "")
TIKTOK_CLIENT_SECRET = os.getenv("TIKTOK_CLIENT_SECRET", "")
TOKEN_KEY = os.getenv("TOKEN_KEY", "")  # clave Fernet para cifrar el token de TikTok guardado en el repo

# URL pública donde GitHub Pages sirve /docs (p. ej. https://usuario.github.io/carrusel-bot)
PAGES_BASE = os.getenv("PAGES_BASE", "").rstrip("/")
REDIRECT_URI = os.getenv("TIKTOK_REDIRECT_URI", f"{PAGES_BASE}/callback.html")

# Instagram (API de Instagram con inicio de sesión de Instagram). Si no hay token, no se publica en Instagram.
IG_ACCESS_TOKEN = os.getenv("IG_ACCESS_TOKEN", "")
# Carruseles en Instagram: "no" = se mandan por correo para subirlos a mano con canción (la API no tiene borradores)
IG_CARRUSEL_AUTO = os.getenv("IG_CARRUSEL_AUTO", "si").lower() in ("1", "si", "sí", "true", "yes")
IG_API = "https://graph.instagram.com/v23.0"

SHOP_URL = os.getenv("SHOP_URL", "https://silberg3d.com")


def _si(v: str) -> bool:
    return v.strip().lower() in ("1", "si", "sí", "true", "yes")


# YouTube Shorts. Hasta que Google apruebe la auditoría del proyecto, lo subido por la API queda bloqueado en
# privado, así que no se sube nada hasta poner la variable YT_ACTIVO=si.
YT_CLIENT_ID = os.getenv("YT_CLIENT_ID", "")
YT_CLIENT_SECRET = os.getenv("YT_CLIENT_SECRET", "")
YT_ACTIVO = _si(os.getenv("YT_ACTIVO", "no"))
YT_PRIVACY = os.getenv("YT_PRIVACY", "public") or "public"  # public, unlisted o private

# Pinterest (app con acceso Standard). Los Pins enlazan a SHOP_URL.
PINTEREST_APP_ID = os.getenv("PINTEREST_APP_ID", "")
PINTEREST_APP_SECRET = os.getenv("PINTEREST_APP_SECRET", "")
PINTEREST_API = os.getenv("PINTEREST_API", "https://api.pinterest.com/v5").rstrip("/")
PINTEREST_BOARD = os.getenv("PINTEREST_BOARD", "") or "Impresión 3D · trucos y filamento"
PINTEREST_BOARD_ID = os.getenv("PINTEREST_BOARD_ID", "")
PINTEREST_PORTADA_SEG = int(os.getenv("PINTEREST_PORTADA_SEG", "") or "2")  # fotograma de portada del Pin de vídeo
PINTEREST_CARRUSELES = _si(os.getenv("PINTEREST_CARRUSELES", "si") or "si")  # los carruseles también como Pin
