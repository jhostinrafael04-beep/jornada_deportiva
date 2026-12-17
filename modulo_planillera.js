(function () {
  const REPO_GITHUB = 'jhostinrafael04-beep/jornada_deportiva';

  // Función global para actualizar la APK desde GitHub Releases
  window.grcActualizarApp = async function () {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO_GITHUB}/releases/latest`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      const apk = (data.assets || []).find(a => a.name.endsWith('.apk'));
      const url = apk ? apk.browser_download_url : data.html_url;

      if (confirm(`Nueva versión disponible: ${data.name || data.tag_name}\n\n¿Descargar e instalar actualización ahora?`)) {
        window.open(url, '_blank');
      }
    } catch (e) {
      alert('No se pudo verificar actualizaciones. Revisa tu conexión a internet.');
    }
  };

  // Función para abrir en pantalla completa el PDF de la firma guardada
  window.grcAbrirFirmaPDF = function () {
    const pdfBase64 = localStorage.getItem('grc_firma_pdf_data');
    if (!pdfBase64) {
      alert('No hay ningún archivo PDF de firma guardado.');
      return;
    }
    const nuevaVentana = window.open();
    if (nuevaVentana) {
      nuevaVentana.document.write(
        `<iframe src="${pdfBase64}" frameborder="0" style="border:0; top:0; left:0; bottom:0; right:0; width:100%; height:100%;" allowfullscreen></iframe>`
      );
    } else {
      window.open(pdfBase64, '_blank');
    }
  };

  function inicializarModulo() {
    const esPantallaJornada = document.body.innerText.includes('Finanzas de Jornada') ||
                              document.body.innerText.includes('REPORTE FINANCIERO DE JORNADA');

    // 1. Si estamos en index.html (inicio), solo agregamos el botón de actualizar
    if (!esPantallaJornada) {
      const divBtn = document.createElement('div');
      divBtn.style.cssText = 'text-align:center; margin:16px auto;';
      divBtn.innerHTML = `
        <button type="button" onclick="grcActualizarApp()"
          style="background:#0284c7; color:#fff; border:none; padding:10px 18px; border-radius:8px; font-weight:bold; font-size:13px; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.15);">
          ↻ Actualizar Aplicación
        </button>`;
      document.body.appendChild(divBtn);
      return;
    }

    // 2. Si estamos en html_de_jornada_deportiva.html, creamos el panel de Planillera + Firma en PDF + Actualizar
    const panel = document.createElement('div');
    panel.id = 'grcModuloPlanillera';
    panel.style.cssText = 'max-width:900px; margin:20px auto; padding:16px; background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; font-family:sans-serif; box-shadow:0 2px 8px rgba(0,0,0,0.06);';
    panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;">
        <strong style="font-size:16px; color:#0f172a;">📄 Planillera y Firma en PDF</strong>
        <button type="button" onclick="grcActualizarApp()"
          style="background:#0284c7; color:#fff; border:none; padding:7px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
          ↻ Actualizar Aplicación
        </button>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:14px;">
        <div>
          <label style="display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;">Nombre de la Planillera (Editable por fin de semana)</label>
          <input type="text" id="grcInputPlanillera" placeholder="Escribe el nombre de la planillera..."
            style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;">
        </div>
        <div>
          <label style="display:block; font-size:12px; font-weight:bold; color:#334155; margin-bottom:4px;">C.I. / Documento Planillera</label>
          <input type="text" id="grcInputCedulaPlanillera" placeholder="Número de documento..."
            style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #94a3b8; border-radius:6px; font-size:14px;">
        </div>
      </div>

      <div style="background:#f8fafc; border:1px dashed #64748b; border-radius:8px; padding:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <label style="font-size:12px; font-weight:bold; color:#334155;">Subir Firma de la Planillera (Archivo PDF)</label>
          <button type="button" id="grcBtnBorrarPDF"
            style="background:none; border:none; color:#dc2626; font-size:12px; font-weight:bold; cursor:pointer; text-decoration:underline; display:none;">
            Quitar PDF guardado
          </button>
        </div>

        <input type="file" id="grcInputFirmaPDF" accept="application/pdf,.pdf"
          style="width:100%; font-size:13px; color:#334155; margin-bottom:8px;">

        <div id="grcEstadoPDF" style="display:none; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; background:#e0f2fe; border:1px solid #7dd3fc; padding:8px 12px; border-radius:6px;">
          <span id="grcNombreArchivoPDF" style="font-size:12px; font-weight:bold; color:#0369a1;"></span>
          <button type="button" onclick="grcAbrirFirmaPDF()"
            style="background:#0369a1; color:#fff; border:none; padding:5px 10px; border-radius:5px; font-size:11px; font-weight:bold; cursor:pointer;">
            👁️ Ver Firma PDF
          </button>
        </div>
      </div>
    `;

    // Insertar justo antes del Reporte Oficial sin alterar lo existente
    const nodos = Array.from(document.querySelectorAll('h1, h2, h3, div'));
    const nodoReporte = nodos.find(el => el.textContent && el.textContent.includes('REPORTE FINANCIERO DE JORNADA'));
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

    // Guardar archivo PDF en localStorage al seleccionarlo
    inputPDF.addEventListener('change', function (e) {
      const archivo = e.target.files[0];
      if (!archivo) return;

      if (archivo.type !== 'application/pdf' && !archivo.name.toLowerCase().endsWith('.pdf')) {
        alert('Por favor selecciona únicamente un archivo en formato PDF.');
        inputPDF.value = '';
        return;
      }

      if (archivo.size > 3 * 1024 * 1024) {
        alert('El archivo PDF es muy pesado (máximo 3 MB). Sube un PDF más liviano para que quede guardado correctamente.');
        inputPDF.value = '';
        return;
      }

      const lector = new FileReader();
      lector.onload = function (evento) {
        try {
          localStorage.setItem('grc_firma_pdf_data', evento.target.result);
          localStorage.setItem('grc_firma_pdf_nombre', archivo.name);
          sincronizarReporte();
          alert('Firma en PDF guardada correctamente.');
        } catch (err) {
          alert('No se pudo guardar el PDF por límite de memoria del navegador. Intenta con un PDF más liviano.');
        }
      };
      lector.readAsDataURL(archivo);
    });

    btnBorrarPDF.onclick = function () {
      localStorage.removeItem('grc_firma_pdf_data');
      localStorage.removeItem('grc_firma_pdf_nombre');
      inputPDF.value = '';
      sincronizarReporte();
    };

    function guardarDatosTexto() {
      localStorage.setItem('grc_nombre_planillera', inputNombre.value);
      localStorage.setItem('grc_cedula_planillera', inputCedula.value);
      sincronizarReporte();
    }

    inputNombre.addEventListener('input', guardarDatosTexto);
    inputCedula.addEventListener('input', guardarDatosTexto);

    function sincronizarReporte() {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const pdfData = localStorage.getItem('grc_firma_pdf_data');
      const pdfNombre = localStorage.getItem('grc_firma_pdf_nombre') || 'Firma_Planillera.pdf';

      inputNombre.value = nombre;
      inputCedula.value = cedula;

      if (pdfData) {
        estadoPDF.style.display = 'flex';
        btnBorrarPDF.style.display = 'inline-block';
        nombreArchivoPDF.textContent = `✅ Guardado: ${pdfNombre}`;
      } else {
        estadoPDF.style.display = 'none';
        btnBorrarPDF.style.display = 'none';
      }

            // Vincular en el Reporte Financiero de Jornada
      const elementos = Array.from(document.querySelectorAll('p, div, span, td, th, h4'));
      const nodoFirma = elementos.find(el => el.textContent && el.textContent.includes('Firma Encargado de Campo'));

      if (nodoFirma) {
        let bloque = document.getElementById('grcFirmaInyectada');
        if (!bloque) {
          bloque = document.createElement('div');
          bloque.id = 'grcFirmaInyectada';
          bloque.style.cssText = 'text-align:center; margin-bottom:6px;';
          nodoFirma.parentNode.insertBefore(bloque, nodoFirma);
        }

        let htmlInyectado = '';
        if (pdfData) {
          htmlInyectado += '<div style="margin-bottom:4px;"><button type="button" onclick="grcAbrirFirmaPDF()" style="background:#0f172a; color:#fff; border:none; padding:4px 10px; border-radius:4px; font-size:11px; cursor:pointer;">📄 Ver Firma PDF Adjunta (' + pdfNombre + ')</button></div>';
        }
        if (nombre) {
          htmlInyectado += '<div style="font-weight:bold; font-size:13px; color:#0f172a;">Planillera: ' + nombre + (cedula ? ' — C.I. ' + cedula : '') + '</div>';
        }
        bloque.innerHTML = htmlInyectado;
      }
    }

    // Agrega botón verde de WhatsApp en cada fila de la tabla de ingresos
    function inyectarBotonesWhatsApp() {
      document.querySelectorAll('table tbody tr').forEach(tr => {
        if (tr.dataset.waListo) return;
        const celdas = tr.querySelectorAll('td');
        if (celdas.length >= 3) {
          tr.dataset.waListo = '1';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = 'WhatsApp';
          btn.style.cssText = 'background:#16a34a; color:#fff; border:none; padding:4px 8px; border-radius:5px; font-size:11px; font-weight:bold; margin-left:4px; cursor:pointer;';
          btn.onclick = function () {
            const equipo = celdas[0].innerText.trim();
            const detalle = celdas[1].innerText.trim();
            const monto = celdas[2].innerText.trim();
            const planillera = localStorage.getItem('grc_nombre_planillera') || 'Administración';
            const tienePdf = localStorage.getItem('grc_firma_pdf_data') ? 'Sí (adjunta en reporte)' : 'Pendiente';
            const texto = '*RECIBO DE PAGO - GRC_KORU*%0A⚽ *Equipo:* ' + equipo + '%0A📋 *Concepto:* ' + detalle + '%0A💵 *Valor:* ' + monto + '%0A✍️ *Planillera:* ' + planillera + '%0A📄 *Firma PDF:* ' + tienePdf;
            window.open('https://wa.me' + texto, '_blank');
          };
          celdas[celdas.length - 1].appendChild(btn);
        }
      });
    }

    sincronizarReporte();
    inyectarBotonesWhatsApp();

    const obs = new MutationObserver(inyectarBotonesWhatsApp);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarModulo);
  } else {
    inicializarModulo();
  }
})();
