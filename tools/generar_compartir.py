#!/usr/bin/env python3
"""Genera, para cada número de data/publicacion.json:
 - images/compartir/<id>.jpg  (1200x630, apaisada: la parte de arriba de la portada, recortada del PDF a 200 ppp)
 - n/<id>.html                (página con la vista previa propia para redes y chats; lleva a la ficha)

Ejecutar desde la raíz del proyecto:  python3 tools/generar_compartir.py
Necesita: pdftoppm (poppler) y Pillow. Para un número nuevo, además OpenCV (opencv-python-headless) para
localizar la portada dentro de la hoja del PDF (se compara con su miniatura de images/Miniaturas_Refractor);
el resultado se guarda en tools/recortes_compartir.json (x, y, ancho, alto a 100 ppp).
"""
import json, html, os, subprocess, tempfile
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMINIO = 'https://archivoblindado.org'
RECORTES = f'{RAIZ}/tools/recortes_compartir.json'
datos = json.load(open(f'{RAIZ}/data/publicacion.json', encoding='utf-8'))
recortes = json.load(open(RECORTES, encoding='utf-8')) if os.path.exists(RECORTES) else {}
os.makedirs(f'{RAIZ}/images/compartir', exist_ok=True)
os.makedirs(f'{RAIZ}/n', exist_ok=True)


def localizar_portada(id_, tmp):
    """Busca la portada (miniatura) dentro de la primera hoja del PDF a 100 ppp. Devuelve (x, y, ancho, alto)."""
    import cv2, numpy as np
    base = f'{tmp}/{id_}_100'
    subprocess.run(['pdftoppm', '-r', '100', '-f', '1', '-l', '1', '-png', f'{RAIZ}/pdf/{id_}.pdf', base], check=True)
    hoja = cv2.imread(f'{base}-1.png', 0)
    mini = cv2.imread(f'{RAIZ}/images/Miniaturas_Refractor/{id_}.jpg', 0)
    hoja = cv2.copyMakeBorder(hoja, 150, 150, 150, 150, cv2.BORDER_CONSTANT, value=255)
    mejor = (-1, None)
    for s in np.linspace(0.6, 3.2, 53):
        t = cv2.resize(mini, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        if t.shape[0] >= hoja.shape[0] or t.shape[1] >= hoja.shape[1]:
            continue
        a = cv2.resize(hoja, None, fx=0.25, fy=0.25)
        b = cv2.resize(t, None, fx=0.25, fy=0.25)
        if b.shape[0] >= a.shape[0] or b.shape[1] >= a.shape[1]:
            continue
        _, mx, _, loc = cv2.minMaxLoc(cv2.matchTemplate(a, b, cv2.TM_CCOEFF_NORMED))
        if mx > mejor[0]:
            mejor = (mx, (int(loc[0] / 0.25) - 150, int(loc[1] / 0.25) - 150, t.shape[1], t.shape[0]))
    return list(mejor[1])


with tempfile.TemporaryDirectory() as tmp:
    for e in datos['ejemplares']:
        id_, num, fecha = e['id'], e['numero'], e['fecha_publicacion']
        if id_ not in recortes:
            recortes[id_] = localizar_portada(id_, tmp)
            json.dump(recortes, open(RECORTES, 'w', encoding='utf-8'), indent=1)
        x, y, w, h = [v * 2 for v in recortes[id_]]          # de 100 ppp a 200 ppp
        base = f'{tmp}/{id_}_200'
        subprocess.run(['pdftoppm', '-r', '200', '-f', '1', '-l', '1', '-png', f'{RAIZ}/pdf/{id_}.pdf', base], check=True)
        hoja = Image.open(f'{base}-1.png').convert('RGB')
        alto_recorte = round(w * 630 / 1200)                  # parte de arriba de la portada, en proporción 1200x630
        lienzo = Image.new('RGB', (w, alto_recorte), 'white')  # blanco si el recorte se sale de la hoja
        lienzo.paste(hoja, (-x, -y))
        lienzo.resize((1200, 630), Image.LANCZOS).save(f'{RAIZ}/images/compartir/{id_}.jpg', quality=88, optimize=True)

        titulo = f'Refractor Nº {num} · fanzine · Archivo Blindado'
        desc = f'Refractor Nº {num} ({fecha}). Fanzine anarquista escaneado y con su texto transcrito, para leer y descargar en Archivo Blindado.'
        ficha = f'{DOMINIO}/ficha_numero.html?id={id_}'
        img = f'{DOMINIO}/images/compartir/{id_}.jpg'
        t, d = html.escape(titulo, quote=True), html.escape(desc, quote=True)
        pagina = f'''<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{t}</title>
    <meta name="description" content="{d}">
    <meta name="robots" content="noindex, follow">
    <link rel="canonical" href="{ficha}">
    <meta http-equiv="refresh" content="0; url=../ficha_numero.html?id={id_}">

    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Archivo Blindado">
    <meta property="og:locale" content="es_ES">
    <meta property="og:title" content="{t}">
    <meta property="og:description" content="{d}">
    <meta property="og:url" content="{ficha}">
    <meta property="og:image" content="{img}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Portada de Refractor Nº {num}">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{t}">
    <meta name="twitter:description" content="{d}">
    <meta name="twitter:image" content="{img}">
    <link rel="icon" type="image/png" sizes="32x32" href="../images/Favicon_32_32.png?v=1">
</head>
<body>
    <p><a href="../ficha_numero.html?id={id_}">Ir a Refractor Nº {num}</a></p>
    <script>window.location.replace('../ficha_numero.html?id={id_}' + window.location.hash);</script>
</body>
</html>
'''
        open(f'{RAIZ}/n/{id_}.html', 'w', encoding='utf-8').write(pagina)
        print('ok', id_)
