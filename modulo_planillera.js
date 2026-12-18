(function () {
  // Limpieza de seguridad de archivos pesados anteriores para evitar congelamientos
  try {
    const viejoPdf = localStorage.getItem('grc_firma_pdf_data');
    if (viejoPdf) localStorage.removeItem('grc_firma_pdf_data');
  } catch (e) {}

  function cargarPdfJs(callback) {
    if (window.pdfjsLib) return callback();
    const cdn = ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/'].join('');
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

  function abrirVisorFirma(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const firmaImg = localStorage.getItem('grc_firma_img_data');
    const nombre = localStorage.getItem('grc_nombre_planillera') || 'Sin nombre';
    const cedula = localStorage.getItem('grc_cedula_planillera') || '';

    if (!firmaImg) {
      alert('No hay ninguna firma guardada todavía.');
      return;
    }

    const anterior = document.getElementById('grcModalVisorFirma');
    if (anterior) anterior.remove();

    const overlay = document.createElement('div');
    overlay.id = 'grcModalVisorFirma';
    overlay.style.cssText =
      'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.75); z-index:99999; display:flex; align-items:center; justify-content:center; padding:16px;';

    const caja = document.createElement('div');
    caja.style.cssText =
      'background:#fff; border-radius:12px; max-width:420px; width:100%; padding:20px; text-align:center; font-family:sans-serif; box-shadow:0 10px 25px rgba(0,0,0,0.3);';

    const titulo = document.createElement('h3');
    titulo.textContent = 'Firma de Responsable de Planilla';
    titulo.style.cssText = 'margin:0 0 12px 0; font-size:16px; color:#0f172a;';

    const img = document.createElement('img');
    img.src = firmaImg;
    img.style.cssText = 'max-height:160px; max-width:100%; border:1px solid #cbd5e1; border-radius:8px; padding:8px; background:#f8fafc; margin-bottom:10px;';

    const info = document.createElement('div');
    info.textContent = nombre + (cedula ? ' — C.I. ' + cedula : '');
    info.style.cssText = 'font-weight:bold; font-size:13px; color:#334155; margin-bottom:16px;';

    const btnCerrar = document.createElement('button');
    btnCerrar.type = 'button';
    btnCerrar.textContent = 'Cerrar';
    btnCerrar.style.cssText =
      'background:#0f172a; color:#fff; border:none; padding:10px 20px; border-radius:8px; font-weight:bold; font-size:13px; cursor:pointer; width:100%;';
    btnCerrar.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      overlay.remove();
    });

    caja.appendChild(titulo);
    caja.appendChild(img);
    caja.appendChild(info);
    caja.appendChild(btnCerrar);
    overlay.appendChild(caja);
    document.body.appendChild(overlay);
  }

  function inicializarPlanillera() {
    if (document.getElementById('grcModuloPlanillera')) return;

    const panel = document.createElement('div');
    panel.id = 'grcModuloPlanillera';
    panel.style.cssText =
      'max-width:900px; margin:20px auto; padding:16px; background:#ffffff; border:2px solid #0284c7; border-radius:12px; font-family:sans-serif; box-shadow:0 2px 10px rgba(0,0,0,0.08);';

    const titulo = document.createElement('div');
    titulo.textContent = '📄 Responsable de Planilla (Nombre, Documento y Firma PDF)';
    titulo.style.cssText =
      'font-size:16px; font-weight:bold; color:#0f172a; border-bottom:1px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;';
    panel.appendChild(titulo);

    // Inputs Nombre y Cédula
    const gridInputs = document.createElement('div');
    gridInputs.style.cssText =
      'display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:12px;';

    const wrapNombre = document.createElement('div');
    const lblNombre = document.createElement('label');
    lblNombre.textContent = 'Nombre de la Responsable de Planilla';
    lblNombre.style.cssText = 'display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;';
    const inputNombre = document.createElement('input');
    inputNombre.type = 'text';
    inputNombre.placeholder = 'Escribe el nombre completo...';
    inputNombre.style.cssText =
      'width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;';
    wrapNombre.appendChild(lblNombre);
    wrapNombre.appendChild(inputNombre);

    const wrapCedula = document.createElement('div');
    const lblCedula = document.createElement('label');
    lblCedula.textContent = 'Documento de Identidad (C.I.)';
    lblCedula.style.cssText = 'display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;';
    const inputCedula = document.createElement('input');
    inputCedula.type = 'text';
    inputCedula.placeholder = 'Número de documento...';
    inputCedula.style.cssText =
      'width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;';
    wrapCedula.appendChild(lblCedula);
    wrapCedula.appendChild(inputCedula);

    gridInputs.appendChild(wrapNombre);
    gridInputs.appendChild(wrapCedula);
    panel.appendChild(gridInputs);

    // Zona Firma PDF
    const boxPdf = document.createElement('div');
    boxPdf.style.cssText =
      'background:#f8fafc; border:1px dashed #64748b; border-radius:8px; padding:12px; margin-bottom:12px;';

    const topPdf = document.createElement('div');
    topPdf.style.cssText =
      'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;';
    const lblPdf = document.createElement('label');
    lblPdf.textContent = 'Subir Firma en PDF';
    lblPdf.style.cssText = 'font-size:12px; font-weight:bold; color:#334155;';

    const btnBorrarPDF = document.createElement('button');
    btnBorrarPDF.type = 'button';
    btnBorrarPDF.textContent = 'Quitar firma';
    btnBorrarPDF.style.cssText =
      'background:none; border:none; color:#dc2626; font-size:12px; font-weight:bold; cursor:pointer; text-decoration:underline; display:none;';

    topPdf.appendChild(lblPdf);
    topPdf.appendChild(btnBorrarPDF);

    const inputPDF = document.createElement('input');
    inputPDF.type = 'file';
    inputPDF.accept = 'application/pdf,.pdf';
    inputPDF.style.cssText = 'width:100%; font-size:13px; color:#334155; margin-bottom:8px;';

    const estadoPDF = document.createElement('div');
    estadoPDF.style.cssText =
      'display:none; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; background:#e0f2fe; border:1px solid #7dd3fc; padding:8px 12px; border-radius:6px;';
    const nombreArchivoPDF = document.createElement('span');
    nombreArchivoPDF.style.cssText = 'font-size:12px; font-weight:bold; color:#0369a1;';

    const btnVerFirma = document.createElement('button');
    btnVerFirma.type = 'button';
    btnVerFirma.textContent = '👁️ Ver Firma';
    btnVerFirma.style.cssText =
      'background:#0369a1; color:#fff; border:none; padding:6px 12px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;';
    btnVerFirma.addEventListener('click', abrirVisorFirma);

    estadoPDF.appendChild(nombreArchivoPDF);
    estadoPDF.appendChild(btnVerFirma);

    const previewWrap = document.createElement('div');
    previewWrap.style.cssText =
      'display:none; text-align:center; margin-top:8px; background:#fff; padding:6px; border:1px solid #e2e8f0; border-radius:6px;';
    const previewImg = document.createElement('img');
    previewImg.style.cssText = 'max-height:70px; max-width:100%; display:inline-block;';
    previewWrap.appendChild(previewImg);

    boxPdf.appendChild(topPdf);
    boxPdf.appendChild(inputPDF);
    boxPdf.appendChild(estadoPDF);
    boxPdf.appendChild(previewWrap);
    panel.appendChild(boxPdf);

    // Botón Guardar
    const footerGuardar = document.createElement('div');
    footerGuardar.style.cssText = 'display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;';
    const btnGuardar = document.createElement('button');
    btnGuardar.type = 'button';
    btnGuardar.textContent = '💾 Guardar Datos y Firma';
    btnGuardar.style.cssText =
      'background:#16a34a; color:#fff; border:none; padding:10px 20px; border-radius:8px; font-size:14px; font-weight:bold; cursor:pointer;';
    const msgGuardado = document.createElement('span');
    msgGuardado.style.cssText = 'font-size:13px; font-weight:bold; color:#15803d;';

    footerGuardar.appendChild(btnGuardar);
    footerGuardar.appendChild(msgGuardado);
    panel.appendChild(footerGuardar);

    const nodos = Array.from(document.querySelectorAll('h1, h2, h3, h4, div'));
    const nodoReporte = nodos.find(el => el.textContent && el.textContent.toUpperCase().includes('REPORTE FINANCIERO'));
    if (nodoReporte && nodoReporte.parentNode) {
      nodoReporte.parentNode.insertBefore(panel, nodoReporte);
    } else {
      document.body.appendChild(panel);
    }

    let pdfTemporalNombre = localStorage.getItem('grc_firma_pdf_nombre') || '';
    let firmaImagenTemporal = localStorage.getItem('grc_firma_img_data') || '';

    inputPDF.addEventListener('change', function (e) {
      const archivo = e.target.files[0];
      if (!archivo) return;

      if (archivo.type !== 'application/pdf' && !archivo.name.toLowerCase().endsWith('.pdf')) {
        alert('Selecciona únicamente un archivo en formato PDF.');
        inputPDF.value = '';
        return;
      }

            msgGuardado.textContent = '⏳ Procesando PDF...';

      const lector = new FileReader();
      lector.onload = function (ev) {
        const bufferPdf = ev.target.result;
        pdfTemporalNombre = archivo.name;

        cargarPdfJs(async function (err) {
          if (err || !window.pdfjsLib) {
            msgGuardado.textContent = '❌ No se pudo cargar el lector PDF (revisa internet).';
            return;
          }
          try {
            const pdf = await window.pdfjsLib.getDocument({ data: bufferPdf }).promise;
            const page = await pdf.getPage(1);
            const viewportOriginal = page.getViewport({ scale: 1 });
            const escala = Math.min(1.5, 420 / viewportOriginal.width);
            const viewport = page.getViewport({ scale: escala });

            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;

            firmaImagenTemporal = canvas.toDataURL('image/png');
            previewImg.src = firmaImagenTemporal;
            previewWrap.style.display = 'block';
            estadoPDF.style.display = 'flex';
            btnBorrarPDF.style.display = 'inline-block';
            nombreArchivoPDF.textContent = '📄 Listo: ' + pdfTemporalNombre;
            msgGuardado.textContent = '⚠️ Presiona "Guardar Datos y Firma" para aplicar.';
          } catch (renderErr) {
            msgGuardado.textContent = '❌ No se pudo leer ese archivo PDF.';
          }
        });
      };
      lector.readAsArrayBuffer(archivo);
    });

    btnGuardar.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();

      const nombre = inputNombre.value.trim();
      const cedula = inputCedula.value.trim();

      if (!nombre) {
        alert('Escribe el nombre de la responsable de planilla antes de guardar.');
        inputNombre.focus();
        return;
      }

      try {
        localStorage.setItem('grc_nombre_planillera', nombre);
        localStorage.setItem('grc_cedula_planillera', cedula);
        if (pdfTemporalNombre) localStorage.setItem('grc_firma_pdf_nombre', pdfTemporalNombre);
        if (firmaImagenTemporal) localStorage.setItem('grc_firma_img_data', firmaImagenTemporal);

        msgGuardado.textContent = '✅ ¡Guardado correctamente!';
        estamparFirmasEnDocumentos();
      } catch (err) {
        alert('No se pudo guardar en la memoria del dispositivo.');
      }
    });

    btnBorrarPDF.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      pdfTemporalNombre = '';
      firmaImagenTemporal = '';
      localStorage.removeItem('grc_firma_pdf_nombre');
      localStorage.removeItem('grc_firma_img_data');
      inputPDF.value = '';
      estadoPDF.style.display = 'none';
      previewWrap.style.display = 'none';
      btnBorrarPDF.style.display = 'none';
      msgGuardado.textContent = '🗑️ Firma eliminada.';
      estamparFirmasEnDocumentos();
    });

    function crearNodoSello() {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const firmaImg = localStorage.getItem('grc_firma_img_data') || '';

      if (!nombre && !firmaImg) return null;

      const contenedor = document.createElement('div');
      contenedor.className = 'grc-firma-estampada';
      contenedor.style.cssText = 'text-align:center; margin:4px auto; padding:2px;';

      if (firmaImg) {
        const img = document.createElement('img');
        img.src = firmaImg;
        img.style.cssText = 'max-height:58px; max-width:180px; display:block; margin:0 auto 2px auto;';
        contenedor.appendChild(img);
      }
      if (nombre) {
        const divNombre = document.createElement('div');
        divNombre.textContent = nombre;
        divNombre.style.cssText = 'font-weight:bold; font-size:12px; color:#0f172a; line-height:1.2;';
        contenedor.appendChild(divNombre);
      }
      if (cedula) {
        const divCedula = document.createElement('div');
        divCedula.textContent = 'C.I. / Doc: ' + cedula;
        divCedula.style.cssText = 'font-size:11px; color:#334155; line-height:1.2;';
        contenedor.appendChild(divCedula);
      }
      return contenedor;
    }

    function estamparFirmasEnDocumentos() {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const pdfNombre = localStorage.getItem('grc_firma_pdf_nombre') || '';
      const firmaImg = localStorage.getItem('grc_firma_img_data') || '';

      if (nombre && !inputNombre.value) inputNombre.value = nombre;
      if (cedula && !inputCedula.value) inputCedula.value = cedula;

      if (firmaImg) {
        estadoPDF.style.display = 'flex';
        btnBorrarPDF.style.display = 'inline-block';
        nombreArchivoPDF.textContent = '✅ Guardado: ' + (pdfNombre || 'Firma.pdf');
        previewImg.src = firmaImg;
        previewWrap.style.display = 'block';
      }

      const candidatos = Array.from(document.querySelectorAll('p, div, span, td, th, h4, strong, b, label'));
      candidatos.forEach(el => {
        if (el.closest('#grcModuloPlanillera') || el.closest('.grc-firma-estampada') || el.closest('#grcModalVisorFirma')) return;
        if (el.children.length > 3) return;

        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        const esFirmaReporte = txt.includes('encargado') && (txt.includes('campo') || txt.includes('arbitraje'));
        const esFirmaRecibo = txt.includes('firma / sello') || txt.includes('firma/sello') || txt.includes('torneo cmfij');

        if (esFirmaReporte || esFirmaRecibo) {
          const padre = el.parentNode;
          if (!padre) return;
          const anterior = padre.querySelector('.grc-firma-estampada');
          if (anterior) anterior.remove();
          const nuevo = crearNodoSello();
          if (nuevo) padre.insertBefore(nuevo, el);
        }
      });
    }

    estamparFirmasEnDocumentos();

    let temporizador = null;
    const obs = new MutationObserver(function () {
      clearTimeout(temporizador);
      temporizador = setTimeout(estamparFirmasEnDocumentos, 300);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarPlanillera);
  } else {
    inicializarPlanillera();
  }
})();
