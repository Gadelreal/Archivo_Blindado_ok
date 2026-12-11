/**
 * Piezas comunes de los artículos: las usan la ficha de número (js/ficha.js) y la página Firmas (firmas.html).
 * Así las dos páginas se ven siempre igual y cada cambio se hace una sola vez.
 * El texto de los artículos sale siempre de data/articulos.json, la única fuente del texto corregido.
 */
(function () {
    // Números cuyo texto ya incluye la firma tal como está impresa: en ellos no se genera firma debajo.
    // En los demás se sigue generando desde los datos, hasta que se pase al texto como en el impreso.
    const NUMEROS_FIRMA_EN_EL_TEXTO = ['03'];

    // Artículos que no llevan firma generada (la firma impresa ya va en el texto o no tienen).
    const ARTICULOS_SIN_FIRMA_GENERADA = [
        'A_R_03_01_noche_real',
        'A_R_1_1_la_ultima_carta_de_soledad',
        'A_R_1_1_el_partido_del_diablo'
    ];

    // Único artículo que lleva la entradilla «por los refractarios,»
    const ARTICULO_CON_ENTRADILLA = 'A_R_01_01_la_idea_es_la_accion';

    // Números que llevan, bajo cada artículo, «Copiar enlace» y «Citar» (prueba: de momento solo el 01).
    const NUMEROS_CON_ACCIONES = ['01'];

    const URL_WEB = 'https://archivoblindado.org/';
    let datosAcciones = { articulos: [], publicacion: null };

    function contarArticulos(todos, autorId) {
        return todos.filter(a => a.autor_id === autorId).length;
    }

    // Etiqueta de autor. Activa (2 o más artículos): lleva el número y enlaza a Firmas con el autor filtrado.
    // Inactiva (1 artículo, o cuando se pide inerte): mismo recuadro, sin número ni enlace.
    function etiquetaAutor(todos, autorId, nombre, opciones) {
        const inerte = !!(opciones && opciones.inerte);
        const n = contarArticulos(todos, autorId);
        if (!inerte && n >= 2) {
            return `<a class="author-tag is-active" href="firmas.html?autor=${encodeURIComponent(autorId)}" aria-label="Ver los ${n} artículos de ${nombre} en Firmas">${nombre}<span class="author-tag-count" aria-hidden="true">${n}</span></a>`;
        }
        return `<span class="author-tag is-inert">${nombre}</span>`;
    }

    // Firma generada desde los datos (nombre, lugar y fecha). Devuelve '' si no corresponde.
    function firmaGenerada(art, nombreAutor) {
        if (art.sin_firma || ARTICULOS_SIN_FIRMA_GENERADA.includes(art.id)) return '';
        if (NUMEROS_FIRMA_EN_EL_TEXTO.includes(art.numero)) return '';
        let place = '';
        let date = '';
        if (art.lugar_fecha_publicacion) {
            const parts = art.lugar_fecha_publicacion.split(',');
            if (parts.length > 1) {
                place = parts[0].trim();
                date = parts.slice(1).join(',').trim();
            } else {
                date = parts[0].trim();
            }
        }
        let html = '';
        if (art.id === ARTICULO_CON_ENTRADILLA) html += '<p class="art-signature-intro">por los refractarios,</p>';
        if (nombreAutor) html += `<p class="art-signature-name"><strong>${nombreAutor}</strong></p>`;
        if (place && date) html += `<p class="art-signature-date">${place}. ${date}</p>`;
        else if (place) html += `<p class="art-signature-date">${place}</p>`;
        else if (date) html += `<p class="art-signature-date">${date}</p>`;
        return html;
    }

    // Línea inferior del artículo: etiqueta de autor, etiqueta del número y «Ver artículo en PDF».
    // En los números de NUMEROS_CON_ACCIONES se añaden «Copiar enlace» y «Citar», con otro aspecto.
    function lineaInferior(todos, art, nombreAutor, pdfUrl, opciones) {
        const etiqueta = (nombreAutor && art.autor_id) ? etiquetaAutor(todos, art.autor_id, nombreAutor, opciones) : '';
        if (NUMEROS_CON_ACCIONES.includes(art.numero)) {
            return `
                        <div class="art-tag-footer">
                            ${etiqueta}
                            <div class="author-tag">Refractor ${art.numero}</div>
                            <div class="art-acciones">
                                <button type="button" class="art-accion btn-ver-pdf" data-url="${pdfUrl}">Ver artículo en PDF</button>
                                <button type="button" class="art-accion" data-accion="enlace" data-art="${art.id}">Copiar enlace</button>
                                <button type="button" class="art-accion" data-accion="cita" data-art="${art.id}">Citar</button>
                            </div>
                        </div>`;
        }
        return `
                        <div class="art-tag-footer">
                            ${etiqueta}
                            <div class="author-tag">Refractor ${art.numero}</div>
                            <button class="btn-text-red btn-ver-pdf" data-url="${pdfUrl}">
                                Ver artículo en PDF 
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                            </button>
                        </div>`;
    }

    // Dirección propia de un artículo: abre su número y baja hasta él.
    function enlaceArticulo(art) {
        return `${URL_WEB}ficha_numero.html?id=N_Refractor_${art.numero}#${art.id}`;
    }

    // Cita en texto plano, con los datos tal como están en la web (autor y título como en el impreso).
    function citaArticulo(art, nombreAutor, ejemplar) {
        const autor = (nombreAutor || art.autor || '').trim();
        const paginas = String(art.pagina);
        const pag = /[\s,\-]/.test(paginas) ? `pp. ${paginas}` : `p. ${paginas}`;
        const fecha = ejemplar && ejemplar.fecha_publicacion ? `, ${ejemplar.fecha_publicacion}` : '';
        return `${autor ? autor + '. ' : ''}«${art.titulo}». Refractor, nº ${art.numero}${fecha}, ${pag}. Archivo Blindado, ${enlaceArticulo(art)}`;
    }

    function copiarTexto(texto) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(texto);
        }
        return new Promise((resolve, reject) => {
            const t = document.createElement('textarea');
            t.value = texto;
            t.setAttribute('readonly', '');
            t.style.position = 'absolute';
            t.style.left = '-9999px';
            document.body.appendChild(t);
            t.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
            document.body.removeChild(t);
            ok ? resolve() : reject(new Error('No se pudo copiar'));
        });
    }

    function avisar(boton, mensaje) {
        if (boton.dataset.textoOriginal === undefined) boton.dataset.textoOriginal = boton.textContent;
        boton.textContent = mensaje;
        let aviso = document.getElementById('avisoAcciones');
        if (!aviso) {
            aviso = document.createElement('div');
            aviso.id = 'avisoAcciones';
            aviso.className = 'aviso-sr';
            aviso.setAttribute('role', 'status');
            document.body.appendChild(aviso);
        }
        aviso.textContent = mensaje;
        clearTimeout(boton._temporizador);
        boton._temporizador = setTimeout(() => {
            boton.textContent = boton.dataset.textoOriginal;
            delete boton.dataset.textoOriginal;
        }, 2200);
    }

    // Da los datos a los botones «Copiar enlace» y «Citar» y los activa (una sola vez por página).
    function configurarAcciones(datos) {
        datosAcciones = datos;
        if (configurarAcciones.hecho) return;
        configurarAcciones.hecho = true;
        document.addEventListener('click', (e) => {
            const boton = e.target.closest('.art-accion[data-accion]');
            if (!boton) return;
            const art = datosAcciones.articulos.find(a => a.id === boton.dataset.art);
            if (!art) return;
            let texto = enlaceArticulo(art);
            let hecho = 'Enlace copiado';
            if (boton.dataset.accion === 'cita') {
                const pub = datosAcciones.publicacion || {};
                const ejemplar = (pub.ejemplares || []).find(x => x.numero === art.numero);
                const autorObj = (pub.autores || []).find(x => x.id === art.autor_id);
                texto = citaArticulo(art, autorObj ? autorObj.nombre : art.autor, ejemplar);
                hecho = 'Cita copiada';
            }
            copiarTexto(texto).then(() => avisar(boton, hecho)).catch(() => avisar(boton, 'No se pudo copiar'));
        });
    }

    // Si la dirección trae «#id-del-artículo», baja hasta él una vez pintados los artículos.
    function irAlArticuloDelEnlace() {
        const id = decodeURIComponent((window.location.hash || '').slice(1));
        if (!id) return;
        const bajar = () => {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ block: 'start' });
        };
        bajar();
        setTimeout(bajar, 400);
        window.addEventListener('load', bajar, { once: true });
    }

    window.ArticulosComunes = { contarArticulos, etiquetaAutor, firmaGenerada, lineaInferior, configurarAcciones, irAlArticuloDelEnlace, citaArticulo, enlaceArticulo };
})();
