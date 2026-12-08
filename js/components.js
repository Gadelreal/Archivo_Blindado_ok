class AppHeader extends HTMLElement {
    connectedCallback() {
        this.render();
        
        const scrollHandler = () => {
            if (window.scrollY > 20) {
                this.classList.add('scrolled');
            } else {
                this.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', scrollHandler);
    }

    render() {
        const path = window.location.pathname;
        const page = path.split("/").pop() || 'index.html';
        
        const isActive = (p) => page === p ? 'active' : '';

        this.innerHTML = `
        <header class="navbar">
            <div class="nav-container">
                <a href="./index.html" class="logo">
                    <img src="./images/Logo.svg" alt="Archivo blindado Logo" class="logo-img">
                </a>
                <nav class="nav-links">
                    <a href="./index.html" class="${isActive('index.html')}">REFRACTOR</a>
                    <span class="dot">•</span>
                    <a href="./firmas.html" class="${isActive('firmas.html')}">FIRMAS</a>
                    <span class="dot">•</span>
                    <a href="./artefactos.html" class="${isActive('artefactos.html')}">ARTEFACTOS</a>
                    <span class="dot">•</span>
                    <a href="./archivo_blindado.html" class="${isActive('archivo_blindado.html')}">ARCHIVO BLINDADO</a>
                </nav>
                <button class="menu-btn" aria-expanded="false" aria-controls="mobileMenu" aria-label="Abrir menú">
                    <img src="./images/ico_menu.svg" alt="" class="menu-img">
                </button>
            </div>
        </header>
        <div class="tablet-menu-overlay"></div>
        <div class="tablet-menu-bg">
            <nav class="tablet-nav-content">
                <img src="./images/Ilustration_navigation.svg" class="tablet-nav-illu" alt="">
                <a href="./index.html" class="${isActive('index.html')}">REFRACTOR</a>
                <a href="./firmas.html" class="${isActive('firmas.html')}">FIRMAS</a>
                <a href="./artefactos.html" class="${isActive('artefactos.html')}">ARTEFACTOS</a>
                <a href="./archivo_blindado.html" class="${isActive('archivo_blindado.html')}">ARCHIVO BLINDADO</a>
            </nav>
        </div>
        <img src="./images/Masking Tape_01_tablet.png" alt="" class="tape-01">
        <img src="./images/Masking Tape_02_tablet.png" alt="" class="tape-02">
        <img src="./images/Movil_Masking Tape - 02.png" alt="" class="tape-02-mobile">
        <img src="./images/Masking Tape_03_tablet.png" alt="" class="tape-03">
        `;

        const menuBtn = this.querySelector('.menu-btn');
        const menuImg = this.querySelector('.menu-img');

        const scrollBlocker = (e) => {
            e.preventDefault();
        };

        menuBtn.addEventListener('click', () => {
            const isOpen = this.classList.toggle('is-menu-open');
            menuBtn.setAttribute('aria-expanded', isOpen);
            menuImg.src = isOpen ? './images/ico_close.svg' : './images/ico_menu.svg';
            
            // Prevent scrolling when menu is open without breaking position: sticky in Safari
            if (isOpen) {
                document.body.style.overflow = 'hidden';
                window.addEventListener('touchmove', scrollBlocker, { passive: false });
                window.addEventListener('wheel', scrollBlocker, { passive: false });
            } else {
                document.body.style.overflow = '';
                window.removeEventListener('touchmove', scrollBlocker);
                window.removeEventListener('wheel', scrollBlocker);
            }
        });
    }
}

class AppFooter extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <footer class="footer">
            <div class="footer-banner">
                <img src="./images/Image_Footer 1.png" alt="" class="footer-banner-img">
            </div><div class="footer-red-strip">
                <div class="container footer-strip-content">
                    <a href="./index.html" class="logo footer-logo">
                        <img src="./images/Logo_neg.svg" alt="Archivo blindado Logo" class="logo-img footer-logo-img">
                    </a>
                    <nav class="nav-links">
                        <a href="./index.html">REFRACTOR</a>
                        <span class="dot">•</span>
                        <a href="./firmas.html">FIRMAS</a>
                        <span class="dot">•</span>
                        <a href="./artefactos.html">ARTEFACTOS</a>
                        <span class="dot">•</span>
                        <a href="./archivo_blindado.html">ARCHIVO BLINDADO</a>
                    </nav>
                </div>
            </div>
            <div class="footer-bottom">
                <div class="container text-left footer-bottom-content">
                    <span>Archivo blindado 2026</span>
                    <span class="footer-sep">&nbsp;|&nbsp;</span>
                    <a href="mailto:contacto@archivoblindado.org" class="footer-contact">Contacto</a>
                    <span class="footer-sep">&nbsp;|&nbsp;</span>
                    <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank">CC BY-NC-SA 4.0</a>
                </div>
            </div>
        </footer>
        `;

        const contactLink = this.querySelector('.footer-contact');
        if (contactLink) {
            contactLink.addEventListener('click', (e) => {
                const email = 'contacto@archivoblindado.org';
                navigator.clipboard.writeText(email).then(() => {
                    const originalText = contactLink.textContent;
                    contactLink.textContent = '¡Email copiado!';
                    contactLink.classList.add('is-copied');
                    
                    setTimeout(() => {
                        contactLink.textContent = originalText;
                        contactLink.classList.remove('is-copied');
                    }, 2000);
                });
            });
        }

        const logoLink = this.querySelector('.footer-logo');
        if (logoLink) {
            logoLink.addEventListener('click', (e) => {
                const path = window.location.pathname;
                const isHome = path.endsWith('index.html') || path === '/' || path.endsWith('/');
                if (isHome) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        }
    }
}

class PublicationCard extends HTMLElement {
    connectedCallback() {
        const link = this.getAttribute('link') || '#';
        const image = this.getAttribute('image') || './images/Placeholder Refractor.jpg';
        const number = this.getAttribute('number') || '00';
        const date = this.getAttribute('date') || '—';
        const articles = this.getAttribute('articles') || '0';
        const datetime = this.getAttribute('datetime') || '';

        this.innerHTML = `
            <a href="${link}" class="pub-card">
                <div class="pub-cover-wrapper">
                    <img src="${image}" alt="Portada Edición ${number}" class="pub-cover" loading="lazy">
                    <img src="./images/Onmouse.svg" alt="" class="pub-hover-icon" loading="lazy">
                </div>
                <div class="pub-info">
                    <h2 class="pub-issue">${number}</h2>
                    <div class="pub-meta">
                        <time datetime="${datetime}">${date}</time>
                        <span>${articles} ${parseInt(articles) === 1 ? 'artículo' : 'artículos'}</span>
                    </div>
                </div>
            </a>
        `;
    }
}

class ArtefactCard extends HTMLElement {
    connectedCallback() {
        const image = this.getAttribute('image') || './images/Placeholder Refractor.jpg';
        const title = this.getAttribute('title') || 'Título del Artefacto';
        const description = this.getAttribute('description') || 'Descripción breve...';
        const pdfUrl = this.getAttribute('pdf-url') || './pdf/Artefactos_Refractor/Orsini.pdf';

        this.innerHTML = `
            <div class="pub-card artefact-card-link" style="cursor: pointer;" tabindex="0" role="button">
                <div class="pub-cover-wrapper">
                    <img src="${image}" alt="${title}" class="pub-cover" loading="lazy">
                    <img src="./images/Onmouse_3.svg" alt="" class="pub-hover-icon" loading="lazy">
                </div>
                <div class="pub-info">
                    <h2 class="art-title">${title}</h2>
                    <p class="art-description">${description}</p>
                </div>
            </div>
        `;

        const handler = (e) => {
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
            if (e.type === 'keydown') e.preventDefault();
            const viewer = document.querySelector('pdf-viewer');
            if (viewer) {
                viewer.open(pdfUrl);
            }
        };
        this.addEventListener('click', handler);
        this.addEventListener('keydown', handler);
    }
}

class DownloadDropdown extends HTMLElement {
    static get observedAttributes() {
        return ['pdf-url', 'pdf-size', 'pdf-text-size'];
    }

    connectedCallback() {
        this.render();
    }

    attributeChangedCallback() {
        this.render();
    }

    render() {
        const text = this.getAttribute('text') || 'Descargar Refractor';
        const btnClass = this.getAttribute('btn-class') || 'btn-download';
        const pdfUrl = this.getAttribute('pdf-url') || '#';
        const pdfSize = this.getAttribute('pdf-size') || '2.94 MB';
        const pdfTextSize = this.getAttribute('pdf-text-size') || '156 KB';

        this.innerHTML = `
        <div class="download-wrapper" id="downloadWrapper">
            <button class="${btnClass}" id="downloadBtn" aria-expanded="false" aria-haspopup="true">
                ${text}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="chevron-icon">
                    <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
            </button>
            <div class="dropdown-menu">
                <a href="${pdfUrl}" class="dropdown-item" download>
                    <img src="./images/ico_image.svg" class="item-icon" alt="">
                    <span class="item-text">Imágenes en PDF (${pdfSize})</span>
                </a>
                <a href="#" class="dropdown-item" id="downloadTextPdf">
                    <img src="./images/ico_text.svg" class="item-icon" alt="">
                    <span class="item-text">Texto en PDF (${pdfTextSize})</span>
                </a>
            </div>
        </div>
        `;

        const btn = this.querySelector('#downloadBtn');
        const wrapper = this.querySelector('#downloadWrapper');
        
        if (btn && wrapper) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                wrapper.classList.toggle('is-open');
                btn.setAttribute('aria-expanded', wrapper.classList.contains('is-open'));
            });

            document.addEventListener('click', () => {
                wrapper.classList.remove('is-open');
                btn.setAttribute('aria-expanded', 'false');
            });

            // Handle Text PDF Generation
            const textPdfLink = this.querySelector('#downloadTextPdf');
            if (textPdfLink) {
                textPdfLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.generateTextPdf();
                });
            }
        }
    }

    async generateTextPdf() {
        const urlParams = new URLSearchParams(window.location.search);
        const pubId = urlParams.get('id'); // Ej: N_Refractor_01
        
        try {
            // 1. Fetch articles data
            const response = await fetch('./data/articulos.json');
            const allArticles = await response.json();
            
            let articles = [];
            let title = '';
            let isGlobal = false;

            if (pubId) {
                const numParts = pubId.split('_');
                const numStr = numParts[numParts.length - 1]; // "01" or "04-05"
                if (!numStr) return;
                articles = allArticles.filter(a => a.numero === numStr);
                title = document.getElementById('fichaTitle')?.textContent || `Refractor ${numStr}`;
            } else {
                articles = allArticles;
                title = "Refractor";
                isGlobal = true;
            }

            if (articles.length === 0) {
                alert('No se encontraron artículos.');
                return;
            }

            // Function to parse basic markdown
            const parseMD = (text) => {
                if (!text) return '';
                // Double asterisks to bold, then single to italics/em
                let parsed = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                 .replace(/\*(.*?)\*/g, '<em>$1</em>');
                // Double newline to paragraphs
                parsed = '<p>' + parsed.replace(/\n\n/g, '</p><p>') + '</p>';
                // Single newline to br
                parsed = parsed.replace(/\n/g, '<br>');
                // Descripciones de escena en letra pequeña
                parsed = parsed.replace(/<p>\^\^/g, '<p style="font-family: \'Arial Narrow\', sans-serif; font-size: 10pt;">');
                return parsed;
            };

            // 2. Build HTML Content for the Print Window
            const baseHref = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
            
            let bodyArticlesHtml = '';
            if (isGlobal) {
                // Group by issue number
                const sortedArticles = [...articles].sort((a, b) => {
                    const numComp = a.numero.localeCompare(b.numero);
                    if (numComp !== 0) return numComp;
                    return (parseInt(a.pagina) || 0) - (parseInt(b.pagina) || 0);
                });

                const issuesMap = {};
                sortedArticles.forEach(art => {
                    if (!issuesMap[art.numero]) {
                        issuesMap[art.numero] = [];
                    }
                    issuesMap[art.numero].push(art);
                });

                Object.keys(issuesMap).forEach((numStr, index) => {
                    bodyArticlesHtml += `
                        <div class="issue-section" style="${index > 0 ? 'page-break-before: always;' : ''} margin-top: 40px; margin-bottom: 60px;">
                            <h1 style="color: #e63946; font-family: 'Open Sans', sans-serif; font-size: 32pt; font-weight: 800; border-bottom: 4px solid #e63946; padding-bottom: 8px; margin-bottom: 30px; text-transform: uppercase; -webkit-print-color-adjust: exact; print-color-adjust: exact;">REFRACTOR ${numStr}</h1>
                        </div>
                    `;
                    issuesMap[numStr].forEach(art => {
                        bodyArticlesHtml += `
                            <div class="article" style="page-break-inside: avoid; margin-bottom: 50px;">
                                <div class="art-header" style="border-bottom: 2px solid black; margin-bottom: 15px; padding-bottom: 5px;">
                                    <h2 class="art-title" style="font-family: 'Open Sans', sans-serif; font-size: 22pt; font-weight: 800; text-transform: uppercase; color: black; margin: 0; line-height: 1.1;">${art.titulo}</h2>
                                    <div class="art-subtitle" style="font-family: 'Open Sans', sans-serif; font-size: 11pt; font-weight: bold; color: #444; margin-top: 5px;">${art.autor}${art.lugar_fecha_publicacion ? ' &bull; ' + art.lugar_fecha_publicacion : ''}</div>
                                </div>
                                <div class="art-content" style="font-size: 12pt; text-align: justify;">
                                    ${parseMD(art.contenido)}
                                </div>
                            </div>
                        `;
                    });
                });
            } else {
                bodyArticlesHtml = articles.map(art => `
                    <div class="article" style="page-break-inside: avoid; margin-bottom: 50px; padding-top: 20px;">
                        <div class="art-header" style="border-bottom: 2px solid black; margin-bottom: 15px; padding-bottom: 5px;">
                            <h2 class="art-title" style="font-family: 'Open Sans', sans-serif; font-size: 22pt; font-weight: 800; text-transform: uppercase; color: black; margin: 0; line-height: 1.1;">${art.titulo}</h2>
                            <div class="art-subtitle" style="font-family: 'Open Sans', sans-serif; font-size: 11pt; font-weight: bold; color: #444; margin-top: 5px;">${art.autor}${art.lugar_fecha_publicacion ? ' &bull; ' + art.lugar_fecha_publicacion : ''}</div>
                        </div>
                        <div class="art-content" style="font-size: 12pt; text-align: justify;">
                            ${parseMD(art.contenido)}
                        </div>
                    </div>
                `).join('');
            }

            const htmlContent = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>${title} - Artículos</title>
    <base href="${baseHref}">
    <style>
        @font-face {
            font-family: 'Open Sans';
            font-style: normal;
            font-weight: 400;
            src: url('./fonts/OpenSans-Regular.ttf') format('truetype');
        }
        @font-face {
            font-family: 'Open Sans';
            font-style: normal;
            font-weight: 600;
            src: url('./fonts/OpenSans-SemiBold.ttf') format('truetype');
        }
        @font-face {
            font-family: 'Open Sans';
            font-style: normal;
            font-weight: 800;
            src: url('./fonts/OpenSans-ExtraBold.ttf') format('truetype');
        }
        body { 
            font-family: 'Open Sans', sans-serif; 
            color: black; 
            background: white; 
            margin: 0; 
            padding: 0; 
            line-height: 1.6; 
        }
        .cover { 
            height: 100vh; 
            display: flex; 
            flex-direction: column; 
            justify-content: center; 
            align-items: center; 
            text-align: center; 
            page-break-after: always; 
        }
        .cover h1 { 
            color: #e63946 !important; 
            font-family: 'Open Sans', sans-serif; 
            font-size: 60pt; 
            font-weight: 800; 
            text-transform: uppercase; 
            margin: 0; 
            line-height: 1; 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact; 
        }
        .cover p { 
            font-family: 'Open Sans', sans-serif; 
            font-size: 14pt; 
            letter-spacing: 4px; 
            color: #666; 
            margin-top: 20px; 
        }
        @media print {
            @page { 
                margin: 25mm; 
            }
            body { 
                -webkit-print-color-adjust: exact; 
                print-color-adjust: exact; 
            }
        }
    </style>
</head>
<body>
    <div class="cover">
        <h1>${title}</h1>
        <p>${isGlobal ? 'RECOPILACIÓN DE ARTÍCULOS' : 'ARCHIVO BLINDADO'}</p>
    </div>
    
    ${bodyArticlesHtml}

    <script>
        window.onload = () => {
            setTimeout(() => {
                window.print();
            }, 500);
        };
    <\/script>
</body>
</html>
            `;

            // 3. Open Native Print Window
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            
            const printWindow = window.open(url, '_blank');
            if (!printWindow) {
                alert('Por favor, permite las ventanas emergentes en tu navegador para generar el PDF.');
            }

        } catch (error) {
            console.error('Error al preparar el PDF:', error);
            alert('Hubo un error al generar el PDF.');
        }
    }
}

class AppQuote extends HTMLElement {
    async connectedCallback() {
        try {
            const response = await fetch('./data/publicacion.json');
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            const frases = data.frases || [];
            
            if (frases.length > 0) {
                const randomFrase = frases[Math.floor(Math.random() * frases.length)];
                this.render(
                    randomFrase.autor, 
                    randomFrase.texto_pre, 
                    randomFrase.texto_resaltado, 
                    randomFrase.texto_post
                );
            } else {
                this.renderFromAttributes();
            }
        } catch (error) {
            // Fallback to attributes if JSON fails
            this.renderFromAttributes();
        }
    }

    renderFromAttributes() {
        const author = this.getAttribute('author') || '';
        const text = this.getAttribute('text') || '';
        const highlight = this.getAttribute('highlight') || '';
        const textPost = this.getAttribute('text-post') || '';
        this.render(author, text, highlight, textPost);
    }

    render(author, text, highlight, textPost) {
        this.innerHTML = `
        <section class="quote-section">
            <div class="container quote-container">
                <blockquote>
                    <p>
                        ${text} 
                        ${highlight ? `<span class="highlight">${highlight}</span>` : ''} 
                        ${textPost}
                    </p>
                    ${author ? `<div class="author-tag-wrapper"><div class="author-tag">${author}</div></div>` : ''}
                </blockquote>
            </div>
        </section>
        `;
    }
}

class IssueSelector extends HTMLElement {
    static get observedAttributes() {
        return ['current'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'current') {
            const span = this.querySelector('#issueBtn span');
            if (span) {
                span.textContent = newValue;
            }
        }
    }

    connectedCallback() {
        const current = this.getAttribute('current') || '01';
        const issues = ["01", "02", "03", "04-05", "06", "07"];
        let options = '';
        issues.forEach(num => {
            options += `<a href="#" data-issue="N_Refractor_${num}" class="dropdown-item issue-item">${num}</a>`;
        });

        this.innerHTML = `
        <div class="download-wrapper issue-selector-wrapper" id="issueWrapper">
            <div class="hero-nav-selector hero-nav-item" id="issueBtn" tabindex="0" role="button" aria-expanded="false" aria-haspopup="listbox">
                <span>${current}</span>
                <img src="./images/ico_chevron-down.svg" alt="" class="hero-nav-chevron">
            </div>
            <div class="dropdown-menu issue-dropdown">
                ${options}
            </div>
        </div>
        `;

        const btn = this.querySelector('#issueBtn');
        const wrapper = this.querySelector('#issueWrapper');
        
        const toggleMenu = (e) => {
            if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
            if (e && e.type === 'keydown') e.preventDefault();
            if (e) e.stopPropagation();
            wrapper.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', wrapper.classList.contains('is-open'));
        };
        btn.addEventListener('click', toggleMenu);
        btn.addEventListener('keydown', toggleMenu);

        this.querySelectorAll('.issue-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.switchIssue) {
                    window.switchIssue(item.getAttribute('data-issue'));
                } else {
                    window.location.href = `./ficha_numero.html?id=${item.getAttribute('data-issue')}`;
                }
            });
        });

        document.addEventListener('click', () => {
            wrapper.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
        });
    }
}

class AppAccordion extends HTMLElement {
    connectedCallback() {
        const title = this.getAttribute('header-text') || '';
        const innerContent = this.innerHTML;
        
        this.innerHTML = `
        <div class="accordion-wrapper is-open">
            <div class="accordion-trigger" tabindex="0" role="button" aria-expanded="true">
                <span class="accordion-trigger-text">${title}</span>
                <div class="accordion-icon-box">
                    <img src="./images/ico_arrow-narrow-down.svg" class="accordion-arrow" alt="">
                </div>
            </div>
            <div class="accordion-body">
                ${innerContent}
            </div>
        </div>
        `;

        const trigger = this.querySelector('.accordion-trigger');
        const wrapper = this.querySelector('.accordion-wrapper');
        
        const toggleAccordion = (e) => {
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
            if (e.type === 'keydown') e.preventDefault();
            wrapper.classList.toggle('is-open');
            trigger.setAttribute('aria-expanded', wrapper.classList.contains('is-open'));
        };
        trigger.addEventListener('click', toggleAccordion);
        trigger.addEventListener('keydown', toggleAccordion);
    }
}

customElements.define('app-header', AppHeader);
customElements.define('app-footer', AppFooter);
customElements.define('pub-card', PublicationCard);
customElements.define('artefact-card', ArtefactCard);
customElements.define('download-dropdown', DownloadDropdown);
customElements.define('issue-selector', IssueSelector);
customElements.define('app-accordion', AppAccordion);
customElements.define('app-quote', AppQuote);

class PdfViewer extends HTMLElement {
    constructor() {
        super();
        this.pdfDoc = null;
        this.pageNum = 1;
        this.pageRendering = false;
        this.pageNumPending = null;
        this.scale = 1.0;
        this.pagesContainer = null;
        this.renderTasks = [];
    }

    connectedCallback() {
        this.innerHTML = `
            <div class="pdf-modal-overlay" id="pdfModal" role="dialog" aria-modal="true" aria-label="Visor PDF">
                
                <button id="top_close_pdf" class="pdf-top-close-btn" aria-label="Cerrar visor" data-tooltip="Cerrar visor">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>

                <button id="prev" class="pdf-nav-btn pdf-nav-left" aria-label="Anterior" data-tooltip="Anterior">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
                <button id="next" class="pdf-nav-btn pdf-nav-right" aria-label="Siguiente" data-tooltip="Siguiente">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>

                <div class="pdf-canvas-container" id="canvasContainer">
                    <div id="pdfLoading" class="pdf-loading-spinner">
                        <div class="spinner"></div>
                    </div>
                    <div id="pages_container" class="pdf-pages-container"></div>
                    <div id="pdfError" class="pdf-error-container" style="display: none;">
                        <div class="pdf-error-message">
                            Error al cargar el documento. Por favor, inténtelo de nuevo más tarde o contacte con soporte.
                        </div>
                    </div>
                </div>

                <div class="pdf-floating-toolbar">
                    <div class="pdf-page-info">
                        <span id="page_num">0</span>/<span id="page_count">0</span>
                    </div>

                    <button id="zoom_out" class="pdf-icon-btn priority-item" aria-label="Alejar" data-tooltip="Alejar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                    </button>
                    
                    <span id="zoom_percent" class="pdf-zoom-info priority-item" data-tooltip="Zoom actual">100%</span>

                    <button id="zoom_in" class="pdf-icon-btn priority-item" aria-label="Acercar" data-tooltip="Acercar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                    </button>

                    <button id="zoom_reset" class="pdf-icon-btn priority-item" aria-label="Restablecer zoom" data-tooltip="Restablecer zoom">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path></svg>
                    </button>
                    
                    <button id="fullscreen_pdf" class="pdf-icon-btn priority-item" aria-label="Pantalla completa" data-tooltip="Pantalla completa">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                    </button>
                    
                    <button id="share_pdf" class="pdf-icon-btn priority-item" aria-label="Compartir" data-tooltip="Compartir">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                    </button>
                    
                    <button id="print_pdf" class="pdf-icon-btn priority-item" aria-label="Imprimir" data-tooltip="Imprimir">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                    </button>

                    <button id="download_pdf" class="pdf-icon-btn priority-item" aria-label="Descargar PDF" data-tooltip="Descargar PDF">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    </button>
                    
                    <button id="overflow_pdf_btn" class="pdf-icon-btn pdf-overflow-btn" aria-label="Más opciones" data-tooltip="Más opciones" style="display: none;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.5"></circle><circle cx="19" cy="12" r="1.5"></circle><circle cx="5" cy="12" r="1.5"></circle></svg>
                    </button>
                    <div class="pdf-xtra-tools" id="pdfXtraTools"></div>
                    
                    <button id="close_pdf" class="pdf-icon-btn close-btn" aria-label="Cerrar visor" data-tooltip="Cerrar visor">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
            </div>
        `;

        this.modal = this.querySelector('#pdfModal');
        this.canvasContainer = this.querySelector('#canvasContainer');
        this.pagesContainer = this.querySelector('#pages_container');
        this.loadingSpinner = this.querySelector('#pdfLoading');
        this.errorContainer = this.querySelector('#pdfError');
        
        this._keyHandler = (e) => {
            if (!this.modal.classList.contains('is-open')) return;
            if (e.key === 'Escape') {
                this.close();
                return;
            }
            if (e.key === 'Tab') {
                const focusableElements = this.modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                if (focusableElements.length === 0) return;
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        lastElement.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        firstElement.focus();
                        e.preventDefault();
                    }
                }
            }
        };

        // --- Drag to Scroll (Manita) ---
        let isDragging = false;
        let startX, startY;
        let scrollLeft, scrollTop;

        this._startDragging = (e) => {
            // Only left click or touch
            if (e.button !== undefined && e.button !== 0) return;
            
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            isDragging = true;
            this.canvasContainer.style.cursor = 'grabbing';
            startX = clientX;
            startY = clientY;
            scrollLeft = this.canvasContainer.scrollLeft;
            scrollTop = this.canvasContainer.scrollTop;
        };

        this._stopDragging = () => {
            isDragging = false;
            this.canvasContainer.style.cursor = 'grab';
        };

        this._moveDragging = (e) => {
            if (!isDragging) return;
            
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;

            const walkX = (clientX - startX); 
            const walkY = (clientY - startY);
            
            this.canvasContainer.scrollLeft = scrollLeft - walkX;
            this.canvasContainer.scrollTop = scrollTop - walkY;
        };

        this.canvasContainer.style.cursor = 'grab';
        this.canvasContainer.addEventListener('mousedown', this._startDragging);
        window.addEventListener('mouseup', this._stopDragging);
        window.addEventListener('mousemove', this._moveDragging);

        // --- Touch Support (Pan & Pinch-to-Zoom combined) ---
        let pinch = null;
        const pinchPoint = (e) => ({
            x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
            y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
            distance: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
        });

        this.canvasContainer.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this._startDragging(e);
            } else if (e.touches.length === 2 && this.modal.classList.contains('is-open')) {
                isDragging = false;
                const start = pinchPoint(e);
                const box = this.pagesContainer.getBoundingClientRect();
                pinch = { start, factor: 1, x: start.x, y: start.y, anchor: this.getAnchor(start.x, start.y) };
                this.pagesContainer.style.transformOrigin = `${start.x - box.left}px ${start.y - box.top}px`;
            }
        }, { passive: false });

        this.canvasContainer.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1 && isDragging) {
                this._moveDragging(e);
            } else if (e.touches.length === 2 && pinch) {
                e.preventDefault(); // Detiene el pinch-zoom nativo del navegador
                const now = pinchPoint(e);
                const target = this.clampScale(this.scale * now.distance / pinch.start.distance);
                pinch.factor = target / this.scale;
                pinch.x = now.x;
                pinch.y = now.y;
                this.pagesContainer.style.transform =
                    `translate(${now.x - pinch.start.x}px, ${now.y - pinch.start.y}px) scale(${pinch.factor})`;
            }
        }, { passive: false });

        const endPinch = (e) => {
            if (pinch && e.touches.length < 2) {
                const { factor, anchor, x, y } = pinch;
                pinch = null;
                this.pagesContainer.style.transform = '';
                this.pagesContainer.style.transformOrigin = '';
                this.setZoom(this.scale * factor, x, y, anchor);
            }
            this._stopDragging();
        };
        this.canvasContainer.addEventListener('touchend', endPinch);
        this.canvasContainer.addEventListener('touchcancel', endPinch);

        // --- Wheel Zoom (Ctrl + Wheel) ---
        this.canvasContainer.addEventListener('wheel', (e) => {
            if (!this.modal.classList.contains('is-open')) return;
            
            // Allow normal vertical scrolling, zoom only when holding the Ctrl key
            if (e.ctrlKey) {
                e.preventDefault();
                this.setZoom(this.scale + (e.deltaY < 0 ? 0.2 : -0.2), e.clientX, e.clientY);
            }
        }, { passive: false });

        this.canvasContainer.addEventListener('scroll', () => {
            if (!this.pdfDoc) return;
            const scrollPos = this.canvasContainer.scrollTop;
            const containerHeight = this.canvasContainer.clientHeight;
            const wrappers = this.pagesContainer.querySelectorAll('.pdf-page-wrapper');
            let currentPage = 1;
            wrappers.forEach((wrapper, index) => {
                const rect = wrapper.getBoundingClientRect();
                const containerRect = this.canvasContainer.getBoundingClientRect();
                if (rect.top <= containerRect.top + containerHeight / 2) {
                    currentPage = index + 1;
                }
            });
            this.pageNum = currentPage;
            this.querySelector('#page_num').textContent = this.pageNum;
        });

        this.querySelector('#prev').addEventListener('click', () => this.scrollToPage(this.pageNum - 1));
        this.querySelector('#next').addEventListener('click', () => this.scrollToPage(this.pageNum + 1));
        this.querySelector('#zoom_in').addEventListener('click', () => this.onZoomIn());
        this.querySelector('#zoom_out').addEventListener('click', () => this.onZoomOut());
        this.querySelector('#zoom_reset').addEventListener('click', () => this.onZoomReset());
        this.querySelector('#fullscreen_pdf').addEventListener('click', () => this.toggleFullscreen());
        this.querySelector('#share_pdf').addEventListener('click', () => this.onShare());
        this.querySelector('#print_pdf').addEventListener('click', () => this.onPrint());
        this.querySelector('#download_pdf').addEventListener('click', () => this.onDownload());
        this.querySelector('#close_pdf').addEventListener('click', () => this.close());
        this.querySelector('#top_close_pdf').addEventListener('click', () => this.close());
        
        this.xtraToolsMenu = this.querySelector('#pdfXtraTools');
        this.overflowBtn = this.querySelector('#overflow_pdf_btn');
        this.overflowBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.xtraToolsMenu.classList.toggle('is-open');
        });
        
        this.modal.addEventListener('click', (e) => {
            if (!this.xtraToolsMenu.contains(e.target) && !this.overflowBtn.contains(e.target)) {
                this.xtraToolsMenu.classList.remove('is-open');
            }
        });
        
        this.adjustToolbar = () => {
             if (!this.modal || !this.modal.classList.contains('is-open')) return;
             const toolbar = this.querySelector('.pdf-floating-toolbar');
             if (!toolbar) return;
             toolbar.style.width = 'max-content';
             toolbar.style.maxWidth = 'none';
             if (this.xtraToolsMenu) {
                 while(this.xtraToolsMenu.children.length > 0) {
                     toolbar.insertBefore(this.xtraToolsMenu.firstElementChild, this.overflowBtn);
                 }
             }
             if (this.overflowBtn) this.overflowBtn.style.display = 'none';
             if (this.xtraToolsMenu) this.xtraToolsMenu.classList.remove('is-open');
             const safeW = this.modal.clientWidth - 48; 
             if (toolbar.offsetWidth === 0) {
                 requestAnimationFrame(() => this.adjustToolbar());
                 return;
             }
             let cand = this.overflowBtn ? this.overflowBtn.previousElementSibling : null;
             while (cand && cand.classList.contains('priority-item') && toolbar.offsetWidth > safeW) {
                 this.xtraToolsMenu.prepend(cand);
                 cand = this.overflowBtn.previousElementSibling;
             }
             if (this.xtraToolsMenu && this.xtraToolsMenu.children.length > 0) {
                 if (this.overflowBtn) this.overflowBtn.style.display = 'inline-flex';
             }
             toolbar.style.width = ''; 
             toolbar.style.maxWidth = 'calc(100% - 24px)';
        };
        
        window.addEventListener('resize', this.adjustToolbar);
    }

    disconnectedCallback() {
        if (this.adjustToolbar) {
            window.removeEventListener('resize', this.adjustToolbar);
        }
        window.removeEventListener('mouseup', this._stopDragging);
        window.removeEventListener('mousemove', this._moveDragging);
    }

    scrollToPage(num, behavior = 'smooth') {
        if (num < 1 || num > this.pdfDoc.numPages) return;
        const target = this.pagesContainer.querySelector(`[data-page-num="${num}"]`);
        if (target) {
            target.scrollIntoView({ behavior: behavior, block: 'start' });
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.modal.requestFullscreen().catch(err => console.error(err));
        } else {
            document.exitFullscreen();
        }
    }

    onShare() {
        if (navigator.share) {
            navigator.share({ title: 'Archivo blindado PDF', url: window.location.href }).catch(console.error);
        } else {
            navigator.clipboard.writeText(window.location.href)
                .then(() => alert('Enlace copiado al portapapeles'))
                .catch(() => alert('No soportado'));
        }
    }

    onPrint() {
        if (!this.currentPdfUrl) return;
        let iframe = document.getElementById('pdf-print-iframe');
        if (!iframe) {
            iframe = document.createElement('iframe');
            iframe.id = 'pdf-print-iframe';
            iframe.style.position = 'absolute'; iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = 'none';
            document.body.appendChild(iframe);
        }
        iframe.src = this.currentPdfUrl;
        iframe.onload = () => { setTimeout(() => { iframe.contentWindow.focus(); iframe.contentWindow.print(); }, 500); };
    }

    onDownload() {
        if (!this.currentPdfUrl) return;
        const a = document.createElement('a');
        a.href = this.currentPdfUrl;
        a.download = this.currentPdfUrl.split('/').pop() || 'documento.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    async ensurePdfLib() {
        if (typeof pdfjsLib !== 'undefined') return;
        if (window._pdfjsLoading) return window._pdfjsLoading;
        window._pdfjsLoading = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = './js/vendor/pdf.min.js';
            script.onload = () => {
                pdfjsLib.GlobalWorkerOptions.workerSrc = './js/vendor/pdf.worker.min.js';
                resolve();
            };
            script.onerror = (err) => { window._pdfjsLoading = null; reject(err); };
            document.head.appendChild(script);
        });
        return window._pdfjsLoading;
    }

    async open(url) {
        let actualUrl = url;
        let initialPage = 1;
        if (url.includes('#page=')) {
            const parts = url.split('#page=');
            actualUrl = parts[0];
            initialPage = parseInt(parts[1], 10) || 1;
        }

        this.currentPdfUrl = actualUrl;
        this.modal.classList.add('is-open');
        this.errorContainer.style.display = 'none';
        this.pagesContainer.style.display = 'flex';
        this.initialScaleCalculated = false;
        
        setTimeout(() => {
            const focusable = this.modal.querySelector('button');
            if (focusable) focusable.focus();
        }, 100);

        window.addEventListener('keydown', this._keyHandler);

        this.lockedScrollY = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${this.lockedScrollY}px`;
        document.body.style.width = '100%';
        document.body.style.overflow = 'hidden'; 
        document.documentElement.style.overflow = 'hidden'; 

        const isImage = actualUrl.match(/\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i);
        this.isImage = !!isImage;

        if (this.isImage) {
            this.pdfDoc = null;
            this.querySelector('#page_count').textContent = '1';
            this.querySelector('#page_num').textContent = '1';
            this.querySelector('#prev').style.display = 'none';
            this.querySelector('#next').style.display = 'none';
            this.querySelector('.pdf-page-info').style.display = 'none';

            if (this.loadingSpinner) this.loadingSpinner.style.display = 'flex';
            this.pagesContainer.style.opacity = '0';

            try {
                await this.renderImagePage(actualUrl);
                this.pagesContainer.style.opacity = '1';
                if (this.loadingSpinner) this.loadingSpinner.style.display = 'none';
                this.adjustToolbar();
                setTimeout(() => this.adjustToolbar(), 150);
            } catch (err) {
                console.error('Error loading image:', err);
                if (this.loadingSpinner) this.loadingSpinner.style.display = 'none';
                this.errorContainer.style.display = 'block';
                this.pagesContainer.style.display = 'none';
            }
            return;
        } else {
            this.querySelector('#prev').style.display = 'inline-flex';
            this.querySelector('#next').style.display = 'inline-flex';
            this.querySelector('.pdf-page-info').style.display = 'inline-block';
        }
        
        try {
            await this.ensurePdfLib();
            const loadingTask = pdfjsLib.getDocument(actualUrl);
            const pdfDoc = await loadingTask.promise;
            this.pdfDoc = pdfDoc;
            this.querySelector('#page_count').textContent = this.pdfDoc.numPages;
            
            // Show loading initially
            if (this.loadingSpinner) this.loadingSpinner.style.display = 'flex';
            this.pagesContainer.style.opacity = '0';

            await this.renderAllPages(initialPage);
            
            this.pagesContainer.style.opacity = '1';
            if (this.loadingSpinner) this.loadingSpinner.style.display = 'none';

            this.adjustToolbar();
            setTimeout(() => this.adjustToolbar(), 150);
            setTimeout(() => this.adjustToolbar(), 350);
        } catch (error) {
            console.error('Error:', error);
            if (this.loadingSpinner) this.loadingSpinner.style.display = 'none';
            this.errorContainer.style.display = 'block';
            this.pagesContainer.style.display = 'none';
        }
    }

    async renderAllPages(initialPage = 1) {
        this.cancelRender();
        this.pagesContainer.innerHTML = '';
        const token = this.renderToken;

        // 1. Tamaño real de cada página (sin dibujar todavía)
        const pages = [];
        for (let i = 1; i <= this.pdfDoc.numPages; i++) {
            const page = await this.pdfDoc.getPage(i);
            pages.push(page.getViewport({scale: 1.0}));
        }
        if (token !== this.renderToken) return;

        // 2. Huecos para todas las páginas
        pages.forEach((size, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'pdf-page-wrapper';
            wrapper.setAttribute('data-page-num', index + 1);
            wrapper.dataset.w = size.width;
            wrapper.dataset.h = size.height;
            this.pagesContainer.appendChild(wrapper);
        });

        if (!this.initialScaleCalculated) {
            this.scale = this.fitScale();
            this.initialScaleCalculated = true;
        }
        this.resizePages();

        // 3. Ir a la página pedida y dibujar
        if (initialPage > 1) {
            this.scrollToPage(initialPage, 'auto');
        } else {
            this.canvasContainer.scrollTop = 0;
        }
        this.pageNum = Math.min(Math.max(initialPage, 1), pages.length);
        this.querySelector('#page_num').textContent = this.pageNum;
        this.drawPages();
        this.updateZoomDisplay();
    }

    cancelRender() {
        this.renderToken = (this.renderToken || 0) + 1;
        this.renderTasks.forEach(t => t.cancel());
        this.renderTasks = [];
    }

    async drawPages() {
        this.cancelRender();
        const token = this.renderToken;
        const wrappers = Array.from(this.pagesContainer.querySelectorAll('.pdf-page-wrapper'));
        const current = this.pageNum || 1;
        wrappers.sort((a, b) => Math.abs(a.dataset.pageNum - current) - Math.abs(b.dataset.pageNum - current));

        for (const wrapper of wrappers) {
            try {
                const page = await this.pdfDoc.getPage(Number(wrapper.dataset.pageNum));
                if (token !== this.renderToken) return;
                const viewport = page.getViewport({scale: this.scale});

                // Nitidez: dibujar con la densidad real de la pantalla (móviles: 2 o 3 píxeles por punto).
                // Con tope de píxeles por documento para no agotar la memoria del teléfono.
                const maxPixels = Math.min(6e6, 48e6 / this.pdfDoc.numPages);
                const density = Math.max(1, Math.min(window.devicePixelRatio || 1,
                    Math.sqrt(maxPixels / (viewport.width * viewport.height))));

                const canvas = document.createElement('canvas');
                canvas.height = Math.floor(viewport.height * density);
                canvas.width = Math.floor(viewport.width * density);
                canvas.style.width = `${viewport.width}px`;

                // Si no hay nada que enseñar, se dibuja a la vista; si lo hay, se cambia al terminar
                const old = wrapper.querySelector('canvas');
                if (!old) wrapper.appendChild(canvas);

                const task = page.render({
                    canvasContext: canvas.getContext('2d'),
                    viewport: viewport,
                    transform: [density, 0, 0, density, 0, 0]
                });
                this.renderTasks.push(task);
                await task.promise;
                if (token !== this.renderToken) return;

                if (old) {
                    wrapper.replaceChild(canvas, old);
                    old.width = old.height = 0; // libera memoria
                }
                canvas.dataset.ready = '1';
            } catch (error) {
                if (error && error.name === 'RenderingCancelledException') return;
                console.error('Error al dibujar la página:', error);
            }
        }
    }

    // --- Zoom ---
    fitScale() {
        const first = this.pagesContainer.querySelector('.pdf-page-wrapper');
        if (!first) return 1.0;
        let safeWidth = this.canvasContainer.clientWidth - 80;
        if (!safeWidth || safeWidth <= 0) safeWidth = window.innerWidth - 80;
        const width = Number(first.dataset.w);
        return (safeWidth > 0 && safeWidth < width) ? safeWidth / width : 1.0;
    }

    clampScale(scale) {
        // El mínimo nunca es mayor que la vista de página completa de esta pantalla
        return Math.min(2.0, Math.max(Math.min(0.4, this.fitScale()), scale));
    }

    resizePages() {
        this.pagesContainer.querySelectorAll('.pdf-page-wrapper').forEach(wrapper => {
            const width = wrapper.dataset.w * this.scale;
            const height = wrapper.dataset.h * this.scale;
            wrapper.style.width = `${width}px`;
            wrapper.style.minHeight = `${height}px`;
            const canvas = wrapper.querySelector('canvas');
            if (canvas) canvas.style.width = `${width}px`;
        });
    }

    // Punto del documento que está bajo unas coordenadas de la pantalla
    getAnchor(x, y) {
        const wrappers = Array.from(this.pagesContainer.querySelectorAll('.pdf-page-wrapper'));
        if (!wrappers.length) return null;
        const wrapper = wrappers.find(w => w.getBoundingClientRect().bottom >= y) || wrappers[wrappers.length - 1];
        const rect = wrapper.getBoundingClientRect();
        return { wrapper, fx: (x - rect.left) / rect.width, fy: (y - rect.top) / rect.height };
    }

    setZoom(newScale, x, y, anchor) {
        const scale = this.clampScale(newScale);
        const box = this.canvasContainer.getBoundingClientRect();
        if (x === undefined) {
            x = box.left + box.width / 2;
            y = box.top + box.height / 2;
        }
        anchor = anchor || this.getAnchor(x, y);
        if (!anchor) return;
        const changed = Math.abs(scale - this.scale) > 0.005;

        // La imagen actual se estira al instante, sin pantalla en blanco
        if (changed) {
            this.scale = scale;
            this.resizePages();
        }

        const rect = anchor.wrapper.getBoundingClientRect();
        this.canvasContainer.scrollLeft += rect.left + anchor.fx * rect.width - x;
        this.canvasContainer.scrollTop += rect.top + anchor.fy * rect.height - y;

        this.updateZoomDisplay();

        // Redibujar nítido solo si el zoom ha cambiado (las imágenes no lo necesitan)
        if (changed && !this.isImage) {
            clearTimeout(this._drawTimer);
            this.cancelRender();
            this._drawTimer = setTimeout(() => this.drawPages(), 150);
        }
    }

    close() {
        this.modal.classList.remove('is-open');
        window.removeEventListener('keydown', this._keyHandler);
        clearTimeout(this._drawTimer);
        this.cancelRender();

        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        window.scrollTo({ top: this.lockedScrollY, behavior: 'instant' });
    }

    onZoomIn() {
        this.setZoom(this.scale + 0.2);
    }

    onZoomOut() {
        this.setZoom(this.scale - 0.2);
    }

    onZoomReset() {
        this.setZoom(this.fitScale());
    }

    updateZoomDisplay() {
        const percent = Math.round(this.scale * 100);
        const display = this.querySelector('#zoom_percent');
        if (display) display.textContent = `${percent}%`;
    }

    async renderImagePage(url) {
        this.cancelRender();
        this.pagesContainer.innerHTML = '';

        const img = new Image();
        img.src = url;
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
        });

        const unscaledWidth = img.naturalWidth;
        const unscaledHeight = img.naturalHeight;

        const wrapper = document.createElement('div');
        wrapper.className = 'pdf-page-wrapper';
        wrapper.setAttribute('data-page-num', 1);
        wrapper.dataset.w = unscaledWidth;
        wrapper.dataset.h = unscaledHeight;

        const displayImg = document.createElement('img');
        displayImg.src = url;
        displayImg.style.width = '100%';
        displayImg.style.height = '100%';
        displayImg.style.display = 'block';
        
        wrapper.appendChild(displayImg);
        this.pagesContainer.appendChild(wrapper);

        if (!this.initialScaleCalculated) {
            this.scale = this.fitScale();
            this.initialScaleCalculated = true;
        }
        this.resizePages();

        this.canvasContainer.scrollTop = 0;
        this.updateZoomDisplay();
    }
}

customElements.define('pdf-viewer', PdfViewer);
