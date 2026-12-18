(function () {
  const REPO_GITHUB = 'jhostinrafael04-beep/jornada_deportiva';

  // Cargar librería pdf.js para convertir la primera página del PDF de firma a imagen
  function cargarPdfJs(callback) {
    if (window.pdfjsLib) return callback();
    const s = document.createElement('script');
    s.src = 'https://cloudflare.com';
    s.onload = function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cloudflare.com';
      callback();
    };
    s.onerror = function () {
      callback(true);
    };
    document.head.appendChild(s);
  }

  // Botón global para actualizar APK desde GitHub Releases
  window.grcActualizarApp = async function () {
    try {
      const urlApi = ('https://api.github.com/repos/${REPO_GITHUB}/releases/latest');
      const res = await fetch(urlApi);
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
      w.document.write('<iframe src="' + pdfBase64 + '" style="border:0;width:100%;height:100%;"></iframe>');
    } else {
      window.open(pdfBase64, '_blank');
    }
  };

  function inicializarModulo() {
    const textoPagina = document.body.innerText || '';
    const esPantallaJornada =
      textoPagina.includes('Finanzas') ||
      textoPagina.includes('REPORTE') ||
      textoPagina.includes('Ingresos') ||
      document.querySelectorAll('table').length > 0;

    // Pantalla de inicio (index.html)
    if (!esPantallaJornada) {
      const divBtn = document.createElement('div');
      divBtn.style.cssText = 'text-align:center; margin:16px auto;';
      divBtn.innerHTML =
        '<button type="button" onclick="grcActualizarApp()" ' +
        'style="background:#0284c7; color:#fff; border:none; padding:10px 18px; border-radius:8px; font-weight:bold; font-size:13px; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.15);">' +
        '↻ Actualizar Aplicación</button>';
      document.body.appendChild(divBtn);
      return;
    }

    // Panel en html_de_jornada_deportiva.html
    const panel = document.createElement('div');
    panel.id = 'grcModuloPlanillera';
    panel.style.cssText =
      'max-width:900px; margin:20px auto; padding:16px; background:#ffffff; border:2px solid #0284c7; border-radius:12px; font-family:sans-serif; box-shadow:0 2px 10px rgba(0,0,0,0.08);';

    panel.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;">' +
        '<strong style="font-size:16px; color:#0f172a;">📄 Responsable de Planilla y Firma Oficial (PDF)</strong>' +
        '<button type="button" onclick="grcActualizarApp()" style="background:#0284c7; color:#fff; border:none; padding:7px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">↻ Actualizar Aplicación</button>' +
      '</div>' +

      '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:12px;">' +
        '<div>' +
          '<label style="display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;">Nombre de la Planillera / Responsable</label>' +
          '<input type="text" id="grcInputPlanillera" placeholder="Ej. María Fernanda López" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;">' +
        '</div>' +
        '<div>' +
          '<label style="display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;">C.I. / Documento de Identidad</label>' +
          '<input type="text" id="grcInputCedulaPlanillera" placeholder="Número de documento..." style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;">' +
        '</div>' +
      '</div>' +

      '<div style="background:#f8fafc; border:1px dashed #64748b; border-radius:8px; padding:12px; margin-bottom:12px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">' +
          '<label style="font-size:12px; font-weight:bold; color:#334155;">Subir Firma en PDF (Se estampará en el reporte y en todos los recibos)</label>' +
          '<button type="button" id="grcBtnBorrarPDF" style="background:none; border:none; color:#dc2626; font-size:12px; font-weight:bold; cursor:pointer; text-decoration:underline; display:none;">Quitar firma</button>' +
        '</div>' +
        '<input type="file" id="grcInputFirmaPDF" accept="application/pdf,.pdf" style="width:100%; font-size:13px; color:#334155; margin-bottom:8px;">' +
        '<div id="grcEstadoPDF" style="display:none; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; background:#e0f2fe; border:1px solid #7dd3fc; padding:8px 12px; border-radius:6px;">' +
          '<span id="grcNombreArchivoPDF" style="font-size:12px; font-weight:bold; color:#0369a1;"></span>' +
          '<button type="button" onclick="grcAbrirFirmaPDF()" style="background:#0369a1; color:#fff; border:none; padding:5px 10px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;">👁️ Ver PDF</button>' +
        '</div>' +
        '<div id="grcPreviewImgWrap" style="display:none; text-align:center; margin-top:8px; background:#fff; padding:6px; border:1px solid #e2e8f0; border-radius:6px;">' +
          '<div style="font-size:11px; color:#64748b; margin-bottom:4px;">Vista previa de firma extraída del PDF:</div>' +
          '<img id="grcPreviewFirmaImg" style="max-height:70px; max-width:100%; display:inline-block;">' +
        '</div>' +
      '</div>' +

      '<div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">' +
        '<button type="button" id="grcBtnGuardarTodo" style="background:#16a34a; color:#fff; border:none; padding:10px 20px; border-radius:8px; font-size:14px; font-weight:bold; cursor:pointer; box-shadow:0 2px 5px rgba(0,0,0,0.12);">💾 Guardar Nombre, Documento y Firma</button>' +
        '<span id="grcMsgGuardado" style="font-size:13px; font-weight:bold; color:#15803d;"></span>' +
      '</div>';

    // Insertar antes del reporte oficial o al final
    const nodos = Array.from(document.querySelectorAll('h1, h2, h3, h4, div'));
    const nodoReporte = nodos.find(el => el.textContent && el.textContent.toUpperCase().includes('REPORTE FINANCIERO'));
    if (nodoReporte && nodoReporte.parentNode) {
      nodoReporte.parentNode.insertBefore(panel, nodoReporte);
    } else {
      document.body.appendChild(panel);
    }

    const inputNombre = document.getElementById('grcInputPlanillera');
    const inputCedula = document.getElementById('grcInputCedulaPlanillera');
    const inputPDF = document.getElementById('grcInputFirmaPDF');
    const btnBorrarPDF = document.getElementById('grcBtnBorrarPDF');
    const estadoPDF = document.getElementById('grcEstadoPDF');
    const nombreArchivoPDF = document.getElementById('grcNombreArchivoPDF');
    const previewWrap = document.getElementById('grcPreviewImgWrap');
    const previewImg = document.getElementById('grcPreviewFirmaImg');
    const btnGuardar = document.getElementById('grcBtnGuardarTodo');
    const msgGuardado = document.getElementById('grcMsgGuardado');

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

      msgGuardado.textContent = '⏳ Procesando PDF de firma...';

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
              console.warn('No se pudo renderizar vista previa del PDF:', renderErr);
            }
          }
          estadoPDF.style.display = 'flex';
          btnBorrarPDF.style.display = 'inline-block';
          nombreArchivoPDF.textContent = '📄 Listo para guardar: ' + pdfTemporalNombre;
          msgGuardado.textContent = '⚠️ Haz clic en "Guardar Nombre, Documento y Firma" para aplicar.';
        });
      };
      lector.readAsDataURL(archivo);
    });

    btnGuardar.onclick = function () {
      const nombre = inputNombre.value.trim();
      const cedula = inputCedula.value.trim();

      if (!nombre) {
        alert('Por favor escribe el nombre de la planillera o responsable antes de guardar.');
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

        msgGuardado.textContent = '✅ ¡Guardado y vinculado al reporte y recibos!';
        sincronizarTodoElDocumento();
      } catch (e) {
        alert('Error al guardar: el archivo PDF es demasiado grande para la memoria del navegador.');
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

    // Crea el bloque visual del sello con firma + nombre + documento usando DOM nativo
    function crearNodoSello(docObjetivo) {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const pdfData = localStorage.getItem('grc_firma_pdf_data') || '';
      const pdfNombre = localStorage.getItem('grc_firma_pdf_nombre') || 'Firma.pdf';
      const firmaImg = localStorage.getItem('grc_firma_img_data') || '';

      if (!nombre && !firmaImg && !pdfData) return null;

      const contenedor = docObjetivo.createElement('div');
      contenedor.className = 'grc-firma-estampada';
      contenedor.style.cssText = 'text-align:center; margin:4px auto; padding:2px;';

      if (firmaImg) {
        const img = docObjetivo.createElement('img');
        img.src = firmaImg;
        img.style.cssText = 'max-height:58px; max-width:180px; display:block; margin:0 auto 2px auto;';
        contenedor.appendChild(img);
      } else if (pdfData) {
        const aviso = docObjetivo.createElement('div');
        aviso.textContent = '[Firma Digital PDF: ' + pdfNombre + ']';
        aviso.style.cssText = 'font-size:10px; color:#0369a1; font-weight:bold; margin-bottom:2px;';
        contenedor.appendChild(aviso);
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

    // Estampa en "Firma Encargado de Campo / Arbitraje" Y en "Firma / Sello TORNEO CMFIJ 2026"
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

        const esFirmaReporte =
          txt.includes('encargado') && (txt.includes('campo') || txt.includes('arbitraje'));

        const esFirmaRecibo =
          txt.includes('firma / sello') ||
          txt.includes('firma/sello') ||
          txt.includes('torneo cmfij');

        if (esFirmaReporte || esFirmaRecibo) {
          const contenedorPadre = el.parentNode;
          if (!contenedorPadre) return;

          const selloAnterior = contenedorPadre.querySelector('.grc-firma-estampada');
          if (selloAnterior) selloAnterior.remove();

          const nuevoSello = crearNodoSello(document);
          if (nuevoSello) {
            contenedorPadre.insertBefore(nuevoSello, el);
          }
        }
      });
    }

    // Inyectar la firma si la app abre una ventana nueva (window.open) para imprimir recibos
    const windowOpenOriginal = window.open;
    window.open = function () {
      const nuevaWin = windowOpenOriginal.apply(this, arguments);
      if (nuevaWin) {
        setTimeout(function () {
          try {
            if (!nuevaWin.document || !nuevaWin.document.body) return;
            const nodosWin = Array.from(nuevaWin.document.querySelectorAll('p, div, span, td, th, h4, strong, b'));
            nodosWin.forEach(el => {
              if (el.children.length > 3) return;
              const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
              if (
                (txt.includes('encargado') && (txt.includes('campo') || txt.includes('arbitraje'))) ||
                txt.includes('firma / sello') ||
                txt.includes('firma/sello') ||
                txt.includes('torneo cmfij')
              ) {
                const padre = el.parentNode;
                if (padre && !padre.querySelector('.grc-firma-estampada')) {
                  const sello = crearNodoSello(nuevaWin.document);
                  if (sello) padre.insertBefore(sello, el);
                }
              }
            });
          } catch (err) {
            // Ignorar si es enlace externo
          }
        }, 400);
      }
      return nuevaWin;
    };

    // Interceptar jsPDF si la app descarga PDFs directamente
    function parchearJsPDF() {
      const jsPDFRef = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
      if (jsPDFRef && !jsPDFRef.prototype._grcParcheado) {
        jsPDFRef.prototype._grcParcheado = true;
        const saveOriginal = jsPDFRef.prototype.save;
        jsPDFRef.prototype.save = function () {
          const nombre = localStorage.getItem('grc_nombre_planillera') || '';
          const cedula = localStorage.getItem('grc_cedula_planillera') || '';
          const firmaImg = localStorage.getItem('grc_firma_img_data') || '';

          if (nombre || firmaImg) {
            try {
              const pageHeight = this.internal.pageSize.getHeight();
              const pageWidth = this.internal.pageSize.getWidth();
              const xCentro = pageWidth / 2;

              if (firmaImg) {
                this.addImage(firmaImg, 'PNG', xCentro - 22, pageHeight - 44, 44, 16);
              }
              this.setFontSize(9);
              this.setTextColor(15, 23, 42);
              if (nombre) {
                this.text(
                  nombre + (cedula ? ' — C.I. ' + cedula : ''),
                  xCentro,
                  pageHeight - 24,
                  { align: 'center' }
                );
              }
            } catch (e) {
              console.warn('No se pudo estampar firma en jsPDF:', e);
            }
          }
          return saveOriginal.apply(this, arguments);
        };
      }
    }

        // Botón verde de WhatsApp en cada fila de ingresos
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
            const tieneFirma = localStorage.getItem('grc_firma_pdf_data') ? 'Firmado digitalmente (PDF)' : 'Sin firma adjunta';

            const texto =
              '*RECIBO DE PAGO - GRC_KORU*%0A' +
              '⚽ *Equipo:* ' + encodeURIComponent(equipo) + '%0A' +
              '📋 *Concepto:* ' + encodeURIComponent(detalle) + '%0A' +
              '💵 *Valor:* ' + encodeURIComponent(monto) + '%0A' +
              '✍️ *Planillera:* ' + encodeURIComponent(planillera + (cedula ? ' (C.I. ' + cedula + ')' : '')) + '%0A' +
              '📄 *Estado:* ' + encodeURIComponent(tieneFirma);

            const baseWa = ['https://', 'wa.me', '/?text='].join('');
            windowOpenOriginal.call(window, baseWa + texto, '_blank');
          };
          celdas[celdas.length - 1].appendChild(btn);
        }
      });
    }

    sincronizarTodoElDocumento();
    inyectarBotonesWhatsApp();
    parchearJsPDF();

    // Observar cualquier recibo modal o tabla que se abra dinámicamente
    const obs = new MutationObserver(function () {
      inyectarBotonesWhatsApp();
      sincronizarTodoElDocumento();
      parchearJsPDF();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarModulo);
  } else {
    inicializarModulo();
  }
})();
