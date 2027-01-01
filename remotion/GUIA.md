# Guía para hacer un vídeo nuevo de SILBERG (leer SOLO esto)

Mismo motor y estilo que los vídeos de lamina-bot (ver `src/videos/torre_eiffel.tsx` y `tales_piramide.tsx` como
**modelo de estilo**): **un único mundo/paisaje a pantalla completa** que no desaparece; la cámara se mueve y hace zoom;
personajes y objetos **se quedan** y actúan; dibujos que aparecen **ya enteros**; etiquetas tipo motion graphics,
contadores, tarjetas; todo **sincronizado con la voz**. Subtítulos de una línea arriba (automáticos). La tarjeta final
con **silberg3d.com** sale sola en todos.

## Contenido: impresión 3D
- **Datos curiosos y tips de impresión 3D**, con gancho («¿Sabías que…?», «El truco que nadie te cuenta…»), contados
  como una historia con personajes y un lugar (taller, habitación maker, fábrica, espacio…). Ideas: el primer objeto
  impreso, impresoras 3D en la Estación Espacial, casas impresas, prótesis, por qué el PETG hace hilos y cómo evitarlo,
  por qué hay que secar el filamento, la primera capa, el relleno en panal, cuánto cuesta de verdad imprimir una pieza…
- **Solo datos verdaderos y bien establecidos**; si dudas de una cifra, no la pongas.
- 8 frases, unas 90-110 palabras (≈ 35-40 s de voz).
- Nunca nombres otras marcas de filamento ni digas que son peores. Nada de testimonios inventados.

## Dos tipos de final (alternar)
- **Historia pura**: las 8 frases cuentan el dato o el tip; al final solo la tarjeta automática de silberg3d.com.
- **Conectado con SILBERG** (`"producto": true` en el guion de voz): las frases 7 y 8 enlazan con SILBERG de forma
  natural, p. ej. «Y si vas a imprimir mucho, en silberg3d.com tienes PETG de 1 kg a 7,99 €, con envío desde España».
  En la escena aparece `Bobina` (de lib.tsx) dentro del mundo. Di SOLO datos reales: PLA (negro, blanco) 8,99 € y PETG
  negro 7,99 €, 1 kg, 1,75 mm; envío en España 3,99 €, gratis desde 79,99 €; pedidos preparados en 72 h;
  próximamente PLA Silk, PLA Gradient, ASA y TPU. Si los precios cambian, cámbialos aquí y en `bot/theme.py`.

## Archivos de cada vídeo (id = `slug_con_guiones_bajos`)
1. `voz/guiones/<id>.json`:
   `{"titulo", "tipo": "dato"|"tip", "descripcion_tiktok": "1 frase + #impresion3d #impresora3d #filamento #3dprinting #maker", "voz": "tPj27q4aRdkqwcZ2tKGY", "modelo": "eleven_multilingual_v2", "frases": [8 frases]}`
2. `remotion/src/videos/<id>.tsx` exportando `export const <id>: DefVideo = {...}` (tipo en `src/marco.tsx`):
   - `D`: segundo **de diseño** en que empieza cada frase + final (9 valores para 8 frases).
   - `camara(t)` → `{x, y, s}` con `tramos(t, [[seg, valor], ...])`; suelo `G = 1400` y `y = G - (1390 - 960) / s`.
   - `Mundo`: SVG en coordenadas del mundo (x ≈ -300…2700), fondo por capas y primer plano relleno.
   - `sonidos`, `pasos`, `destacar` como en los modelos.
3. Añadir el import y el id a `remotion/src/videos/index.ts`.

## Piezas disponibles (`src/lib.tsx`)
- **`Bobina`** x, y, escala, desde, color, etiqueta (por defecto "SILBERG"), girar.
- **`Impresora3D`** x, y, escala, desde, hasta (imprime capa a capa entre esos segundos), pieza (color), forma `cubo|jarron|figura`.
- `Personaje` (tipos `ingeniero|obrero|nina|…`), `Etiqueta`, `tramos`, `useT()`, `usePop(desde)`.
- Piezas para copiar de los vídeos modelo: Bocadillo, Contador, Nube, Edificio, Árbol, Farola, Termómetro, tarjeta con barra.
- Mantén los rótulos por debajo de y_pantalla ≈ 520 (los subtítulos ocupan la franja superior).
- `PortatilLamina` es del bot de dibujo técnico: no usarlo aquí.

## Comprobar y publicar
- `D` con 9 valores, el id igual en los 3 sitios y el import en `index.ts`.
- Commit y push a main; luego el flujo «Hacer vídeo (Remotion + ElevenLabs)» (`video-remotion.yml`, inputs
  `video=<id>`, `modo=vista_previa` o `publicar`). `publicar` lo manda a TikTok (privado o borrador) y como Reel a Instagram.

## Temas ya hechos
(los 4 vídeos que vienen del bot de dibujo técnico son solo modelos de estilo: no publicarlos aquí)
- impresion_espacio · (historia pura) 2014: la NASA imprime en 3D en la ISS; la primera pieza fue una tapa de la impresora y luego una llave cuyo archivo se envió desde la Tierra
- secar_filamento · (conectado con SILBERG) tip: el filamento (sobre todo PETG) absorbe humedad; en la boquilla el agua hierve → chasquidos, burbujas, hilos; secarlo y guardarlo con gel de sílice
- primera_impresion_3d · (historia pura) 1983: Chuck Hull endurece resina con luz UV capa a capa y la primera pieza es una pequeña taza; estereolitografía, patente 1986 y formato STL
- relleno_interior · (conectado con SILBERG) tip: las piezas impresas van casi huecas; paredes y capas superior/inferior macizas, interior con malla del 15-20 % (rejilla, giroide, panal); la resistencia la dan sobre todo las paredes; ahorro de plástico, tiempo y peso
- reprap_autorreplicante · (historia pura) 2005: Adrian Bowyer (Univ. de Bath) crea RepRap, impresora que fabrica la mayoría de sus piezas de plástico, planos libres; 2008 primera «hija»; 2009 caduca la patente FDM → makers, precios bajan, impresora en casa
- primera_capa · (conectado con SILBERG) tip: la impresión se gana o se pierde en la primera capa; boquilla muy alta → no se pega, muy baja → aplasta y rasca; truco del folio que roce; limpiar la cama con alcohol isopropílico (grasa de los dedos); primera capa más despacio
- mano_impresa · (historia pura) 2011-2012: Richard, carpintero sudafricano, pierde dedos; con Ivan Owen (efectos especiales, EE. UU.) diseñan por internet dedos mecánicos con cables que se cierran al doblar la muñeca; 2012 imprimen una mano para Liam (5 años, sin dedos) y otra mayor al crecer; diseño gratis → miles de voluntarios
- orientacion_pieza · (conectado con SILBERG) tip: el mismo gancho impreso de pie se parte (el peso tira de las uniones entre capas, más débiles) y tumbado aguanta mucho más (el peso tira a lo largo de las capas); capas como tortitas
- barco_benchy · (historia pura) 2015: 3DBenchy, barquito de prueba diseñado por una empresa sueca; casco curvo = voladizos, ventanas y techo = puentes, chimenea hueca y detalles = hilos y precisión; gratis y rápido, makers de todo el mundo lo usan para comparar impresoras
- hilos_retraccion · (conectado con SILBERG) tip: los «hilos» o telarañas salen cuando la boquilla viaja entre piezas y el plástico fundido sigue goteando; solución: retracción (tira del filamento hacia atrás, baja la presión y deja de gotear); si persisten, bajar unos grados la temperatura y comprobar que el filamento está seco
- rana_pistola_pegamento · (historia pura) 1988: el ingeniero Scott Crump quiere hacer una ranita de juguete a su hija; llena una pistola de pegamento con plástico y cera de vela y la forma capa a capa; 1989 patenta el modelado por deposición fundida (FDM), el principio de toda impresora 3D de filamento
- esquinas_warping · (conectado con SILBERG) tip: warping/alabeo: el plástico encoge al enfriarse, cada capa tira de las de abajo y se levantan las esquinas (piezas largas y planas); limpiar y calentar la cama (PLA ≈ 60 °C), brim (borde fino), alejar de ventanas y corrientes de aire
- inyector_avion · (historia pura) la punta del inyector de combustible de los motores LEAP de GE: antes 20 piezas soldadas, ahora 1 sola impresa en metal (láser + polvo, capa a capa); 25 % menos peso y 5 veces más duradera; 19 por motor; vuelan en aviones de pasajeros desde 2016
- soportes_45_grados · (conectado con SILBERG) tip: regla de los 45°: cada capa debe apoyarse en la de abajo; hasta ~45° cada capa se apoya en la mitad de la anterior; más inclinado cuelga y se cae → soportes que luego se quitan; truco: girar la pieza o cambiar voladizos por chaflanes
