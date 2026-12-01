"""TEMÁTICA DE LOS CARRUSELES: SILBERG (silberg3d.com), filamentos 3D.

Lo único que hay que tocar para cambiar de temática.
- ACCOUNT / PRODUCT_FACTS: qué se promociona y los datos REALES (precios, envío…). Actualízalos si cambian.
- FORMATS: los 10 enfoques de carrusel (3 slides). El cerebro los va probando y usa más los que más
  visitas, guardados y compartidos consiguen en TikTok + Instagram.
  En cada slide: "screen": True = sale la bobina de SILBERG (usa las fotos assets/refs/app_*.jpg como referencia);
  bloques de texto con estilo (outline, black, red, green, pill) y posición; "fixed" = texto fijo.
- SCENES: escenarios de las fotos. HOOKS: tipos de gancho. STYLE_RULES: tono y reglas.
"""

ACCOUNT = ("la cuenta de TikTok/Instagram de SILBERG (silberg3d.com), tienda online española de filamento para "
           "impresión 3D, lema «Impresión 3D, al alcance de todos». Público: makers, aficionados a la impresión 3D, "
           "gente con Bambu Lab, Creality, Prusa, Elegoo…, estudiantes y pequeños negocios que imprimen piezas")

PRODUCT_FACTS = """Datos REALES de SILBERG (no inventes otros):
- Filamento PLA (negro y blanco) a 8,99 € y PETG negro a 7,99 €, bobinas de 1 kg (≈330 m), 1,75 mm.
- Próximamente: PLA Silk, PLA Gradient, ASA y TPU 95A.
- Envío en España con Correos: 3,99 €, gratis desde 79,99 €. Pedidos preparados en 72 h.
- Descuento automático por volumen: 3 uds −0,10 €/ud, 5 uds −0,20 €, 10 uds −0,30 €, 20 uds −0,40 €.
- Código BIENVENIDA3: 3 € de descuento en la primera compra desde 30 € (al suscribirse a la newsletter).
- PLA: el más fácil de imprimir, ideal para prototipos y figuras; se ablanda con calor.
  PETG: más resistente y aguanta más temperatura, para piezas funcionales; puede hacer más hilos (stringing) y conviene secarlo si coge humedad.
- Empresas: presupuesto y factura con sus datos fiscales."""

TITLE_HINT = "título corto del post (máx 70 caracteres, natural, de maker, con 1-2 emojis)"
CAPTION_HINT = ("descripción: 1-2 frases + 'silberg3d.com' + 5 hashtags (#impresion3d #impresora3d #filamento #3dprinting "
                "#bambulab, #maker, #pla, #petg…)")
VISUAL_HINT = """Las descripciones visuales: foto vertical realista hecha con el móvil, ambiente maker en el escenario indicado,
con impresoras 3D FDM genéricas (sin logos de marcas), bobinas de filamento, piezas impresas, herramientas.
Sin personas de frente (como mucho manos), sin texto ni logos inventados en la imagen. En las slides de producto
(con bobina SILBERG), describe la bobina (carrete gris translúcido, filamento negro o blanco, en su caja de cartón kraft
o en la mano/impresora) bien visible y nítida, sin escribir texto ni logos."""

FORMATS = {
    "ahorro_precio": {
        "desc": "Slide 1: lo que se va en filamento cuando imprimes mucho (bobinas que vuelan, el gasto se nota). Slide 2: 'encontré' PETG 1 kg a 7,99 € / PLA a 8,99 €. Slide 3: cierre con la web.",
        "slides": [
            {"role": "gasto", "screen": False, "blocks": [{"style": "black", "position": "center"}]},
            {"role": "alternativa", "screen": True, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "antes_despues_calidad": {
        "desc": "Slide 1 (rojo): problemas típicos de impresión (hilos, capas feas, filamento húmedo o enredado). Slide 2 (verde): la pieza limpia impresa con SILBERG. Slide 3: cierre. NO digas que otras marcas son malas: habla de problemas comunes.",
        "slides": [
            {"role": "antes", "screen": False, "blocks": [{"style": "red", "position": "upper"}]},
            {"role": "despues", "screen": True, "blocks": [{"style": "green", "position": "upper"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "pov_humor": {
        "desc": "Humor de maker en formato POV: situaciones reconocibles (la impresora trabajando toda la noche, imprimir 'solo una cosita' y gastar media bobina…). Slide 3 remata con SILBERG.",
        "slides": [
            {"role": "pov", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "giro", "screen": False, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "remate", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "tips_impresion": {
        "desc": "Gancho ('2 trucos que ojalá supiera antes de imprimir en 3D') + TIP 1 + TIP 2 (consejos reales: secar el PETG, nivelar la cama, limpiar la cama con alcohol isopropílico, ajustar la retracción, guardar el filamento con desecante…). El último tip enlaza con tener filamento bueno y barato.",
        "slides": [
            {"role": "gancho", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "tip1", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "tip2_producto", "screen": True, "blocks": [{"style": "outline", "position": "lower"}]},
        ],
    },
    "pla_vs_petg": {
        "desc": "Guía rápida: ¿PLA o PETG? Slide 1 pregunta. Slide 2: PLA para qué sirve. Slide 3: PETG para qué sirve + los dos en silberg3d.com. Solo datos reales de PRODUCT_FACTS.",
        "slides": [
            {"role": "pregunta", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "pla", "screen": True, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "petg", "screen": True, "blocks": [{"style": "outline", "position": "lower"}]},
        ],
    },
    "coste_pieza": {
        "desc": "Lo que cuesta de verdad una pieza: con 1 kg a 7,99-8,99 € una pieza de 50 g sale por unos 0,40-0,45 €. Calcula SIEMPRE gramos × precio / 1000 y redondea. Slide 1 pieza chula, slide 2 el coste, slide 3 cierre.",
        "slides": [
            {"role": "pieza", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "coste", "screen": False, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "proyectos_1kg": {
        "desc": "Ideas de lo que puedes imprimir con 1 kg de filamento (macetas, organizadores, soportes, figuras, piezas de repuesto…). Slide 1 gancho, slide 2 ideas, slide 3 la bobina en silberg3d.com.",
        "slides": [
            {"role": "gancho", "screen": False, "blocks": [{"style": "outline", "position": "center"}]},
            {"role": "ideas", "screen": False, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "bobina", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "envio_espana": {
        "desc": "Comprar filamento sin esperar semanas: tienda española, preparado en 72 h, envío con Correos 3,99 € (gratis desde 79,99 €). Slide 1 la espera/frustración (rojo), slide 2 llega el paquete (verde), slide 3 cierre.",
        "slides": [
            {"role": "espera", "screen": False, "blocks": [{"style": "red", "position": "upper"}]},
            {"role": "llega", "screen": True, "blocks": [{"style": "green", "position": "upper"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "mitos": {
        "desc": "MITO vs REALIDAD de la impresión 3D (p. ej. 'el PETG no se puede imprimir bien' → sí, secándolo y ajustando la retracción; 'imprimir en 3D es carísimo' → una pieza pequeña cuesta céntimos). Solo realidades ciertas.",
        "slides": [
            {"role": "mito", "screen": False, "blocks": [{"style": "red", "position": "upper"}]},
            {"role": "realidad", "screen": False, "blocks": [{"style": "green", "position": "upper"}]},
            {"role": "cierre", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
    "estetica_setup": {
        "desc": "Contenido 'satisfying'/estético: setup ordenado, estantería con bobinas, impresión en marcha, primera capa perfecta. Frases cortas y aspiracionales. Slide 3 con SILBERG.",
        "slides": [
            {"role": "setup", "screen": False, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "detalle", "screen": False, "blocks": [{"style": "outline", "position": "lower"}]},
            {"role": "bobinas", "screen": True, "blocks": [{"style": "pill", "position": "upper", "fixed": "silberg3d.com"}, {"style": "outline", "position": "lower"}]},
        ],
    },
}

SCENES = {
    "taller": "taller maker con banco de trabajo de madera, herramientas colgadas, impresora 3D FDM imprimiendo, luz cálida",
    "escritorio_gamer": "escritorio de habitación con luces LED, monitor y una impresora 3D de tipo cerrado imprimiendo al lado",
    "estanteria_bobinas": "estantería con muchas bobinas de filamento de colores ordenadas, luz natural",
    "cama_impresion": "primer plano de la cama de una impresora 3D con una pieza recién terminada, extrusor encima",
    "salon_noche": "salón de casa por la noche, impresora 3D imprimiendo sobre un mueble con su luz interior encendida",
    "mesa_piezas": "mesa llena de piezas impresas en 3D (figuras, organizadores, engranajes, macetas) y una bobina",
    "paquete": "caja de envío de cartón abierta sobre una mesa con bobinas de filamento envueltas al vacío dentro",
}

HOOKS = {
    "ahorro": "ahorro de dinero: lo que se gasta en filamento y cómo gastar menos",
    "humor": "humor de maker, situaciones reconocibles, ironía",
    "curiosidad": "dato o pregunta que da curiosidad ('¿sabías que…?', '¿cuánto cuesta realmente…?')",
    "resultado": "resultado visual: piezas que quedan muy bien, primera capa perfecta",
    "problema": "un problema típico que todos han sufrido (hilos, humedad, warping, bobina enredada)",
}

ALLOWED_EMOJI = "😎 🔥 👀 💀 😭 ✅ 🙌 🎯 🤓 😮‍💨 🤯 😩 💯 🚀 🧠 👇 👉 🤔 💪 🥳 💸 💰 🤑 📦 🧵 🛠️ ✨ 😍 🇪🇸 💧 🚫"

STYLE_RULES = """Estilo de la cuenta:
- Español de España, tono cercano de maker que habla a otros makers (tú). Frases cortas, nada de lenguaje de anuncio.
- """ + PRODUCT_FACTS + """
- NUNCA nombres otras marcas de filamento ni digas que son peores. Las comparaciones son genéricas ('lo que solía
  gastar', 'problemas típicos'). No inventes reseñas, testimonios de clientes, cifras de ventas ni datos de pruebas.
- Precios y condiciones: solo los de arriba. Si haces cuentas, que sean correctas.
- Máximo 2 emojis por texto y solo de esta lista: """ + ALLOWED_EMOJI + """
- Textos de slide: máximo 14 palabras (el gancho de la slide 1: máximo 8)."""

IMAGE_BASE = (
    "Foto vertical 9:16 hiperrealista, hecha con la cámara de un móvil por un aficionado a la impresión 3D, "
    "ligeramente imperfecta y natural (no de estudio), colores reales, sin ninguna persona de frente (como mucho una mano), "
    "SIN texto, letras, logos ni marcas de agua añadidas. Impresoras 3D genéricas sin logos de marcas. "
    "Deja una zona despejada en el {zona} de la imagen para poner texto encima. "
)
SCREEN_RULE = (
    "Debe aparecer bien visible una bobina de filamento EXACTAMENTE como la de las fotos de referencia adjuntas: carrete de "
    "plástico gris oscuro translúcido con 8 radios, filamento bien enrollado, envuelta en plástico al vacío con un sobre de "
    "gel de sílice en el centro, etiqueta blanca pequeña en un hueco del carrete, y si sale caja, caja de cartón kraft. "
    "No añadas logos ni marcas, ni cambies el diseño del carrete. "
)
