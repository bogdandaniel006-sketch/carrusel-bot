"""El 'cerebro': decide qué carrusel hacer según lo que ha funcionado y escribe textos y prompts.

Aprende con un muestreo tipo Thompson sobre tres dimensiones definidas en theme.py:
  formato, escenario y tipo de gancho.
Lo que más puntúa sale más a menudo, pero siempre queda margen para probar cosas nuevas.
"""
from __future__ import annotations

import json
import math
import random
from datetime import datetime, timezone

from . import config, gemini
from .theme import TITLE_HINT, CAPTION_HINT, VISUAL_HINT, ACCOUNT, FORMATS, SCENES, HOOKS, STYLE_RULES, IMAGE_BASE, SCREEN_RULE

def score(m: dict) -> float:
    """Puntuación de un post (TikTok + Instagram sumados). Los guardados y compartidos pesan mucho."""
    v, l, c, s, g = (m.get(k, 0) or 0 for k in ("views", "likes", "comments", "shares", "saves"))
    return math.log1p(v + 2 * l + 5 * c + 10 * s + 8 * g)


MIN_AGE_DAYS = 3  # un post necesita unos días para acumular visitas antes de compararlo


def _mature(p) -> bool:
    if p.get("seed"):
        return True
    try:
        age = datetime.now(timezone.utc) - datetime.fromisoformat(p["created_at"])
        return age.total_seconds() >= MIN_AGE_DAYS * 86400
    except Exception:
        return False


def _scored(history):
    return [p for p in history if p.get("metrics") and p["metrics"].get("views") is not None and _mature(p)]


def choose(history: list[dict], rng: random.Random | None = None) -> dict:
    rng = rng or random.Random()
    scored = _scored(history)
    gmean = sum(score(p["metrics"]) for p in scored) / len(scored) if scored else 8.0
    picks = {}
    for dim, options in (("format", FORMATS), ("scene", SCENES), ("hook", HOOKS)):
        best, best_v = None, -1e9
        for opt in options:
            vals = [score(p["metrics"]) for p in scored if p.get(dim) == opt]
            n = len(vals)
            mean = (gmean + sum(vals)) / (n + 1)  # prior: la media global cuenta como 1 post
            sample = rng.gauss(mean, 1.2 / math.sqrt(n + 1))
            # no repetir escenario del último post
            if dim == "scene" and history and history[-1].get("scene") == opt:
                sample -= 1.0
            if sample > best_v:
                best, best_v = opt, sample
        picks[dim] = best
    return picks


def _examples(history):
    scored = sorted(_scored(history), key=lambda p: score(p["metrics"]), reverse=True)
    fmt = lambda p: f'- [{p["metrics"].get("views", 0)} visualizaciones] formato={p.get("format")} escena={p.get("scene")} textos={p.get("texts")}'
    top = "\n".join(fmt(p) for p in scored[:5]) or "(aún sin datos)"
    low = "\n".join(fmt(p) for p in scored[-3:]) if len(scored) > 5 else "(aún sin datos)"
    recent = "\n".join(f'- {p.get("texts")}' for p in history[-12:]) or "(ninguno)"
    return top, low, recent


def plan(history: list[dict], picks: dict | None = None) -> dict:
    picks = picks or choose(history)
    f = FORMATS[picks["format"]]
    top, low, recent = _examples(history)
    blocks_needed = []
    for i, s in enumerate(f["slides"], 1):
        for j, b in enumerate(s["blocks"]):
            if not b.get("fixed"):
                blocks_needed.append(f'slide{i}_{s["role"]}_texto{j + 1} (estilo {b["style"]})')
    prompt = f"""Eres el community manager de {ACCOUNT}.

{STYLE_RULES}

Carrusel de 3 fotos a crear:
- Formato: {picks['format']} → {f['desc']}
- Escenario de las fotos: {SCENES[picks['scene']]}
- Tipo de gancho: {HOOKS[picks['hook']]}

Lo que mejor ha funcionado:
{top}
Lo que peor:
{low}
Textos ya usados recientemente (NO los repitas, varía):
{recent}

Devuelve SOLO este JSON:
{{
  "texts": {{ {", ".join(f'"{b}": "..."' for b in blocks_needed)} }},
  "image_prompts": ["descripción visual slide 1", "slide 2", "slide 3"],
  "title": "{TITLE_HINT}",
  "caption": "{CAPTION_HINT}"
}}
{VISUAL_HINT}
"""
    out = gemini.generate_json(prompt)
    out["picks"] = picks
    out["blocks_needed"] = blocks_needed
    return out


def image_prompt(desc: str, slide_def: dict) -> str:
    pos = slide_def["blocks"][-1]["position"]
    zona = {"upper": "tercio superior", "top": "tercio superior", "lower": "tercio inferior", "bottom": "tercio inferior"}.get(pos, "centro")
    p = IMAGE_BASE.format(zona=zona) + desc
    if slide_def["screen"]:
        p = SCREEN_RULE + p
    return p


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")
