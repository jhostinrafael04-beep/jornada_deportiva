(function () {
  try {
    if (localStorage.getItem('grc_firma_pdf_data')) {
      localStorage.removeItem('grc_firma_pdf_data');
    }
  } catch (e) {}

  function cargarPdfJs(callback) {
    if (window.pdfjsLib) return callback();
    const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    const s = document.createElement('script');
    s.src = cdn + 'pdf.min.js';
    s.onload = function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = cdn + 'pdf.worker.min.js';
      callback();
    };
    s.onerror = function () {
      callback(true);
    };
    document.head.appendChild(s);
  }

  function mostrarModalFirma() {
    const firmaImg = localStorage.getItem('grc_firma_img_data');
    const nombre = localStorage.getItem('grc_nombre_planillera') || 'Sin nombre';
    const cedula = localStorage.getItem('grc_cedula_planillera') || '';

    if (!firmaImg) {
      alert('Primero sube el PDF de la firma y presiona "Guardar Firma".');
      return;
    }

    const previo = document.getElementById('grcModalFirma');
    if (previo) previo.remove();

    const fondo = document.createElement('div');
    fondo.id = 'grcModalFirma';
    fondo.style.cssText =
      'position:fixed; inset:0; background:rgba(15,23,42,0.75); z-index:999999; display:flex; align-items:center; justify-content:center; padding:16px;';

    const tarjeta = document.createElement('div');
    tarjeta.style.cssText =
      'background:#fff; border-radius:16px; max-width:360px; width:100%; padding:20px; text-align:center; font-family:sans-serif; box-shadow:0 10px 25px rgba(0,0,0,0.25);';

    const h = document.createElement('div');
    h.textContent = 'FIRMA OFICIAL GUARDADA';
    h.style.cssText = 'font-weight:bold; font-size:13px; letter-spacing:0.5px; color:#64748b; margin-bottom:12px;';

    const img = document.createElement('img');
    img.src = firmaImg;
    img.style.cssText = 'max-height:140px; max-width:100%; border:1px solid #e2e8f0; border-radius:10px; padding:8px; background:#f8fafc; margin-bottom:10px;';

    const txt = document.createElement('div');
    txt.textContent = nombre + (cedula ? ' — C.I. ' + cedula : '');
    txt.style.cssText = 'font-weight:bold; font-size:13px; color:#0f172a; margin-bottom:14px;';

    const cerrar = document.createElement('div');
    cerrar.textContent = 'Cerrar';
    cerrar.style.cssText =
      'background:#0f172a; color:#fff; padding:10px; border-radius:10px; font-weight:bold; font-size:13px; cursor:pointer;';
    cerrar.onclick = function () {
      fondo.remove();
    };

    tarjeta.appendChild(h);
    tarjeta.appendChild(img);
    tarjeta.appendChild(txt);
    tarjeta.appendChild(cerrar);
    fondo.appendChild(tarjeta);
    document.body.appendChild(fondo);
  }

  // Crea el bloque visual de la firma para incrustarlo en el HTML de reportes y recibos
  function crearSelloHTML(doc) {
    const nombre = localStorage.getItem('grc_nombre_planillera') || '';
    const cedula = localStorage.getItem('grc_cedula_planillera') || '';
    const firmaImg = localStorage.getItem('grc_firma_img_data') || '';

    if (!nombre && !firmaImg) return null;

    const wrap = doc.createElement('div');
    wrap.className = 'grc-sello-oficial';
    wrap.style.cssText = 'text-align:center; margin:0 auto 4px auto; padding:2px; line-height:1.2;';

    if (firmaImg) {
      const img = doc.createElement('img');
      img.src = firmaImg;
      img.style.cssText = 'max-height:52px; max-width:160px; display:block; margin:0 auto 3px auto; object-fit:contain;';
      wrap.appendChild(img);
    }
    if (nombre) {
      const divNom = doc.createElement('div');
      divNom.textContent = nombre;
      divNom.style.cssText = 'font-weight:bold; font-size:11px; color:#0f172a;';
      wrap.appendChild(divNom);
    }
    if (cedula) {
      const divCed = doc.createElement('div');
      divCed.textContent = 'C.I. ' + cedula;
      divCed.style.cssText = 'font-size:10px; color:#334155;';
      wrap.appendChild(divCed);
    }
    return wrap;
  }

  // Estampa la firma en cualquier vista previa HTML (Reporte Oficial, Recibos de Ingreso y Comprobantes de Egreso)
  function estamparEnVistaPrevia(docObjetivo) {
    const doc = docObjetivo || document;
    const firmaImg = localStorage.getItem('grc_firma_img_data') || '';
    const nombre = localStorage.getItem('grc_nombre_planillera') || '';
    const cedula = localStorage.getItem('grc_cedula_planillera') || '';

    if (!firmaImg && !nombre) return;

    const nodos = Array.from(doc.querySelectorAll('p, div, span, td, th, h4, strong, b'));
    nodos.forEach(el => {
      if (el.closest('#grcTarjetaPlanillera') || el.closest('.grc-sello-oficial') || el.closest('#grcModalFirma')) return;
      if (el.children.length > 2) return;

      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();

      const esEncargadoCampo = txt.includes('encargado de campo') || txt.includes('encargado del campo');
      const esFirmaSello = txt.includes('firma / sello') || txt.includes('firma/sello');

      if (esEncargadoCampo || esFirmaSello) {
        const contenedorColumna = el.parentNode;
        if (!contenedorColumna) return;

        // Evitar duplicar si ya está estampado con los mismos datos
        const selloExistente = contenedorColumna.querySelector('.grc-sello-oficial');
        if (selloExistente) {
          if (selloExistente.dataset.firmaHash === (nombre + '|' + cedula + '|' + firmaImg.length)) return;
          selloExistente.remove();
        }

        const nuevoSello = crearSelloHTML(doc);
        if (nuevoSello) {
          nuevoSello.dataset.firmaHash = nombre + '|' + cedula + '|' + firmaImg.length;
          // Insertar justo encima de la línea de firma (o antes del texto "Firma...")
          const lineaDivisoria = contenedorColumna.querySelector('hr, [class*="border-t"]');
          if (lineaDivisoria) {
            contenedorColumna.insertBefore(nuevoSello, lineaDivisoria);
          } else {
            contenedorColumna.insertBefore(nuevoSello, el);
          }
        }

        // Si debajo dice "C.I. / N° Identificación" genérico, actualizarlo con la cédula real
        if (cedula) {
          const hermanos = Array.from(contenedorColumna.querySelectorAll('p, div, span'));
          hermanos.forEach(h => {
            if (h.textContent && h.textContent.toLowerCase().includes('n° identificación')) {
              h.textContent = 'C.I. ' + cedula;
            }
          });
        }
      }
    });
  }

  // También intercepta jsPDF por si algún recibo usa dibujo directo
  function instalarParcheJsPDF() {
    const JsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!JsPDFClass || JsPDFClass.prototype._grcFirmaInstalada) return;
    JsPDFClass.prototype._grcFirmaInstalada = true;

    const textOriginal = JsPDFClass.prototype.text;
    JsPDFClass.prototype.text = function (texto, x, y) {
      const res = textOriginal.apply(this, arguments);
      try {
        const str = Array.isArray(texto) ? texto.join(' ') : String(texto || '');
        const limpio = str.toLowerCase();
        if (
          (limpio.includes('firma / sello') || limpio.includes('firma/sello') || limpio.includes('encargado de campo')) &&
          typeof x === 'number' &&
          typeof y === 'number'
        ) {
          const nombre = localStorage.getItem('grc_nombre_planillera') || '';
          const cedula = localStorage.getItem('grc_cedula_planillera') || '';
          const firmaImg = localStorage.getItem('grc_firma_img_data') || '';
          if (firmaImg) this.addImage(firmaImg, 'PNG', x - 20, y - 24, 40, 14);
          if (nombre || cedula) {
            const sz = this.getFontSize();
            this.setFontSize(7.5);
            textOriginal.call(this, nombre + (cedula ? ' - C.I. ' + cedula : ''), x, y - 6, { align: 'center' });
            this.setFontSize(sz);
          }
        }
      } catch (e) {}
      return res;
    };
  }

  function construirTarjetaPlanillera() {
    if (document.getElementById('grcTarjetaPlanillera')) return;

    const card = document.createElement('div');
    card.id = 'grcTarjetaPlanillera';
    card.style.cssText =
      'background:#ffffff; border-radius:16px; padding:16px; margin:14px auto; max-width:900px; box-shadow:0 1px 4px rgba(0,0,0,0.06); border:1px solid #e2e8f0; font-family:sans-serif;';

    const titulo = document.createElement('div');
    titulo.textContent = 'RESPONSABLE DE PLANILLA (FIRMA PDF)';
    titulo.style.cssText = 'font-size:11px; font-weight:bold; letter-spacing:0.6px; color:#64748b; margin-bottom:10px;';
    card.appendChild(titulo);

    const filaInputs = document.createElement('div');
    filaInputs.style.cssText = 'display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; margin-bottom:10px;';

    const inputNombre = document.createElement('input');
    inputNombre.type = 'text';
    inputNombre.placeholder = 'Nombre de la Planillera';
    inputNombre.value = localStorage.getItem('grc_nombre_planillera') || '';
    inputNombre.style.cssText =
      'width:100%; box-sizing:border-box; background:#f1f5f9; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px; font-size:13px; color:#0f172a; outline:none;';

    const inputCedula = document.createElement('input');
    inputCedula.type = 'text';
    inputCedula.placeholder = 'Documento de Identidad (C.I.)';
    inputCedula.value = localStorage.getItem('grc_cedula_planillera') || '';
    inputCedula.style.cssText =
      'width:100%; box-sizing:border-box; background:#f1f5f9; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px; font-size:13px; color:#0f172a; outline:none;';

    filaInputs.appendChild(inputNombre);
    filaInputs.appendChild(inputCedula);
    card.appendChild(filaInputs);

    const boxArchivo = document.createElement('div');
    boxArchivo.style.cssText =
      'background:#f8fafc; border:1px dashed #cbd5e1; border-radius:10px; padding:10px; margin-bottom:10px;';

    const filaTopPdf = document.createElement('div');
    filaTopPdf.style.cssText = 'display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;';
    const lblPdf = document.createElement('span');
    lblPdf.textContent = 'Subir archivo PDF de la firma:';
    lblPdf.style.cssText = 'font-size:12px; font-weight:bold; color:#475569;';

    const btnQuitar = document.createElement('span');
    btnQuitar.textContent = 'Quitar';
    btnQuitar.style.cssText = 'font-size:12px; font-weight:bold; color:#dc2626; cursor:pointer; display:none;';

    filaTopPdf.appendChild(lblPdf);
    filaTopPdf.appendChild(btnQuitar);

    const inputPDF = document.createElement('input');
    inputPDF.type = 'file';
    inputPDF.accept = 'application/pdf,.pdf';
    inputPDF.style.cssText = 'width:100%; font-size:12px; color:#334155;';

    const filaEstado = document.createElement('div');
    filaEstado.style.cssText =
      'display:none; align-items:center; justify-content:space-between; gap:8px; margin-top:8px; padding-top:8px; border-top:1px solid #e2e8f0;';
    const lblEstado = document.createElement('span');
    lblEstado.style.cssText = 'font-size:12px; font-weight:bold; color:#0284c7;';

    const btnVer = document.createElement('span');
    btnVer.textContent = '👁️ Ver Firma';
    btnVer.style.cssText =
      'background:#0284c7; color:#fff; padding:5px 10px; border-radius:8px; font-size:11px; font-weight:bold; cursor:pointer;';
    btnVer.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      mostrarModalFirma();
    };

    filaEstado.appendChild(lblEstado);
    filaEstado.appendChild(btnVer);

    boxArchivo.appendChild(filaTopPdf);
    boxArchivo.appendChild(inputPDF);
    boxArchivo.appendChild(filaEstado);
    card.appendChild(boxArchivo);

    const filaBotones = document.createElement('div');
    filaBotones.style.cssText = 'display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;';

    const btnGuardar = document.createElement('span');
    btnGuardar.textContent = '💾 Guardar Firma';
    btnGuardar.style.cssText =
      'background:#16a34a; color:#fff; padding:10px 16px; border-radius:10px; font-size:13px; font-weight:bold; cursor:pointer; text-align:center;';

    const msg = document.createElement('span');
    msg.style.cssText = 'font-size:12px; font-weight:bold; color:#15803d;';

    filaBotones.appendChild(btnGuardar);
    filaBotones.appendChild(msg);
    card.appendChild(filaBotones);

    const encabezados = Array.from(document.querySelectorAll('h1, h2, h3, div, span'));
    const seccionIngresos = encabezados.find(el => el.textContent && el.textContent.trim() === 'Ingresos de la Jornada');
    if (seccionIngresos && seccionIngresos.parentNode && seccionIngresos.parentNode.parentNode) {
      seccionIngresos.parentNode.parentNode.insertBefore(card, seccionIngresos.parentNode);
    } else {
      document.body.appendChild(card);
    }

    let tempNombrePdf = localStorage.getItem('grc_firma_pdf_nombre') || '';
    let tempImgFirma = localStorage.getItem('grc_firma_img_data') || '';

    function actualizarVista() {
      const img = localStorage.getItem('grc_firma_img_data');
      const nom = localStorage.getItem('grc_firma_pdf_nombre');
      if (img) {
        filaEstado.style.display = 'flex';
        btnQuitar.style.display = 'inline';
        lblEstado.textContent = '✅ Guardada: ' + (nom || 'Firma.pdf');
      } else {
        filaEstado.style.display = 'none';
        btnQuitar.style.display = 'none';
      }
    }

    inputPDF.addEventListener('change', function (e) {
      const archivo = e.target.files[0];
      if (!archivo) return;

      msg.textContent = '⏳ Leyendo PDF...';
      const lector = new FileReader();
      lector.onload = function (ev) {
        tempNombrePdf = archivo.name;
        cargarPdfJs(async function (err) {
          if (err || !window.pdfjsLib) {
            msg.textContent = '❌ Sin conexión para leer el PDF.';
            return;
          }
          try {
            const pdf = await window.pdfjsLib.getDocument({ data: ev.target.result }).promise;
            const page = await pdf.getPage(1);
            const vp0 = page.getViewport({ scale: 1 });
            const escala = Math.min(1.5, 420 / vp0.width);
            const vp = page.getViewport({ scale: escala });

            const canvas = document.createElement('canvas');
            canvas.width = vp.width;
            canvas.height = vp.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

            tempImgFirma = canvas.toDataURL('image/png');
            filaEstado.style.display = 'flex';
            btnQuitar.style.display = 'inline';
            lblEstado.textContent = '📄 Listo: ' + tempNombrePdf;
            msg.textContent = '⚠️ Presiona "Guardar Firma".';
          } catch (ex) {
            msg.textContent = '❌ No se pudo leer el PDF.';
          }
        });
      };
      lector.readAsArrayBuffer(archivo);
    });

    btnGuardar.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      const nom = inputNombre.value.trim();
      const ced = inputCedula.value.trim();
      if (!nom) {
        alert('Escribe el nombre de la responsable de planilla.');
        return;
      }
      localStorage.setItem('grc_nombre_planillera', nom);
      localStorage.setItem('grc_cedula_planillera', ced);
      if (tempNombrePdf) localStorage.setItem('grc_firma_pdf_nombre', tempNombrePdf);
      if (tempImgFirma) localStorage.setItem('grc_firma_img_data', tempImgFirma);
      msg.textContent = '✅ ¡Guardado! Se incluirá en los PDFs.';
      actualizarVista();
      estamparEnVistaPrevia(document);
    };

    btnQuitar.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      tempNombrePdf = '';
      tempImgFirma = '';
      localStorage.removeItem('grc_firma_pdf_nombre');
      localStorage.removeItem('grc_firma_img_data');
      inputPDF.value = '';
      msg.textContent = '🗑️ Eliminada.';
      actualizarVista();
    };

    actualizarVista();
  }

  function iniciar() {
    instalarParcheJsPDF();
    construirTarjetaPlanillera();
    estamparEnVistaPrevia(document);

    let timer = null;
    const obs = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        estamparEnVistaPrevia(document);
        instalarParcheJsPDF();
      }, 150);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
