#!/usr/bin/env python3
"""PDF del texto de cada número de Refractor (el botón «Texto en PDF» de la ficha descarga estos archivos).

Genera, para cada número de data/publicacion.json:
 - pdf/N_Refractor_XX_texto.pdf   (A4, el texto de los artículos con el diseño de la web)
 - pdf/Refractor_Completo_texto.pdf  (recopilación: portada con las seis portadas, índice y todos los números)
 - index.html: tamaño real y enlace del botón «Texto en PDF» de la portada general
 - actualiza «peso_pdf_texto» en data/publicacion.json con el tamaño real del archivo
 - apunta en tools/texto_pdf_control.json qué datos se usaron, para detectar PDF desactualizados

Uso (desde la raíz del proyecto):
  python3 tools/generar_texto_pdf.py              regenera solo los números cuyo PDF está desactualizado
  python3 tools/generar_texto_pdf.py --todos      regenera todos
  python3 tools/generar_texto_pdf.py 03 06        regenera esos números
  python3 tools/generar_texto_pdf.py --comprobar  NO genera nada: avisa (código de salida 1) si algún PDF
                                                  no corresponde a los datos actuales. Solo usa Python estándar.

NORMA: la recopilación contiene TODOS los artículos, así que se regenera siempre que cambie cualquiera.
Si cambia cualquier dato de un número (artículos, autores, fecha, precio, tirada, tamaño, firmas),
o el diseño de este script, hay que ejecutar este script y subir los PDF junto con el cambio.
La comprobación de arriba lo exige: la ejecutan el hook de commit (.githooks/pre-commit) y GitHub Actions.

Necesita (solo para generar): pdftoppm (poppler), Pillow y Playwright con Chrome.
"""
import hashlib, json, os, re, subprocess, sys, tempfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTROL = f'{RAIZ}/tools/texto_pdf_control.json'
RECORTES = f'{RAIZ}/tools/recortes_compartir.json'
ESTE_SCRIPT = os.path.abspath(__file__)
GLOBAL_ID = 'Refractor_Completo'
GLOBAL_PDF = f'{RAIZ}/pdf/Refractor_Completo_texto.pdf'
INDEX = f'{RAIZ}/index.html'


def leer(ruta):
    with open(ruta, encoding='utf-8') as f:
        return f.read()


def sha(datos):
    if isinstance(datos, str):
        datos = datos.encode('utf-8')
    return hashlib.sha256(datos).hexdigest()


def sha_archivo(ruta):
    h = hashlib.sha256()
    with open(ruta, 'rb') as f:
        for bloque in iter(lambda: f.read(1 << 20), b''):
            h.update(bloque)
    return h.hexdigest()


def nombre_pdf(id_):
    return f'{id_}_texto.pdf'


def formatear_peso(n):
    kb = n / 1024
    return f'{kb / 1024:.2f} MB' if kb >= 1024 else f'{round(kb)} KB'


def constantes_firmas():
    """Las reglas de firma son las de la web (js/articulos-comunes.js): se leen de ahí para que no se desincronicen."""
    js = leer(f'{RAIZ}/js/articulos-comunes.js')

    def lista(nombre):
        m = re.search(rf'const {nombre} = \[(.*?)\];', js, re.S)
        return re.findall(r"'([^']*)'", m.group(1))

    entradilla = re.search(r"const ARTICULO_CON_ENTRADILLA = '([^']*)'", js).group(1)
    return lista('NUMEROS_FIRMA_EN_EL_TEXTO'), lista('ARTICULOS_SIN_FIRMA_GENERADA'), entradilla


def datos_numero(pub, arts, ej):
    """Todo lo que influye en el contenido del PDF de un número."""
    num = ej['numero']
    lista = [a for a in arts if a['numero'] == num]
    autores = {a['id']: a['nombre'] for a in pub['autores']}
    firma_texto, sin_firma, entradilla = constantes_firmas()
    return {
        'ejemplar': {k: ej.get(k) for k in ('id', 'numero', 'fecha_publicacion', 'precio', 'tirada', 'tamaño', 'paginas_procesadas')},
        'articulos': lista,
        'autores': {a.get('autor_id'): autores.get(a.get('autor_id')) for a in lista},
        'reglas_firma': [firma_texto, sin_firma, entradilla],
    }


def huella_entrada(pub, arts, ej):
    """Huella de los datos y de los archivos visuales que usa el PDF. Si cambia, el PDF está desactualizado."""
    partes = [json.dumps(datos_numero(pub, arts, ej), sort_keys=True, ensure_ascii=False), sha(leer(ESTE_SCRIPT))]
    for ruta in ['images/Logo.svg', 'images/Vector.svg', 'images/Base_BG_FIcha.jpg', f'pdf/{ej["id"]}.pdf',
                 'fonts/OpenSans-Regular.ttf', 'fonts/OpenSans-SemiBold.ttf', 'fonts/OpenSans-ExtraBold.ttf',
                 'fonts/RobotoCondensed-4.ttf', 'fonts/RobotoCondensed-5.ttf']:
        partes.append(sha_archivo(f'{RAIZ}/{ruta}'))
    if os.path.exists(RECORTES):
        partes.append(json.dumps(json.load(open(RECORTES, encoding='utf-8')).get(ej['id']), sort_keys=True))
    return sha('|'.join(partes))


def comprobar(pub, arts, ejemplares, control):
    """Devuelve la lista de problemas (vacía si todo está al día)."""
    problemas = []
    for ej in ejemplares:
        id_ = ej['id']
        ruta = f'{RAIZ}/pdf/{nombre_pdf(id_)}'
        c = control.get(id_)
        if not os.path.exists(ruta):
            problemas.append(f'{id_}: falta pdf/{nombre_pdf(id_)}')
            continue
        if not c:
            problemas.append(f'{id_}: el PDF de texto no está registrado en tools/texto_pdf_control.json')
            continue
        if c.get('entrada') != huella_entrada(pub, arts, ej):
            problemas.append(f'{id_}: los datos del número (o el diseño del PDF) han cambiado y pdf/{nombre_pdf(id_)} está desactualizado')
        if c.get('pdf_sha256') != sha_archivo(ruta):
            problemas.append(f'{id_}: pdf/{nombre_pdf(id_)} no es el archivo que generó el script (se ha modificado a mano)')
        if ej.get('peso_pdf_texto') != formatear_peso(os.path.getsize(ruta)):
            problemas.append(f'{id_}: «peso_pdf_texto» ({ej.get("peso_pdf_texto")}) no coincide con el tamaño real ({formatear_peso(os.path.getsize(ruta))})')
    problemas += comprobar_global(pub, arts, control)
    return problemas


def huella_global(pub, arts):
    """La recopilación depende de TODOS los números: su huella reúne la de cada uno."""
    return sha('|'.join(huella_entrada(pub, arts, e) for e in sorted(pub['ejemplares'], key=lambda e: e['numero'])))


def leer_index_pdf_texto():
    """(url, tamaño) del botón «Texto en PDF» de la portada general, tal como están escritos en index.html."""
    html = leer(INDEX)
    url = re.search(r'pdf-text-url="([^"]*)"', html)
    peso = re.search(r'pdf-text-size="([^"]*)"', html)
    return (url.group(1) if url else None, peso.group(1) if peso else None)


def comprobar_global(pub, arts, control):
    problemas = []
    nombre = 'pdf/Refractor_Completo_texto.pdf'
    c = control.get(GLOBAL_ID)
    if not os.path.exists(GLOBAL_PDF):
        return [f'{GLOBAL_ID}: falta {nombre}']
    if not c:
        return [f'{GLOBAL_ID}: la recopilación no está registrada en tools/texto_pdf_control.json']
    if c.get('entrada') != huella_global(pub, arts):
        problemas.append(f'{GLOBAL_ID}: los datos de algún número (o el diseño del PDF) han cambiado y {nombre} (la recopilación) está desactualizado')
    if c.get('pdf_sha256') != sha_archivo(GLOBAL_PDF):
        problemas.append(f'{GLOBAL_ID}: {nombre} no es el archivo que generó el script (se ha modificado a mano)')
    url, peso = leer_index_pdf_texto()
    if url != './pdf/Refractor_Completo_texto.pdf':
        problemas.append(f'{GLOBAL_ID}: el botón «Texto en PDF» de index.html no apunta a {nombre}')
    if peso != formatear_peso(os.path.getsize(GLOBAL_PDF)).replace('.', ','):
        problemas.append(f'{GLOBAL_ID}: el tamaño que muestra index.html ({peso}) no coincide con el real ({formatear_peso(os.path.getsize(GLOBAL_PDF)).replace(".", ",")})')
    return problemas


# ----------------------------------------------------------------------------------------------------------
# Generación (necesita pdftoppm, Pillow y Playwright)
# ----------------------------------------------------------------------------------------------------------
def md(p):
    return re.sub(r'\*(.*?)\*', r'<em>\1</em>', re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', p))


def firma(a, nombre, reglas):
    firma_texto, sin_firma, entradilla = reglas
    if a.get('sin_firma') or a['id'] in sin_firma or a['numero'] in firma_texto:
        return ''
    lugar = fecha = ''
    lf = a.get('lugar_fecha_publicacion') or ''
    if lf:
        partes = lf.split(',')
        if len(partes) > 1:
            lugar, fecha = partes[0].strip(), ','.join(partes[1:]).strip()
        else:
            fecha = partes[0].strip()
    h = '<div class="firma">'
    if a['id'] == entradilla:
        h += '<p class="firma-intro">por los refractarios,</p>'
    if nombre:
        h += f'<p class="firma-nombre">{nombre}</p>'
    if lugar and fecha:
        h += f'<p class="firma-fecha">{lugar}. {fecha}</p>'
    elif lugar:
        h += f'<p class="firma-fecha">{lugar}</p>'
    elif fecha:
        h += f'<p class="firma-fecha">{fecha}</p>'
    return h + '</div>'


def articulo(a, autores, reglas):
    parrafos = [p for p in a['contenido'].split('\n\n') if p.strip()]
    sub = ''
    if parrafos and parrafos[0].startswith('*') and parrafos[0].endswith('*'):
        sub = '<h4>' + re.sub(r'^\*+|\*+$', '', parrafos.pop(0)) + '</h4>'
    cuerpo = ''
    for p in parrafos:
        t = md(p)
        cuerpo += f'<p class="acot">{t[2:]}</p>' if t.startswith('^^') else f'<p>{t}</p>'
    nombre = autores.get(a.get('autor_id')) or a['autor']
    return (f'<article><div class="cab"><span class="regla"></span><h3>{a["titulo"]}</h3>{sub}</div>'
            f'<div class="cuerpo">{cuerpo}</div>{firma(a, nombre, reglas)}</article>')


def clave_pagina(a):
    m = re.match(r'\d+', str(a['pagina']))
    return (int(m.group()) if m else 0, int(a.get('orden_en_pagina') or 0))


def recortar_portada(id_, destino, tmp):
    """Recorta la portada (no la hoja entera) del PDF original; las coordenadas están en tools/recortes_compartir.json."""
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None
    x, y, w, h = json.load(open(RECORTES, encoding='utf-8'))[id_]
    base = f'{tmp}/{id_}_100'
    subprocess.run(['pdftoppm', '-r', '100', '-f', '1', '-l', '1', '-png', f'{RAIZ}/pdf/{id_}.pdf', base], check=True)
    hoja = Image.open(f'{base}-1.png').convert('RGB')
    lienzo = Image.new('RGB', (w, h), 'white')
    lienzo.paste(hoja, (-x, -y))
    lienzo.save(destino, quality=88, optimize=True)


def estilos(titulo, F):
    """Hoja de estilos común de todos los PDF de texto (números y recopilación)."""
    return f'''<style>
@font-face{{font-family:'Open Sans';font-weight:400;src:url('{F}/fonts/OpenSans-Regular.ttf')}}
@font-face{{font-family:'Open Sans';font-weight:600;src:url('{F}/fonts/OpenSans-SemiBold.ttf')}}
@font-face{{font-family:'Open Sans';font-weight:700;src:url('{F}/fonts/OpenSans-SemiBold.ttf')}}
@font-face{{font-family:'Open Sans';font-weight:800;src:url('{F}/fonts/OpenSans-ExtraBold.ttf')}}
@font-face{{font-family:'Roboto Condensed';font-weight:400;src:url('{F}/fonts/RobotoCondensed-4.ttf')}}
@font-face{{font-family:'Roboto Condensed';font-weight:500;src:url('{F}/fonts/RobotoCondensed-5.ttf')}}
:root{{--rojo:#CF0511;--rojo-vivo:#E30613;--tinta:#101828;--gris:#667085;--gris2:#475467;--linea:#E4E7EC}}
@page{{size:A4;margin:26mm 24mm 24mm 24mm;
 @top-left-corner{{content:'';background:var(--rojo);margin-bottom:22.8mm}}
 @top-left{{content:'';background:var(--rojo);margin-bottom:22.8mm}}
 @top-center{{content:'';background:var(--rojo);margin-bottom:22.8mm}}
 @top-right{{content:'';background:var(--rojo);margin-bottom:22.8mm}}
 @top-right-corner{{content:'';background:var(--rojo);margin-bottom:22.8mm}}
 @bottom-left{{content:"ARCHIVO BLINDADO  ·  {titulo}";font:500 7.5pt 'Roboto Condensed';letter-spacing:.08em;color:var(--gris);vertical-align:top;padding-top:6mm}}
 @bottom-right{{content:counter(page);font:600 8pt 'Open Sans';color:var(--tinta);vertical-align:top;padding-top:6mm}}}}
@page portada{{margin:0;@top-left-corner{{content:none;background:none}}@top-left{{content:none;background:none}}@top-center{{content:none;background:none}}@top-right{{content:none;background:none}}@top-right-corner{{content:none;background:none}}@bottom-left{{content:none}}@bottom-right{{content:none}}}}
*{{box-sizing:border-box}} body{{margin:0;font-family:'Open Sans',sans-serif;color:var(--tinta);-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.portada:before{{content:'';position:absolute;top:0;left:0;right:0;height:3.2mm;background:var(--rojo);z-index:3}}
.portada{{page:portada;height:297mm;position:relative;background:#FAFAFA;overflow:hidden;break-after:page}}
.p-cab{{position:absolute;top:3.2mm;left:0;right:0;height:26mm;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 24mm}}
.p-cab img{{height:11mm}}
.p-hero{{position:absolute;top:29.2mm;left:0;right:0;height:112mm;background:#7D030A url('{F}/images/Base_BG_FIcha.jpg') center top/cover}}
.p-hero:after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(0,0,0,.42))}}
.p-hero .logo{{position:absolute;left:24mm;top:48mm;width:92mm;z-index:2}} .p-hero .anios{{position:absolute;left:24mm;top:63mm;color:#fff;font:400 17pt 'Open Sans';z-index:2}}
.p-cover{{position:absolute;left:24mm;top:108mm;width:92mm;box-shadow:0 2mm 7mm rgba(16,24,40,.28);background:#fff;border:.25mm solid #D5D7DA}}
.p-cover img{{display:block;width:100%}}
.p-info{{position:absolute;left:124mm;right:24mm;top:160mm}}
.p-info h1{{margin:0 0 3mm;font:800 22.5pt/1 'Open Sans';white-space:nowrap;letter-spacing:-.02em}}
.p-info .meta{{font:400 10pt/1.5 'Open Sans';color:var(--gris);margin:0 0 6mm}}
.p-info .chip{{display:block;width:max-content;border:.25mm solid #D5D7DA;background:#fff;padding:1.6mm 3.4mm;font:600 8.5pt 'Open Sans';margin:0 2mm 2mm 0}}
.p-pie{{position:absolute;left:24mm;right:24mm;bottom:16mm;display:flex;justify-content:space-between;align-items:flex-end;border-top:.25mm solid var(--linea);padding-top:5mm;font:400 8pt/1.5 'Open Sans';color:var(--gris)}}
.p-pie b{{color:var(--tinta);font-weight:600}}
.indice{{break-after:page}}
.etiqueta{{font:500 8.5pt 'Roboto Condensed';letter-spacing:.14em;color:var(--gris);margin:0 0 9mm}}
.indice h2{{font:800 22pt/1.1 'Open Sans';letter-spacing:-.02em;margin:0 0 9mm}}
.indice ul{{list-style:none;margin:0;padding:0}} .indice li{{display:flex;align-items:baseline;gap:4mm;padding:4.2mm 0;border-bottom:.25mm solid var(--linea)}}
.i-tit{{flex:1;font:800 10.5pt/1.25 'Open Sans';letter-spacing:-.01em}} .i-aut{{font:400 9.5pt 'Open Sans';color:var(--gris2)}} .i-pag{{font:600 9pt 'Open Sans';color:var(--rojo);min-width:10mm;text-align:right}}
.hoja{{break-before:page}} .hoja:first-of-type{{break-before:auto}}
article{{margin:0 0 13mm}} .cab{{break-inside:avoid;break-after:avoid}} .regla{{display:block;width:12mm;height:1.1mm;background:var(--rojo);margin-bottom:5mm}}
article h3{{font:800 19pt/1.1 'Open Sans';letter-spacing:-.02em;margin:0 0 2.5mm;break-after:avoid}}
article h4{{font:700 11pt/1.3 'Open Sans';text-transform:uppercase;color:var(--rojo-vivo);margin:0 0 6mm;break-after:avoid}}
.cuerpo{{margin-top:5mm}} .cuerpo p{{margin:0 0 4.6mm;font:400 10pt/1.62 'Open Sans';orphans:3;widows:3}} .cuerpo strong{{font-weight:700}}
.cuerpo p.acot{{font:400 8.5pt/1.4 'Roboto Condensed'}}
.firma{{margin-top:7mm;break-inside:avoid}} .firma p{{margin:0}} .firma-intro{{font:italic 400 10pt 'Open Sans';color:var(--gris)}} .firma-nombre{{font:700 11pt 'Open Sans';margin-top:1mm!important}} .firma-fecha{{font:400 10.5pt 'Open Sans';color:var(--gris2);margin-top:1mm!important}}
.final{{break-before:page;display:flex;flex-direction:column;justify-content:center;height:215mm;text-align:left}}
.final img{{width:46mm;margin-bottom:9mm}} .final p{{font:400 10pt/1.65 'Open Sans';color:var(--gris2);max-width:120mm;margin:0 0 4mm}} .final .url{{font:600 10pt 'Open Sans';color:var(--rojo)}}
</style>'''


def construir_html(pub, arts, ej, ruta_portada):
    num = ej['numero']
    titulo = f'REFRACTOR {num}'
    lista = sorted([a for a in arts if a['numero'] == num], key=clave_pagina)
    autores = {a['id']: a['nombre'] for a in pub['autores']}
    reglas = constantes_firmas()
    nom = lambda a: autores.get(a.get('autor_id')) or a['autor']
    indice = ''.join(f'<li><span class="i-tit">{a["titulo"]}</span><span class="i-aut">{nom(a)}</span><span class="i-pag">p. {a["pagina"]}</span></li>' for a in lista)
    paginas = {}
    for a in lista:
        paginas.setdefault(str(a['pagina']), []).append(a)
    secciones = ''.join(
        f'<section class="hoja"><p class="etiqueta">{titulo} &nbsp;|&nbsp; {"PÁGINAS" if " y " in pg else "PÁGINA"} {pg}</p>' + ''.join(articulo(a, autores, reglas) for a in lst) + '</section>'
        for pg, lst in paginas.items())
    F = 'file://' + RAIZ
    meta = ' • '.join(x for x in [ej.get('fecha_publicacion'), ej.get('precio'), ('Tirada: ' + ej['tirada']) if ej.get('tirada') else ''] if x)
    n = ej['paginas_procesadas']
    datos = f"{n} {'página' if n == 1 else 'páginas'} • Tamaño: {ej['tamaño']}"
    n_art = len(lista)
    chip_art = f'{n_art} {"artículo" if n_art == 1 else "artículos"}'
    return f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>{titulo} · texto · Archivo Blindado</title>{estilos(titulo, F)}</head><body>
<section class="portada"><div class="p-cab"><img src="{F}/images/Logo.svg" alt=""></div>
<div class="p-hero"><img class="logo" src="{F}/images/Vector.svg" alt="REFRACTOR"><div class="anios">1998 • 1999</div></div>
<div class="p-cover"><img src="file://{ruta_portada}" alt=""></div>
<div class="p-info"><h1>{titulo}</h1><p class="meta">{meta}</p><span class="chip">{datos}</span><span class="chip">{chip_art}</span></div>
<div class="p-pie"><span><b>Archivo Blindado</b> · archivoblindado.org</span><span>Licencia CC BY-NC-SA 4.0</span></div></section>
<section class="indice"><p class="etiqueta">{titulo} &nbsp;|&nbsp; EN ESTE NÚMERO</p><h2>Artículos</h2><ul>{indice}</ul></section>
{secciones}
<section class="final"><img src="{F}/images/Logo.svg" alt=""><p>Texto transcrito de los artículos de Refractor {num}, fanzine publicado el {ej.get('fecha_publicacion')}. Puedes ver el número completo, con las páginas escaneadas, en:</p><p class="url">archivoblindado.org</p></section>
</body></html>'''


def construir_html_global(pub, arts, portadas):
    """Recopilación: portada con las seis portadas, índice general, un capítulo por número y página final."""
    ejs = sorted(pub['ejemplares'], key=lambda e: e['numero'])
    autores = {a['id']: a['nombre'] for a in pub['autores']}
    reglas = constantes_firmas()
    nom = lambda a: autores.get(a.get('autor_id')) or a['autor']
    F = 'file://' + RAIZ
    titulo = 'REFRACTOR'
    n_art = sum(1 for a in arts if a['numero'] in {e['numero'] for e in ejs})
    rejilla = ''.join(
        f'<div class="g-it"><div class="im"><img src="file://{portadas[e["id"]]}" alt=""></div><div class="nu">Nº {e["numero"]}</div><div class="fe">{e.get("fecha_publicacion", "")}</div></div>'
        for e in ejs)
    indice = ''
    cuerpo = ''
    for e in ejs:
        lista = sorted([a for a in arts if a['numero'] == e['numero']], key=clave_pagina)
        indice += f'<div class="ind-num"><span>REFRACTOR {e["numero"]}</span><span class="ind-fe">{e.get("fecha_publicacion", "")}</span></div><ul>' + ''.join(
            f'<li><span class="i-tit">{a["titulo"]}</span><span class="i-aut">{nom(a)}</span><span class="i-pag">p. {a["pagina"]}</span></li>' for a in lista) + '</ul>'
        meta = ' • '.join(x for x in [e.get('fecha_publicacion'), e.get('precio'), ('Tirada: ' + e['tirada']) if e.get('tirada') else ''] if x)
        n = e['paginas_procesadas']
        datos = f"{n} {'página' if n == 1 else 'páginas'} • Tamaño: {e['tamaño']}"
        cuerpo += (f'<section class="cap"><div class="cap-cover"><img src="file://{portadas[e["id"]]}" alt=""></div>'
                   f'<div class="cap-info"><p class="etiqueta">REFRACTOR &nbsp;|&nbsp; Nº {e["numero"]}</p><h2>REFRACTOR {e["numero"]}</h2><p class="meta">{meta}</p>'
                   f'<span class="chip">{datos}</span><span class="chip">{len(lista)} {"artículo" if len(lista) == 1 else "artículos"}</span></div></section>')
        paginas = {}
        for a in lista:
            paginas.setdefault(str(a['pagina']), []).append(a)
        cuerpo += ''.join(
            f'<section class="hoja"><p class="etiqueta">REFRACTOR {e["numero"]} &nbsp;|&nbsp; {"PÁGINAS" if " y " in pg else "PÁGINA"} {pg}</p>' + ''.join(articulo(a, autores, reglas) for a in lst) + '</section>'
            for pg, lst in paginas.items())
    extra = """<style>
.p-hero.g{height:63mm} .p-hero.g .logo{top:14mm} .p-hero.g .anios{top:29mm}
.g-tit{position:absolute;left:24mm;right:24mm;top:101mm} .g-tit h1{margin:0 0 2mm;font:800 24pt/1 'Open Sans';letter-spacing:-.02em} .g-tit p{margin:0;font:400 10.5pt/1.5 'Open Sans';color:var(--gris)}
.g-rej{position:absolute;left:24mm;right:24mm;top:122mm;display:grid;grid-template-columns:repeat(3,42mm);justify-content:space-between;row-gap:5mm}
.g-it{width:42mm} .g-it .im{width:42mm;height:59mm;background:#fff;border:.25mm solid #D5D7DA;box-shadow:0 1.2mm 4mm rgba(16,24,40,.22);display:flex;align-items:center;justify-content:center;overflow:hidden}
.g-it .im img{max-width:100%;max-height:100%;display:block} .g-it .nu{margin-top:2.2mm;font:800 9.5pt 'Open Sans';color:var(--tinta)} .g-it .fe{font:400 8pt 'Open Sans';color:var(--gris)}
.indice{break-after:page} .ind-num{display:flex;justify-content:space-between;align-items:baseline;margin:6.5mm 0 .5mm;padding-bottom:1.6mm;border-bottom:.6mm solid var(--rojo);font:800 11pt 'Open Sans';letter-spacing:-.01em;break-after:avoid}
.ind-num:first-of-type{margin-top:0} .ind-fe{font:400 8.5pt 'Open Sans';color:var(--gris)} .indice li{padding:1.9mm 0;break-inside:avoid}
.cap{break-before:page;display:flex;gap:11mm;align-items:center;height:215mm;break-after:page}
.cap-cover{width:80mm;flex:none;box-shadow:0 2mm 7mm rgba(16,24,40,.28);border:.25mm solid #D5D7DA;background:#fff} .cap-cover img{display:block;width:100%}
.cap-info h2{margin:0 0 3mm;font:800 24pt/1 'Open Sans';letter-spacing:-.02em;white-space:nowrap} .cap-info .meta{font:400 10pt/1.5 'Open Sans';color:var(--gris);margin:0 0 6mm}
.cap-info .chip{display:block;width:max-content;border:.25mm solid #D5D7DA;background:#fff;padding:1.6mm 3.4mm;font:600 8.5pt 'Open Sans';margin:0 2mm 2mm 0}
.cap+.hoja{break-before:auto}
</style>"""
    return f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Refractor · recopilación de artículos · Archivo Blindado</title>{estilos(titulo, F)}{extra}</head><body>
<section class="portada"><div class="p-cab"><img src="{F}/images/Logo.svg" alt=""></div>
<div class="p-hero g"><img class="logo" src="{F}/images/Vector.svg" alt="REFRACTOR"><div class="anios">1998 • 1999</div></div>
<div class="g-tit"><h1>Recopilación de artículos</h1><p>{len(ejs)} números • {n_art} artículos</p></div>
<div class="g-rej">{rejilla}</div>
<div class="p-pie"><span><b>Archivo Blindado</b> · archivoblindado.org</span><span>Licencia CC BY-NC-SA 4.0</span></div></section>
<section class="indice"><p class="etiqueta">REFRACTOR &nbsp;|&nbsp; EN ESTA RECOPILACIÓN</p><h2>Artículos</h2>{indice}</section>
{cuerpo}
<section class="final"><img src="{F}/images/Logo.svg" alt=""><p>Texto transcrito de los artículos de Refractor, fanzine publicado entre 1998 y 1999. Puedes ver cada número completo, con las páginas escaneadas, en:</p><p class="url">archivoblindado.org</p></section>
</body></html>'''


def actualizar_index(peso):
    """Escribe en index.html el enlace y el tamaño real del botón «Texto en PDF» de la portada general."""
    html = leer(INDEX)
    peso = peso.replace('.', ',')
    html = re.sub(r'(<download-dropdown pdf-url="[^"]*" pdf-size="[^"]*") (?:pdf-text-url="[^"]*" )?pdf-text-size="[^"]*"',
                  rf'\1 pdf-text-url="./pdf/Refractor_Completo_texto.pdf" pdf-text-size="{peso}"', html, count=1)
    with open(INDEX, 'w', encoding='utf-8') as f:
        f.write(html)


def actualizar_peso(id_, peso):
    """Cambia «peso_pdf_texto» de ese número en data/publicacion.json sin reformatear el resto del archivo."""
    ruta = f'{RAIZ}/data/publicacion.json'
    texto = leer(ruta)
    i = texto.index(f'"id": "{id_}"')
    m = re.compile(r'"peso_pdf_texto": "[^"]*"').search(texto, i)
    nuevo = texto[:m.start()] + f'"peso_pdf_texto": "{peso}"' + texto[m.end():]
    with open(ruta, 'w', encoding='utf-8') as f:
        f.write(nuevo)


def generar(ids):
    from playwright.sync_api import sync_playwright
    pub = json.load(open(f'{RAIZ}/data/publicacion.json', encoding='utf-8'))
    arts = json.load(open(f'{RAIZ}/data/articulos.json', encoding='utf-8'))
    control = json.load(open(CONTROL, encoding='utf-8')) if os.path.exists(CONTROL) else {}
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        nav = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--allow-file-access-from-files'])
        for ej in [e for e in pub['ejemplares'] if e['id'] in ids]:
            id_ = ej['id']
            portada = f'{tmp}/{id_}_portada.jpg'
            recortar_portada(id_, portada, tmp)
            ruta_html = f'{tmp}/{id_}.html'
            with open(ruta_html, 'w', encoding='utf-8') as f:
                f.write(construir_html(pub, arts, ej, portada))
            destino = f'{RAIZ}/pdf/{nombre_pdf(id_)}'
            pg = nav.new_page()
            pg.goto('file://' + ruta_html)
            pg.wait_for_timeout(1200)
            pg.pdf(path=destino, prefer_css_page_size=True, print_background=True)
            pg.close()
            actualizar_peso(id_, formatear_peso(os.path.getsize(destino)))
            control[id_] = {'pdf_sha256': sha_archivo(destino), 'bytes': os.path.getsize(destino)}
            print(f'{id_}: {nombre_pdf(id_)} ({formatear_peso(os.path.getsize(destino))})')
        # La recopilación contiene todos los números: se regenera siempre que se regenere alguno (o con --todos).
        portadas = {}
        for ej in pub['ejemplares']:
            portadas[ej['id']] = f'{tmp}/{ej["id"]}_portada.jpg'
            if not os.path.exists(portadas[ej['id']]):
                recortar_portada(ej['id'], portadas[ej['id']], tmp)
        ruta_html = f'{tmp}/{GLOBAL_ID}.html'
        with open(ruta_html, 'w', encoding='utf-8') as f:
            f.write(construir_html_global(pub, arts, portadas))
        pg = nav.new_page()
        pg.goto('file://' + ruta_html)
        pg.wait_for_timeout(1500)
        pg.pdf(path=GLOBAL_PDF, prefer_css_page_size=True, print_background=True)
        pg.close()
        actualizar_index(formatear_peso(os.path.getsize(GLOBAL_PDF)))
        control[GLOBAL_ID] = {'pdf_sha256': sha_archivo(GLOBAL_PDF), 'bytes': os.path.getsize(GLOBAL_PDF)}
        print(f'{GLOBAL_ID}: Refractor_Completo_texto.pdf ({formatear_peso(os.path.getsize(GLOBAL_PDF))})')
        nav.close()
    # La huella se calcula al final, con los datos ya definitivos (incluido el peso escrito en publicacion.json).
    pub = json.load(open(f'{RAIZ}/data/publicacion.json', encoding='utf-8'))
    for ej in pub['ejemplares']:
        if ej['id'] in ids:
            control[ej['id']]['entrada'] = huella_entrada(pub, arts, ej)
    # Se recalcula la huella de todos los números: la recopilación depende de todos.
    control[GLOBAL_ID]['entrada'] = huella_global(pub, arts)
    with open(CONTROL, 'w', encoding='utf-8') as f:
        json.dump(control, f, indent=1, ensure_ascii=False)
        f.write('\n')


def main():
    args = sys.argv[1:]
    pub = json.load(open(f'{RAIZ}/data/publicacion.json', encoding='utf-8'))
    arts = json.load(open(f'{RAIZ}/data/articulos.json', encoding='utf-8'))
    control = json.load(open(CONTROL, encoding='utf-8')) if os.path.exists(CONTROL) else {}
    if '--comprobar' in args:
        problemas = comprobar(pub, arts, pub['ejemplares'], control)
        if problemas:
            print('PDF de texto desactualizados:')
            for p in problemas:
                print(' -', p)
            print('\nSolución: python3 tools/generar_texto_pdf.py   (y subir los PDF y tools/texto_pdf_control.json con el cambio)')
            sys.exit(1)
        print('PDF de texto al día.')
        return
    if '--todos' in args:
        ids = [e['id'] for e in pub['ejemplares']]
    elif [a for a in args if not a.startswith('--')]:
        pedidos = [a for a in args if not a.startswith('--')]
        ids = [e['id'] for e in pub['ejemplares'] if e['numero'] in pedidos]
    else:
        pend = {p.split(':')[0] for p in comprobar(pub, arts, pub['ejemplares'], control)}
        ids = [e['id'] for e in pub['ejemplares'] if e['id'] in pend]
        if not pend:
            print('Nada que regenerar: los PDF de texto están al día.')
            return
    generar(set(ids))


if __name__ == '__main__':
    main()
