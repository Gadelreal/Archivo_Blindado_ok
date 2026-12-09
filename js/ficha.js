/**
 * Ficha de Número - Lógica de carga dinámica
 * Fuente de verdad: data/publicacion.json y data/articulos.json
 */

let pubData = null;
let artData = null;

async function switchIssue(targetId, updateHistory = true) {
    if (!pubData) return;

    const mural = document.querySelector('.mural-wrapper');
    if (mural) {
        mural.classList.add('fade-out');
        await new Promise(resolve => setTimeout(resolve, 150));
    }

    const ejemplar = pubData.ejemplares.find(e => e.id === targetId);
    if (!ejemplar) {
        console.error('Ejemplar no encontrado:', targetId);
        if (mural) mural.classList.remove('fade-out');
        return;
    }

    const strNum = ejemplar.numero.toString().split('-').map(n => n.padStart(2, '0')).join('-');
    const thumbnailPath = `./images/Miniaturas_Refractor/N_Refractor_${strNum}.jpg?v=2`;
    const titleText = `REFRACTOR ${strNum}`;
    const viewer = document.querySelector('pdf-viewer');

    renderFicha(ejemplar, strNum, thumbnailPath, titleText, viewer);
    renderArticulos(artData, ejemplar, strNum, titleText, pubData, viewer);

    // Configurar botones Anterior y Siguiente
    const orderedEjemplares = [...pubData.ejemplares].sort((a, b) => a.numero.localeCompare(b.numero));
    const currentIndex = orderedEjemplares.findIndex(e => e.id === ejemplar.id);
    const prevEjemplar = currentIndex > 0 ? orderedEjemplares[currentIndex - 1] : null;
    const nextEjemplar = currentIndex < orderedEjemplares.length - 1 ? orderedEjemplares[currentIndex + 1] : null;

    document.querySelectorAll('.hero-nav-group').forEach(group => {
        const buttons = group.querySelectorAll('.hero-nav-btn');
        if (buttons.length >= 2) {
            const prevBtn = buttons[0];
            const nextBtn = buttons[1];

            if (prevEjemplar) {
                prevBtn.removeAttribute('disabled');
                prevBtn.onclick = () => switchIssue(prevEjemplar.id);
            } else {
                prevBtn.setAttribute('disabled', 'true');
                prevBtn.onclick = null;
            }

            if (nextEjemplar) {
                nextBtn.removeAttribute('disabled');
                nextBtn.onclick = () => switchIssue(nextEjemplar.id);
            } else {
                nextBtn.setAttribute('disabled', 'true');
                nextBtn.onclick = null;
            }
        }
    });

    if (updateHistory) {
        const newUrl = `${window.location.pathname}?id=${targetId}`;
        window.history.pushState({ id: targetId }, '', newUrl);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (mural) {
        mural.classList.remove('fade-out');
    }
}

// Exponer globalmente para interceptación
window.switchIssue = switchIssue;

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    let targetId = urlParams.get('id');
    const issueNum = urlParams.get('numero');
    
    if (!targetId && issueNum) {
        const formattedNum = issueNum.toString().split('-').map(n => n.padStart(2, '0')).join('-');
        targetId = `N_Refractor_${formattedNum}`;
    }
    if (!targetId) {
        targetId = 'N_Refractor_01';
    }

    try {
        const [pubResponse, artResponse] = await Promise.all([
            fetch('./data/publicacion.json'),
            fetch('./data/articulos.json')
        ]);

        pubData = await pubResponse.json();
        artData = await artResponse.json();

        // Carga inicial
        await switchIssue(targetId, false);
        
    } catch (error) {
        console.error('Error cargando los datos de la publicación:', error);
        const titleEl = document.getElementById('fichaTitle');
        if (titleEl) titleEl.textContent = 'Error al cargar';
    }
});

// Manejar botón atrás/adelante del navegador
window.addEventListener('popstate', (e) => {
    const state = e.state;
    const targetId = (state && state.id) || new URLSearchParams(window.location.search).get('id') || 'N_Refractor_01';
    if (pubData) {
        switchIssue(targetId, false);
    }
});

/**
 * Renderiza la ficha técnica del número y sus metadatos
 */
function renderFicha(ejemplar, strNum, thumbnailPath, titleText, viewer) {
    // Actualización del título de la página
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) pageTitle.textContent = `Archivo Blindado • Refractor • Número ${ejemplar.numero}`;
    
    // Dirección oficial y descripción propias de cada número (para Google)
    const issueUrl = `https://archivoblindado.org/ficha_numero.html?id=${ejemplar.id}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
    }
    canonical.href = issueUrl;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', issueUrl);
    document.querySelector('meta[name="description"]')?.setAttribute('content',
        `Refractor Nº ${ejemplar.numero} (${ejemplar.fecha_publicacion}). Lee y descarga este número del fanzine anarquista en Archivo Blindado.`);

    // Portada principal
    const mainCoverImg = document.getElementById('mainCoverImg');
    if (mainCoverImg) {
        mainCoverImg.src = thumbnailPath;
        mainCoverImg.alt = titleText;
    }
    
    // Título de la ficha
    const fichaTitle = document.getElementById('fichaTitle');
    if (fichaTitle) fichaTitle.textContent = titleText;
    
    // Subtítulo (Fecha • Precio • Tirada)
    const subtitleEl = document.getElementById('fichaSubtitle');
    if (subtitleEl) {
        const subtitleParts = [];
        if (ejemplar.fecha_publicacion) subtitleParts.push(ejemplar.fecha_publicacion);
        if (ejemplar.precio) subtitleParts.push(ejemplar.precio);
        if (ejemplar.tirada) subtitleParts.push(`Tirada: ${ejemplar.tirada}`);
        subtitleEl.textContent = subtitleParts.join(' • ');
    }
    
    // Metadatos inferiores (Páginas • Peso/Tamaño)
    const bottomMeta = document.getElementById('fichaBottomMeta');
    if (bottomMeta) {
        const metaPagesText = ejemplar.paginas_procesadas === 1 ? '1 página' : `${ejemplar.paginas_procesadas} páginas`;
        bottomMeta.textContent = `${metaPagesText} • Tamaño: ${ejemplar.tamaño}`;
    }
    
    // Atributos de los botones de descarga
    const pdfUrl = `./pdf/N_Refractor_${strNum}.pdf`;
    const pdfSize = ejemplar.peso_pdf || '2.94 MB';
    const pdfTextSize = ejemplar.peso_pdf_texto || '156 KB';
    document.querySelectorAll('download-dropdown').forEach(dd => {
        dd.setAttribute('pdf-url', pdfUrl);
        dd.setAttribute('pdf-size', pdfSize);
        dd.setAttribute('pdf-text-size', pdfTextSize);
    });

    // Minificha inferior
    const miniThumbImg = document.getElementById('miniThumbImg');
    if (miniThumbImg) {
        miniThumbImg.src = thumbnailPath;
        miniThumbImg.alt = titleText;
    }
    const miniFichaTitle = document.getElementById('miniFichaTitle');
    if (miniFichaTitle) {
        miniFichaTitle.textContent = titleText;
    }

    // Previsualizaciones de páginas independientes
    const previewContainer = document.getElementById('fichaPagesPreview');
    if (previewContainer) {
        previewContainer.innerHTML = '';
        ejemplar.lista_paginas.forEach(page => {
            const box = document.createElement('div');
            box.className = 'page-preview-box';
            box.innerHTML = `
                <span class="preview-num">${page.pagina}</span>
                <svg class="preview-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.5 17.5L13.875 13.875M9.16667 6.66667V11.6667M6.66667 9.16667H11.6667M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="currentColor" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
            box.addEventListener('click', () => {
                if (viewer) viewer.open(`./pdf/N_Refractor_${strNum}.pdf#page=${page.pagina}`);
            });
            previewContainer.appendChild(box);
        });
    }

    // Eventos para abrir el visor general de PDF
    const defaultPdf = `./pdf/N_Refractor_${strNum}.pdf`;

    const mainThumb = document.getElementById('mainThumbWrapper');
    if (mainThumb && viewer) {
        mainThumb.onclick = () => viewer.open(defaultPdf);
    }

    const miniThumb = document.getElementById('miniThumbWrapper');
    if (miniThumb && viewer) {
        miniThumb.onclick = () => viewer.open(defaultPdf);
    }

    const btnMainDetail = document.getElementById('btnMainDetail');
    if (btnMainDetail && viewer) {
        btnMainDetail.onclick = () => viewer.open(defaultPdf);
    }

    const btnMiniDetail = document.getElementById('btnMiniDetail');
    if (btnMiniDetail && viewer) {
        btnMiniDetail.onclick = () => viewer.open(defaultPdf);
    }
}

/**
 * Renderiza los acordeones de artículos de la publicación
 */
function renderArticulos(allArticles, ejemplar, strNum, titleText, pubData, viewer) {
    // PRUEBA: etiquetas de autor activas (2 o más artículos, con número) e inertes (1 artículo).
    // Solo se aplican a los números de esta lista; para extenderlo a todos, bastará con quitar la comprobación.
    const NUMEROS_PRUEBA_ETIQUETAS = ['03'];
    const etiquetasNuevas = NUMEROS_PRUEBA_ETIQUETAS.includes(strNum);
    const contarArticulos = id => allArticles.filter(a => a.autor_id === id).length;
    const etiquetaAutor = (id, nombre) => {
        const n = contarArticulos(id);
        if (n >= 2) {
            return `<a class="author-tag is-active" href="firmas.html?autor=${encodeURIComponent(id)}" aria-label="Ver los ${n} artículos de ${nombre} en Firmas">${nombre}<span class="author-tag-count" aria-hidden="true">${n}</span></a>`;
        }
        return `<span class="author-tag is-inert">${nombre}</span>`;
    };
    const metaPagesText = ejemplar.paginas_procesadas === 1 ? '1 página' : `${ejemplar.paginas_procesadas} páginas`;

    // Encabezado de la sección de artículos
    const artsTitle = document.getElementById('artsTitle');
    if (artsTitle) artsTitle.textContent = titleText;

    const artsMeta = document.getElementById('artsMeta');
    if (artsMeta) {
        const artsText = ejemplar.articulos_extraidos === 1 ? '1 artículo' : `${ejemplar.articulos_extraidos} artículos`;
        artsMeta.textContent = `${metaPagesText} | ${artsText}`;
    }

    // Tags de autores
    const authorsContainer = document.getElementById('artsAuthors');
    if (authorsContainer && etiquetasNuevas) {
        // Desplegable «Firmas»: autores de este número; primero los activos (con número), luego los inertes
        authorsContainer.innerHTML = '';
        const autoresNumero = ejemplar.autores_ids
            .map(id => pubData.autores.find(a => a.id === id))
            .filter(Boolean)
            .map(a => ({ id: a.id, nombre: a.nombre, n: contarArticulos(a.id) }));
        const activos = autoresNumero.filter(a => a.n >= 2).sort((x, y) => y.n - x.n || x.nombre.localeCompare(y.nombre, 'es'));
        const inertes = autoresNumero.filter(a => a.n < 2).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
        const itemsHtml = [
            ...activos.map(a => `<li><a class="firmas-item is-active" href="firmas.html?autor=${encodeURIComponent(a.id)}" aria-label="Ver los ${a.n} artículos de ${a.nombre} en Firmas">${a.nombre}<span class="author-tag-count" aria-hidden="true">${a.n}</span></a></li>`),
            ...inertes.map(a => `<li><span class="firmas-item is-inert">${a.nombre}</span></li>`)
        ].join('');
        authorsContainer.innerHTML = `
            <div class="firmas-menu">
                <button type="button" class="firmas-menu-btn" aria-expanded="false" aria-haspopup="true" aria-controls="firmasMenuList">
                    Firmas
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <ul class="firmas-menu-list" id="firmasMenuList" hidden>${itemsHtml}</ul>
            </div>`;
        const menu = authorsContainer.querySelector('.firmas-menu');
        const btn = menu.querySelector('.firmas-menu-btn');
        const list = menu.querySelector('.firmas-menu-list');
        const cerrar = () => { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const abrir = list.hidden;
            list.hidden = !abrir;
            btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
        });
        list.addEventListener('click', e => e.stopPropagation());
        document.addEventListener('click', cerrar);
        document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    } else if (authorsContainer) {
        authorsContainer.innerHTML = '';
        const maxVisible = 6;
        const visibleIds = ejemplar.autores_ids.slice(0, maxVisible);
        const remainingIds = ejemplar.autores_ids.slice(maxVisible);

        visibleIds.forEach(authId => {
            const authorObj = pubData.autores.find(a => a.id === authId);
            if (authorObj) {
                if (etiquetasNuevas) {
                    authorsContainer.insertAdjacentHTML('beforeend', etiquetaAutor(authId, authorObj.nombre));
                } else {
                    const tag = document.createElement('div');
                    tag.className = 'author-tag';
                    tag.textContent = authorObj.nombre;
                    authorsContainer.appendChild(tag);
                }
            }
        });

        if (remainingIds.length > 0) {
            const plusTag = document.createElement('div');
            plusTag.className = 'author-tag author-tag-plus';
            plusTag.innerHTML = `
                <span>+</span>
                <div class="author-tooltip">
                    ${remainingIds.map(id => {
                        const a = pubData.autores.find(obj => obj.id === id);
                        return a ? `<span>${a.nombre}</span>` : '';
                    }).join('')}
                </div>
            `;
            
            plusTag.addEventListener('click', (e) => {
                e.stopPropagation();
                plusTag.classList.toggle('is-open');
            });

            const tooltipEl = plusTag.querySelector('.author-tooltip');
            if (tooltipEl) {
                tooltipEl.addEventListener('click', (e) => {
                    e.stopPropagation();
                });
            }
            
            authorsContainer.appendChild(plusTag);

            // Cerrar tooltip al hacer clic fuera
            document.addEventListener('click', () => {
                plusTag.classList.remove('is-open');
            });
        }
    }

    // Asignar atributos a los componentes de selección de número si están disponibles
    const issueComp = document.getElementById('issueSelectorComponent');
    if (issueComp) issueComp.setAttribute('current', strNum);
    const miniIssueComp = document.getElementById('miniIssueSelectorComponent');
    if (miniIssueComp) miniIssueComp.setAttribute('current', strNum);

    // Filtrar y agrupar artículos por página
    const issueArticles = allArticles.filter(a => a.numero === strNum);
    const groups = {};
    issueArticles.forEach(art => {
        const key = `${titleText} | Página ${art.pagina}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(art);
    });

    const accordionContainer = document.getElementById('accordionContainer');
    if (accordionContainer) {
        accordionContainer.innerHTML = '';
        Object.keys(groups).forEach((key, index) => {
            const arts = groups[key];
            const accordion = document.createElement('app-accordion');
            accordion.setAttribute('header-text', key);
            if (index === 0) accordion.setAttribute('open', '');

            let articlesHtml = '';

            arts.forEach((art, i) => {
                let bodyContent = art.contenido;
                let subtitleHtml = '';
                
                // Extraer subtítulo si está marcado con asteriscos en la primera línea
                const paragraphs = bodyContent.split('\n\n').filter(p => p.trim());
                if (paragraphs.length > 0 && paragraphs[0].startsWith('*') && paragraphs[0].endsWith('*')) {
                    const subtitleText = paragraphs.shift().replace(/^\*+|\*+$/g, '');
                    subtitleHtml = `<h4 class="art-subtitle">${subtitleText}</h4>`;
                    bodyContent = paragraphs.join('\n\n');
                }

                const pdfUrl = `./pdf/N_Refractor_${strNum}.pdf#page=${art.pagina}`;
                const authorObj = pubData.autores.find(a => a.id === art.autor_id);
                const authorName = authorObj ? authorObj.nombre : art.autor;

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

                let signatureHtml = '';
                if (!etiquetasNuevas && !art.sin_firma && art.id !== 'A_R_03_01_noche_real' && art.id !== 'A_R_1_1_la_ultima_carta_de_soledad' && art.id !== 'A_R_1_1_el_partido_del_diablo') {
                    if (strNum === '01' && index === 0 && i === 0 && authorName === 'Victor Nero') {
                        signatureHtml += '<p class="art-signature-intro">por los refractarios,</p>';
                    }
                    if (authorName) {
                        if (etiquetasNuevas && art.autor_id && contarArticulos(art.autor_id) >= 2) {
                            signatureHtml += `<p class="art-signature-name">${etiquetaAutor(art.autor_id, authorName)}</p>`;
                        } else {
                            signatureHtml += `<p class="art-signature-name"><strong>${authorName}</strong></p>`;
                        }
                    }
                    if (place && date) {
                        signatureHtml += `<p class="art-signature-date">${place}. ${date}</p>`;
                    } else if (place) {
                        signatureHtml += `<p class="art-signature-date">${place}</p>`;
                    } else if (date) {
                        signatureHtml += `<p class="art-signature-date">${date}</p>`;
                    }
                }

                articlesHtml += `
                    <article class="pub-article">
                        <h3 class="art-title">${art.titulo}</h3>
                        ${etiquetasNuevas && authorName && art.autor_id ? `<div class="art-authors">${etiquetaAutor(art.autor_id, authorName)}</div>` : ''}
                        ${subtitleHtml}
                        <div class="art-body">
                            ${bodyContent.split('\n\n').map(p => {
                                const cleanP = p.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                                 .replace(/\*(.*?)\*/g, '<em>$1</em>');
                                return cleanP.startsWith('^^') ? `<p class="art-paragraph art-acotacion">${cleanP.slice(2)}</p>` : `<p class="art-paragraph">${cleanP}</p>`;
                            }).join('')}
                        </div>
                        <div class="art-signature">
                            ${signatureHtml}
                        </div>
                        <div class="art-tag-footer">
                            <div class="author-tag">Refractor ${strNum}</div>
                            ${authorName && !etiquetasNuevas ? `<div class="author-tag">${authorName}</div>` : ''}
                            <button class="btn-text-red btn-ver-pdf" data-url="${pdfUrl}">
                                Ver artículo en PDF 
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                            </button>
                        </div>
                    </article>
                    ${i < arts.length - 1 ? '<div class="articles-separator"></div>' : ''}
                `;
            });

            accordion.innerHTML = articlesHtml;
            accordionContainer.appendChild(accordion);

            // Escuchar clics en los botones de "Ver artículo en PDF" dentro de este acordeón
            const btnsPdf = accordion.querySelectorAll('.btn-ver-pdf');
            btnsPdf.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    if (viewer) viewer.open(e.currentTarget.dataset.url);
                });
            });
        });
    }
}
