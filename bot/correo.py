"""Envía un aviso por correo (Gmail SMTP) con el contenido de un archivo Markdown.

Uso: python -m bot.correo "<asunto>" <archivo.md>
Variables de entorno (secretos del repo): MAIL_USERNAME (cuenta Gmail que envía),
MAIL_PASSWORD (contraseña de aplicación de Google) y, opcional, MAIL_TO (si falta, se envía a MAIL_USERNAME).
Si no hay credenciales, no hace nada (el aviso por issue de GitHub sigue funcionando).
"""
import html
import os
import re
import smtplib
import sys
from email.message import EmailMessage


def a_html(md: str) -> str:
    partes = re.split(r"```\n?(.*?)```", md, flags=re.S)
    out = []
    for i, p in enumerate(partes):
        if i % 2:  # bloque de código: el texto a copiar
            out.append(f'<pre style="background:#f1f3f5;padding:12px;border-radius:8px;white-space:pre-wrap;font-size:15px">{html.escape(p.strip())}</pre>')
        else:
            keep = re.split(r"(<img [^>]*>)", p)  # deja pasar las miniaturas del carrusel
            seg = []
            for j, k in enumerate(keep):
                if j % 2:
                    seg.append(k)
                else:
                    k = html.escape(k)
                    k = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", k)
                    k = re.sub(r"(?<![\w*])_(.+?)_(?!\w)", r"<i>\1</i>", k)
                    k = re.sub(r"(https?://\S+)", r'<a href="\1">\1</a>', k)
                    seg.append(k.replace("\n", "<br>"))
            out.append("".join(seg))
    return '<div style="font-family:sans-serif;font-size:16px;line-height:1.5">' + "".join(out) + "</div>"


def main() -> None:
    asunto, archivo = sys.argv[1], sys.argv[2]
    user, pwd = os.environ.get("MAIL_USERNAME", "").strip(), os.environ.get("MAIL_PASSWORD", "").replace(" ", "").strip()
    if not user or not pwd:
        print("Correo: faltan los secretos MAIL_USERNAME / MAIL_PASSWORD; no se envía.")
        return
    para = os.environ.get("MAIL_TO", "").strip() or user
    md = open(archivo, encoding="utf-8").read()
    md = re.sub(r"\n*cc @\w+\s*$", "\n", md)  # la mención solo sirve en GitHub
    msg = EmailMessage()
    msg["Subject"], msg["From"], msg["To"] = asunto, f"Bot SILBERG <{user}>", para
    msg.set_content(md)
    msg.add_alternative(a_html(md), subtype="html")
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=30) as s:
        s.login(user, pwd)
        s.send_message(msg)
    print("Correo enviado.")


if __name__ == "__main__":
    main()
