#!/usr/bin/env python3
"""Genera, para cada número de data/publicacion.json:
 - images/compartir/<id>.jpg  (1200x630: la portada del número, sin alterar, sobre fondo oscuro)
 - n/<id>.html                (página con la vista previa propia para redes y chats; lleva a la ficha)
Ejecutar desde la raíz del proyecto:  python3 tools/generar_compartir.py
"""
import json, html, os
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMINIO = 'https://archivoblindado.org'
FONDO = (17, 17, 17)
datos = json.load(open(f'{RAIZ}/data/publicacion.json', encoding='utf-8'))
os.makedirs(f'{RAIZ}/images/compartir', exist_ok=True)
os.makedirs(f'{RAIZ}/n', exist_ok=True)

for e in datos['ejemplares']:
    id_, num, fecha = e['id'], e['numero'], e['fecha_publicacion']
    portada = Image.open(f'{RAIZ}/images/Miniaturas_Refractor/{id_}.jpg').convert('RGB')
    lienzo = Image.new('RGB', (1200, 630), FONDO)
    alto = 570
    ancho = round(portada.width * alto / portada.height)
    portada = portada.resize((ancho, alto), Image.LANCZOS)
    lienzo.paste(portada, ((1200 - ancho) // 2, 30))
    lienzo.save(f'{RAIZ}/images/compartir/{id_}.jpg', quality=88, optimize=True)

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
