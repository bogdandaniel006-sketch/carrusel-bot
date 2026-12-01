"""TEMÁTICA DE LOS CARRUSELES — lo único que hay que cambiar para cambiar de temática.

⚠️ PENDIENTE: ahora mismo tiene la temática de ejemplo (dibujo técnico / danidemiguel.com) copiada
del bot original. Se sustituirá por la temática nueva.

- ACCOUNT: qué cuenta es y qué promociona (va en el prompt de Gemini).
- FORMATS: estructuras de carrusel de 3 slides. Cada slide: si lleva pantalla con la web (screen),
  y los bloques de texto (estilo y posición; "fixed" = texto fijo, p. ej. la web).
  Estilos disponibles: outline (blanco con borde), black, red, green, pill (etiqueta azul).
- SCENES: escenarios para las fotos.  HOOKS: tipos de gancho.
- STYLE_RULES: tono, ejemplos de lo que funciona, emojis permitidos.
- IMAGE_BASE / SCREEN_RULE: instrucciones fijas para las fotos de Gemini.
El cerebro aprende qué formato, escenario y gancho funcionan mejor con las métricas de TikTok e Instagram.
"""

ACCOUNT = "la cuenta de TikTok/Instagram que promociona danidemiguel.com (herramienta web GRATIS para hacer láminas y ejercicios de Dibujo Técnico de 2º de Bachillerato y PAU en el ordenador)"

TITLE_HINT = "título corto del post (máx 70 caracteres, estilo 'La web que me ahorra horas en dibujo técnico 📐💻')"
CAPTION_HINT = "descripción del post: 1-2 frases + danidemiguel.com + 5 hashtags (#dibujotecnico #2bachillerato #PAU ...)"
VISUAL_HINT = """Las descripciones visuales: foto vertical realista hecha con el móvil en primera persona, en el escenario indicado,
con láminas A4 de dibujo técnico (circunferencias, tangencias, polígonos), escuadra y cartabón verdes, portaminas, goma.
Sin personas de frente, sin texto escrito en la imagen. En las slides con pantalla, describe un portátil abierto bien visible."""

FORMATS = {
    "problema_solucion": {
        "desc": "Slide 1: el agobio del dibujo técnico en papel. Slide 2: Dani usando danidemiguel.com en el ordenador, todo fácil y gratis. Slide 3: cierre con llamada a la acción.",
        "slides": [
            {"role": "problema", "screen": False, "blocks": [{"style": "black", "position": "center"}]},
            {"role": "solucion", "screen": True, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "danidemiguel.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "antes_despues": {
        "desc": "Slide 1: 'Qué pereza…' con la mesa llena de láminas. Slide 2: 'Qué ganas…' con la misma mesa y la web abierta en el portátil. Slide 3: cierre.",
        "slides": [
            {"role": "antes", "screen": False, "blocks": [{"style": "red", "position": "upper"}]},
            {"role": "despues", "screen": True, "blocks": [{"style": "green", "position": "upper"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "danidemiguel.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "tips": {
        "desc": "Slide 1: gancho de resultado ('Así saqué un 10 en la PAU de Dibujo Técnico'). Slide 2: TIP 1, un consejo real de estudio de dibujo técnico. Slide 3: TIP 2, que es practicar en danidemiguel.com.",
        "slides": [
            {"role": "gancho", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "tip1", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "tip2_web", "screen": True, "blocks": [{"style": "outline", "position": "lower"}]},
        ],
    },
}

SCENES = {
    "biblioteca": "mesa de madera de una biblioteca pública española, estanterías con libros al fondo, luz cálida de techo, botella de agua",
    "escritorio_noche": "escritorio de una habitación de estudiante por la noche, luz de flexo cálida, monitor y altavoces pequeños al fondo",
    "escritorio_dia": "escritorio blanco junto a una ventana con luz natural de tarde, una planta pequeña, estuche negro",
    "instituto": "pupitre de un aula de instituto español, sillas azules, pizarra desenfocada al fondo",
    "cama": "cama con edredón gris llena de láminas y apuntes, portátil, luz tenue de mesilla",
    "mesa_salon": "mesa de comedor de una casa española, mantel retirado, luz de lámpara de techo, ambiente de domingo por la tarde",
}

HOOKS = {
    "dolor": "frustración: lo difícil, largo o agobiante que es dibujo técnico en papel",
    "humor": "humor de estudiante de 2º de Bachillerato, situaciones reconocibles, ironía",
    "resultado": "resultado concreto y aspiracional: sacar un 10, aprobar la PAU, estudiar un tema en 1 hora",
    "pregunta": "pregunta directa al espectador que le haga pararse ('¿alguien sabe…?', '¿y si pudieras…?')",
}

ALLOWED_EMOJI = "😎 🔥 👀 📐 💻 ✏️ 💀 😭 ✅ 🙌 📚 🎯 🤓 😮‍💨 🤯 🫠 😩 💯 🚀 🧠 📝 👇 👉 🤔 🤷‍♂️ 🌐 💪 🥳"

STYLE_RULES = """Estilo de la cuenta @danidemiguel_ (lo que ha funcionado):
- Español de España, tono de estudiante de 2º Bach que habla a otros estudiantes. Frases cortas, nada de lenguaje de anuncio.
- Ganchos que mejor han funcionado: "Dibujo técnico es muy difícil" (68K visualizaciones, 9.600 guardados),
  "Así he sacado un 10 en la PAU de Dibujo Técnico" + tips (27K), "Qué pereza estudiar dibujo técnico" → "Qué ganas de estudiar dibujo técnico" (19K).
- La solución siempre es danidemiguel.com: hacer láminas y ejercicios de PAU en el ordenador, sin imprimir, sin reglas ni compás, GRATIS.
- Máximo 2 emojis por texto y solo de esta lista: """ + ALLOWED_EMOJI + """
- Textos de slide: máximo 14 palabras (el gancho de la slide 1: máximo 8).
- No inventes cifras de usuarios ni promesas falsas; sí vale hablar en primera persona como estudiante."""


IMAGE_BASE = (
    "Foto vertical 9:16 hiperrealista, hecha con la cámara de un móvil por un estudiante español de 2º de Bachillerato, "
    "encuadre en primera persona desde arriba de la mesa, ligeramente imperfecta y natural (no de estudio), "
    "colores reales, sin ninguna persona de frente (como mucho una mano), SIN texto, letras ni marcas de agua añadidas. "
    "Deja una zona despejada en el {zona} de la imagen para poner texto encima. "
)
SCREEN_RULE = (
    "En la pantalla del portátil debe verse EXACTAMENTE la captura de pantalla adjunta (la web danidemiguel.com), "
    "con perspectiva realista, sin cambiar su contenido ni inventar texto. "
)


