# carrusel-bot · carruseles automáticos para TikTok e Instagram

Bot de **SILBERG (silberg3d.com)**, copia de lamina-bot con temática propia: carruseles con Gemini y vídeos animados con Remotion. Cada día a partir de las 17:30 (hora de Madrid):

1. **Decide** formato, escenario y tipo de gancho según lo que mejor ha funcionado (`bot/brain.py`).
2. **Escribe** textos, título y descripción con Gemini, y **genera** las 3 fotos (Nano Banana).
3. **Monta** los textos con la tipografía de TikTok (`bot/compose.py`).
4. **TikTok:** lo deja como borrador en la bandeja. **Instagram:** lo publica directamente (la API de Instagram no tiene borradores).
5. **Aprende:** lee las estadísticas de TikTok e Instagram (vistas, likes, comentarios, compartidos, guardados) y las suma para decidir el siguiente.

## La temática
Todo lo que define la temática está en **`bot/theme.py`**: la cuenta, los datos reales de SILBERG (precios, envío), los 10 enfoques de carrusel, los escenarios,
los tipos de gancho, el tono y las instrucciones para las fotos. Fotos de referencia opcionales en `assets/refs/`
(`app_*.jpg` = fotos de la bobina de SILBERG, para que salga igual en las fotos; `style_*.jpg` = fotos de estilo).

## Secretos (Settings → Secrets and variables → Actions)
| Secreto | Para qué |
|---|---|
| `GEMINI_API_KEY` | Textos e imágenes |
| `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` | App de TikTok for Developers (otra distinta a la de lamina-bot) |
| `IG_ACCESS_TOKEN` | Token de larga duración de la API de Instagram (se renueva solo) |
| `ELEVENLABS_API_KEY` | Voz de los vídeos (Remotion) |

Si falta TikTok o Instagram, el bot se salta esa red y sigue con la otra.

## Workflows (pestaña Actions)
| Workflow | Cuándo | Para qué |
|---|---|---|
| Preparar carrusel | Diario 17:30 | Genera y envía. *Run workflow* + *force* para mandarlo ya |
| Métricas y aprendizaje | 2 veces al día | Estadísticas de TikTok e Instagram |
| Informe semanal | Domingo | Resumen por email (issue) |
| Vista previa (sin subir) | Manual | Carrusel de prueba en `docs/preview/` |
| Autorizar TikTok | Manual, una vez | Conecta la cuenta de TikTok |
| Hacer vídeo (Remotion + ElevenLabs) | Manual | Renderiza un vídeo de `remotion/src/videos/` y lo publica en TikTok + Reel de Instagram |

## Vídeos
Datos curiosos y tips de impresión 3D en vídeo animado (mismo motor que lamina-bot). Cómo hacer uno nuevo:
**`remotion/GUIA.md`**. Piezas nuevas para impresión 3D en `remotion/src/lib.tsx`: `Bobina` (SILBERG) e `Impresora3D`.
