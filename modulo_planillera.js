(function () {
  const REPO_GITHUB = 'jhostinrafael04-beep/jornada_deportiva';

  window.grcActualizarApp = async function () {
    try {
      const apiBase = ['https://api.github.com/repos/${REPO_GITHUB}/releases/latest'].join('');
      const res = await fetch(apiBase + REPO_GITHUB + '/releases/latest');
      if (!res.ok) throw new Error();
      const data = await res.json();
      const apk = (data.assets || []).find(a => a.name.endsWith('.apk'));
      const url = apk ? apk.browser_download_url : data.html_url;
      if (confirm('Nueva versión disponible: ' + (data.name || data.tag_name) + '\n\n¿Descargar e instalar actualización ahora?')) {
        window.open(url, '_blank');
      }
    } catch (e) {
      alert('No se pudo verificar actualizaciones. Revisa tu conexión a internet.');
    }
  };

  window.grcAbrirFirmaPDF = function () {
    const pdfBase64 = localStorage.getItem('grc_firma_pdf_data');
    if (!pdfBase64) {
      alert('No hay ningún archivo PDF de firma guardado.');
      return;
    }
    const w = window.open();
    if (w) {
      const iframe = w.document.createElement('iframe');
      iframe.src = pdfBase64;
      iframe.style.cssText = 'border:0;width:100%;height:100%;';
      w.document.body.style.margin = '0';
      w.document.body.appendChild(iframe);
    } else {
      window.open(pdfBase64, '_blank');
    }
  };

  function cargarPdfJs(callback) {
    if (window.pdfjsLib) return callback();
    const cdn = ['https://', 'https://cloudflare.com', '/ajax/libs/pdf.js/3.11.174/'].join('');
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

  function inicializarModulo() {
    if (document.getElementById('grcModuloPlanillera')) return;

    const panel = document.createElement('div');
    panel.id = 'grcModuloPlanillera';
    panel.style.cssText =
      'max-width:900px; margin:20px auto; padding:16px; background:#ffffff; border:2px solid #0284c7; border-radius:12px; font-family:sans-serif; box-shadow:0 2px 10px rgba(0,0,0,0.08);';

    // Encabezado del módulo
    const header = document.createElement('div');
    header.style.cssText =
      'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;';

    const titulo = document.createElement('strong');
    titulo.textContent = '📄 Responsable de Planilla y Firma Oficial (PDF)';
    titulo.style.cssText = 'font-size:16px; color:#0f172a;';

    const btnActualizar = document.createElement('button');
    btnActualizar.type = 'button';
    btnActualizar.textContent = '↻ Actualizar Aplicación';
    btnActualizar.style.cssText =
      'background:#0284c7; color:#fff; border:none; padding:7px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;';
    btnActualizar.onclick = window.grcActualizarApp;

    header.appendChild(titulo);
    header.appendChild(btnActualizar);
    panel.appendChild(header);

    // Campos de Nombre y Documento
    const gridInputs = document.createElement('div');
    gridInputs.style.cssText =
      'display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:12px;';

    const wrapNombre = document.createElement('div');
    const lblNombre = document.createElement('label');
    lblNombre.textContent = 'Nombre de la Planillera / Responsable';
    lblNombre.style.cssText = 'display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;';
    const inputNombre = document.createElement('input');
    inputNombre.type = 'text';
    inputNombre.placeholder = 'Ej. María Fernanda López';
    inputNombre.style.cssText =
      'width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;';
    wrapNombre.appendChild(lblNombre);
    wrapNombre.appendChild(inputNombre);

    const wrapCedula = document.createElement('div');
    const lblCedula = document.createElement('label');
    lblCedula.textContent = 'C.I. / Documento de Identidad';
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

    // Zona de subida de PDF
    const boxPdf = document.createElement('div');
    boxPdf.style.cssText =
      'background:#f8fafc; border:1px dashed #64748b; border-radius:8px; padding:12px; margin-bottom:12px;';

    const topPdf = document.createElement('div');
    topPdf.style.cssText =
      'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;';
    const lblPdf = document.createElement('label');
    lblPdf.textContent = 'Subir Firma en PDF (Se estampará en el reporte y en todos los recibos)';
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
    const btnVerPDF = document.createElement('button');
    btnVerPDF.type = 'button';
    btnVerPDF.textContent = '👁️ Ver PDF';
    btnVerPDF.style.cssText =
      'background:#0369a1; color:#fff; border:none; padding:5px 10px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;';
    btnVerPDF.onclick = window.grcAbrirFirmaPDF;

    estadoPDF.appendChild(nombreArchivoPDF);
    estadoPDF.appendChild(btnVerPDF);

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
    btnGuardar.textContent = '💾 Guardar Nombre, Documento y Firma';
    btnGuardar.style.cssText =
      'background:#16a34a; color:#fff; border:none; padding:10px 20px; border-radius:8px; font-size:14px; font-weight:bold; cursor:pointer;';
    const msgGuardado = document.createElement('span');
    msgGuardado.style.cssText = 'font-size:13px; font-weight:bold; color:#15803d;';

    footerGuardar.appendChild(btnGuardar);
    footerGuardar.appendChild(msgGuardado);
    panel.appendChild(footerGuardar);

    // Insertar en el documento
    const nodos = Array.from(document.querySelectorAll('h1, h2, h3, h4, div'));
    const nodoReporte = nodos.find(el => el.textContent && el.textContent.toUpperCase().includes('REPORTE FINANCIERO'));
    if (nodoReporte && nodoReporte.parentNode) {
      nodoReporte.parentNode.insertBefore(panel, nodoReporte);
    } else {
      document.body.appendChild(panel);
    }

    let pdfTemporalBase64 = localStorage.getItem('grc_firma_pdf_data') || '';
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

      if (archivo.size > 3 * 1024 * 1024) {
        alert('El PDF supera los 3 MB. Usa un PDF más liviano.');
        inputPDF.value = '';
        return;
      }

      msgGuardado.textContent = '⏳ Procesando PDF...';

      const lector = new FileReader();
      lector.onload = function (ev) {
        pdfTemporalBase64 = ev.target.result;
        pdfTemporalNombre = archivo.name;

        cargarPdfJs(async function (err) {
          if (!err && window.pdfjsLib) {
            try {
              const pdf = await window.pdfjsLib.getDocument(pdfTemporalBase64).promise;
              const page = await pdf.getPage(1);
              const viewport = page.getViewport({ scale: 1.5 });
              const canvas = document.createElement('canvas');
              canvas.width = viewport.width;
              canvas.height = viewport.height;
              await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
              firmaImagenTemporal = canvas.toDataURL('image/png');
              previewImg.src = firmaImagenTemporal;
              previewWrap.style.display = 'block';
            } catch (renderErr) {
              console.warn('Error al previsualizar PDF:', renderErr);
            }
          }
          estadoPDF.style.display = 'flex';
          btnBorrarPDF.style.display = 'inline-block';
          nombreArchivoPDF.textContent = '📄 Listo: ' + pdfTemporalNombre;
          msgGuardado.textContent = '⚠️ Presiona "Guardar" para aplicar.';
        });
      };
      lector.readAsDataURL(archivo);
    });

    btnGuardar.onclick = function () {
      const nombre = inputNombre.value.trim();
      const cedula = inputCedula.value.trim();

      if (!nombre) {
        alert('Escribe el nombre de la planillera o responsable antes de guardar.');
        inputNombre.focus();
        return;
      }

      try {
        localStorage.setItem('grc_nombre_planillera', nombre);
        localStorage.setItem('grc_cedula_planillera', cedula);
        if (pdfTemporalBase64) {
          localStorage.setItem('grc_firma_pdf_data', pdfTemporalBase64);
          localStorage.setItem('grc_firma_pdf_nombre', pdfTemporalNombre);
        }
        if (firmaImagenTemporal) {
          localStorage.setItem('grc_firma_img_data', firmaImagenTemporal);
        }

        msgGuardado.textContent = '✅ ¡Guardado correctamente!';
        sincronizarTodoElDocumento();
      } catch (e) {
        alert('El archivo PDF es muy pesado para guardarse.');
      }
    };

    btnBorrarPDF.onclick = function () {
      pdfTemporalBase64 = '';
      pdfTemporalNombre = '';
      firmaImagenTemporal = '';
      localStorage.removeItem('grc_firma_pdf_data');
      localStorage.removeItem('grc_firma_pdf_nombre');
      localStorage.removeItem('grc_firma_img_data');
      inputPDF.value = '';
      estadoPDF.style.display = 'none';
      previewWrap.style.display = 'none';
      btnBorrarPDF.style.display = 'none';
      msgGuardado.textContent = '🗑️ Firma eliminada.';
      sincronizarTodoElDocumento();
    };

    function crearNodoSello(docObjetivo) {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const firmaImg = localStorage.getItem('grc_firma_img_data') || '';
      const pdfData = localStorage.getItem('grc_firma_pdf_data') || '';

      if (!nombre && !firmaImg && !pdfData) return null;

      const contenedor = docObjetivo.createElement('div');
      contenedor.className = 'grc-firma-estampada';
      contenedor.style.cssText = 'text-align:center; margin:4px auto; padding:2px;';

      if (firmaImg) {
        const img = docObjetivo.createElement('img');
        img.src = firmaImg;
        img.style.cssText = 'max-height:58px; max-width:180px; display:block; margin:0 auto 2px auto;';
        contenedor.appendChild(img);
      }
      if (nombre) {
        const divNombre = docObjetivo.createElement('div');
        divNombre.textContent = nombre;
        divNombre.style.cssText = 'font-weight:bold; font-size:12px; color:#0f172a; line-height:1.2;';
        contenedor.appendChild(divNombre);
      }
      if (cedula) {
        const divCedula = docObjetivo.createElement('div');
        divCedula.textContent = 'C.I. / Doc: ' + cedula;
        divCedula.style.cssText = 'font-size:11px; color:#334155; line-height:1.2;';
        contenedor.appendChild(divCedula);
      }
      return contenedor;
    }

    function sincronizarTodoElDocumento() {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const pdfData = localStorage.getItem('grc_firma_pdf_data') || '';
      const pdfNombre = localStorage.getItem('grc_firma_pdf_nombre') || 'Firma.pdf';
      const firmaImg = localStorage.getItem('grc_firma_img_data') || '';

      if (nombre && !inputNombre.value) inputNombre.value = nombre;
      if (cedula && !inputCedula.value) inputCedula.value = cedula;

      if (pdfData) {
        estadoPDF.style.display = 'flex';
        btnBorrarPDF.style.display = 'inline-block';
        nombreArchivoPDF.textContent = '✅ Guardado: ' + pdfNombre;
      }
      if (firmaImg) {
        previewImg.src = firmaImg;
        previewWrap.style.display = 'block';
      }

      const candidatos = Array.from(document.querySelectorAll('p, div, span, td, th, h4, strong, b, label'));
      candidatos.forEach(el => {
        if (el.closest('#grcModuloPlanillera') || el.closest('.grc-firma-estampada')) return;
        if (el.children.length > 3) return;

        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        const esFirmaReporte = txt.includes('encargado') && (txt.includes('campo') || txt.includes('arbitraje'));
        const esFirmaRecibo = txt.includes('firma / sello') || txt.includes('firma/sello') || txt.includes('torneo cmfij');

        if (esFirmaReporte || esFirmaRecibo) {
          const padre = el.parentNode;
          if (!padre) return;
          const anterior = padre.querySelector('.grc-firma-estampada');
          if (anterior) anterior.remove();
          const nuevo = crearNodoSello(document);
          if (nuevo) padre.insertBefore(nuevo, el);
        }
      });
    }

    function inyectarBotonesWhatsApp() {
      document.querySelectorAll('table tbody tr').forEach(tr => {
        if (tr.dataset.waListo) return;
        const celdas = tr.querySelectorAll('td');
        if (celdas.length >= 3) {
          tr.dataset.waListo = '1';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = 'WhatsApp';
          btn.style.cssText =
            'background:#16a34a; color:#fff; border:none; padding:4px 8px; border-radius:5px; font-size:11px; font-weight:bold; margin-left:4px; cursor:pointer;';
          btn.onclick = function () {
            const equipo = celdas[0].innerText.trim();
            const detalle = celdas[1].innerText.trim();
            const monto = celdas[2].innerText.trim();
            const planillera = localStorage.getItem('grc_nombre_planillera') || 'Administración';
            const cedula = localStorage.getItem('grc_cedula_planillera');
            const texto =
              '*RECIBO DE PAGO - GRC_KORU*%0A' +
              '⚽ *Equipo:* ' + encodeURIComponent(equipo) + '%0A' +
              '📋 *Concepto:* ' + encodeURIComponent(detalle) + '%0A' +
              '💵 *Valor:* ' + encodeURIComponent(monto) + '%0A' +
              '✍️ *Planillera:* ' + encodeURIComponent(planillera + (cedula ? ' (C.I. ' + cedula + ')' : ''));
            const baseWa = ['https://', 'wa.me', '/?text='].join('');
            window.open(baseWa + texto, '_blank');
          };
          celdas[celdas.length - 1].appendChild(btn);
        }
      });
    }

    sincronizarTodoElDocumento();
    inyectarBotonesWhatsApp();

    let temporizadorObs = null;
    const obs = new MutationObserver(function () {
      clearTimeout(temporizadorObs);
      temporizadorObs = setTimeout(function () {
        inyectarBotonesWhatsApp();
        sincronizarTodoElDocumento();
      }, 250);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarModulo);
  } else {
    inicializarModulo();
  }
})();
