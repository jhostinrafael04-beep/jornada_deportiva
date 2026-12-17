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

  function inicializarModulo() {
    const esPantallaJornada = document.body.innerText.includes('Finanzas de Jornada') ||
                              document.body.innerText.includes('REPORTE FINANCIERO DE JORNADA');

    // 1. Si estamos en index.html (pantalla de inicio), solo agregamos el botón de actualizar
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

    // 2. Si estamos en html_de_jornada_deportiva.html, creamos el panel de Planillera + Firma + Actualizar
    const panel = document.createElement('div');
    panel.id = 'grcModuloPlanillera';
    panel.style.cssText = 'max-width:900px; margin:20px auto; padding:16px; background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; font-family:sans-serif; box-shadow:0 2px 8px rgba(0,0,0,0.06);';
    panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px;">
        <strong style="font-size:16px; color:#0f172a;">✍️ Planillera y Firma Digital</strong>
        <button type="button" onclick="grcActualizarApp()"
          style="background:#0284c7; color:#fff; border:none; padding:7px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
          ↻ Actualizar Aplicación
        </button>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:12px;">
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

      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <label style="font-size:12px; font-weight:bold; color:#334155;">Firma Digital Táctil (Firme con el dedo)</label>
          <button type="button" id="grcBtnBorrarFirma"
            style="background:none; border:none; color:#dc2626; font-size:12px; font-weight:bold; cursor:pointer; text-decoration:underline;">
            Borrar firma
          </button>
        </div>
        <canvas id="grcCanvasFirma" style="width:100%; height:130px; background:#f8fafc; border:2px dashed #64748b; border-radius:8px; touch-action:none; display:block;"></canvas>
      </div>
    `;

    // Lo insertamos justo antes del Reporte Oficial sin tocar lo existente
    const nodos = Array.from(document.querySelectorAll('h1, h2, h3, div'));
    const nodoReporte = nodos.find(el => el.textContent && el.textContent.includes('REPORTE FINANCIERO DE JORNADA'));
    if (nodoReporte && nodoReporte.parentNode) {
      nodoReporte.parentNode.insertBefore(panel, nodoReporte);
    } else {
      document.body.appendChild(panel);
    }

    // Lógica táctil del Canvas
    const canvas = document.getElementById('grcCanvasFirma');
    const ctx = canvas.getContext('2d');
    const inputNombre = document.getElementById('grcInputPlanillera');
    const inputCedula = document.getElementById('grcInputCedulaPlanillera');
    let pintando = false;

    function ajustarCanvas() {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      ctx.scale(ratio, ratio);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#0f172a';
    }

    function coords(e) {
      const r = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: cx - r.left, y: cy - r.top };
    }

    function empezar(e) {
      pintando = true;
      const p = coords(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    }

    function mover(e) {
      if (!pintando) return;
      e.preventDefault();
      const p = coords(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    function soltar() {
      if (!pintando) return;
      pintando = false;
      localStorage.setItem('grc_firma_planillera', canvas.toDataURL('image/png'));
      sincronizarReporte();
    }

    canvas.addEventListener('mousedown', empezar);
    canvas.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', soltar);
    canvas.addEventListener('touchstart', empezar, { passive: false });
    canvas.addEventListener('touchmove', mover, { passive: false });
    canvas.addEventListener('touchend', soltar);

    document.getElementById('grcBtnBorrarFirma').onclick = function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      localStorage.removeItem('grc_firma_planillera');
      sincronizarReporte();
    };

    function guardarDatos() {
      localStorage.setItem('grc_nombre_planillera', inputNombre.value);
      localStorage.setItem('grc_cedula_planillera', inputCedula.value);
      sincronizarReporte();
    }

    inputNombre.addEventListener('input', guardarDatos);
    inputCedula.addEventListener('input', guardarDatos);

    function sincronizarReporte() {
      const nombre = localStorage.getItem('grc_nombre_planillera') || '';
      const cedula = localStorage.getItem('grc_cedula_planillera') || '';
      const firma = localStorage.getItem('grc_firma_planillera');

      inputNombre.value = nombre;
      inputCedula.value = cedula;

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
        bloque.innerHTML =
          (firma ? `<img src="${firma}" style="max-height:65px; display:block; margin:0 auto 4px;">` : '') +
          (nombre ? `<div style="font-weight:bold; font-size:13px; color:#0f172a;">Planillera: ${nombre}${cedula ? ' — C.I. ' + cedula : ''}</div>` : '');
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
            const texto = `*RECIBO DE PAGO - GRC_KORU*%0A⚽ *Equipo:* ${equipo}%0A📋 *Concepto:* ${detalle}%0A💵 *Valor:* ${monto}%0A✍️ *Planillera:* ${planillera}`;
            window.open(`https://wa.me{texto}`, '_blank');
          };
          celdas[celdas.length - 1].appendChild(btn);
        }
      });
    }

    ajustarCanvas();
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
