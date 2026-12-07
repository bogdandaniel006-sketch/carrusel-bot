# carrusel-bot · carruseles automáticos para TikTok, Instagram, YouTube Shorts y Pinterest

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
| Autorizar (TikTok, YouTube, Pinterest) | Manual, una vez por red | Conecta la cuenta elegida en *red* |
| Hacer vídeo (Remotion + ElevenLabs) | Manual | Renderiza un vídeo de `remotion/src/videos/` y lo publica en TikTok, Reel de Instagram, YouTube Shorts y Pinterest |

## Vídeos
Datos curiosos y tips de impresión 3D en vídeo animado (mismo motor que lamina-bot). Cómo hacer uno nuevo:
**`remotion/GUIA.md`**. Piezas nuevas para impresión 3D en `remotion/src/lib.tsx`: `Bobina` (SILBERG) e `Impresora3D`.

## YouTube Shorts y Pinterest
Los **vídeos** se suben también como **Short de YouTube** y como **Pin de vídeo en Pinterest**; los **carruseles**, como
**Pin de carrusel**. Todos los Pins enlazan a silberg3d.com. Si una red no está conectada, el bot se la salta.

### YouTube (una vez)
1. [console.cloud.google.com](https://console.cloud.google.com) → proyecto nuevo → *APIs y servicios* → activa **YouTube Data API v3**.
2. *Pantalla de consentimiento de OAuth*: tipo **Externo**, añade el permiso `youtube.upload` y pulsa **Publicar la app**
   (pasarla a *En producción*). Si se queda en *Prueba*, el permiso caduca cada 7 días.
3. *Credenciales* → *Crear ID de cliente de OAuth* → **Aplicación web**, con URI de redirección
   `https://<usuario>.github.io/carrusel-bot/callback.html`. Guarda el ID y el secreto en los secretos `YT_CLIENT_ID` y `YT_CLIENT_SECRET`.
4. Workflow **Autorizar** con red = `youtube` y sin código → abre `…/authorize.html`, entra con la cuenta del canal
   (Google avisará de que la app no está verificada: *Configuración avanzada → Ir a…*), copia el código y vuelve a lanzar
   **Autorizar** con red = `youtube` y el código.
5. **Auditoría:** lo que se sube por la API desde un proyecto sin auditar queda **bloqueado en privado para siempre**.
   Pide la auditoría en el [formulario de YouTube API Services](https://support.google.com/youtube/contact/yt_api_form)
   (uso: «subir los vídeos de nuestra propia marca a nuestro propio canal»). Cuando la aprueben, crea la **variable**
   `YT_ACTIVO` = `si` (Settings → Secrets and variables → Actions → *Variables*). Hasta entonces el bot no sube nada a YouTube.

### Pinterest (una vez)
1. Cuenta de **empresa** de Pinterest para SILBERG (con silberg3d.com verificada, mejor).
2. [developers.pinterest.com](https://developers.pinterest.com) → *My apps* → *Connect app*, con política de privacidad
   `https://<usuario>.github.io/carrusel-bot/privacy.html` y URI de redirección `…/callback.html`.
   Guarda el App ID y el secreto en `PINTEREST_APP_ID` y `PINTEREST_APP_SECRET`.
3. Workflow **Autorizar** con red = `pinterest` (igual que YouTube: primero sin código, luego con el código).
4. Pide el acceso **Standard** (*Upgrade*) con un vídeo corto: el inicio de sesión con Pinterest y un Pin creándose.
   Con acceso Trial los Pins solo los ves tú y los de vídeo no funcionan.

### Variables opcionales
| Variable | Por defecto | Para qué |
|---|---|---|
| `YT_ACTIVO` | `no` | `si` para subir a YouTube (tras la auditoría) |
| `YT_PRIVACY` | `public` | `public`, `unlisted` o `private` |
| `PINTEREST_BOARD` | `Impresión 3D · trucos y filamento` | Tablero de los Pins (se crea solo si no existe) |
| `PINTEREST_CARRUSELES` | `si` | `no` para subir solo los vídeos a Pinterest |
