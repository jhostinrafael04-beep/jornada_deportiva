(function () {
  const REPO_GITHUB = 'jhostinrafael04-beep/jornada_deportiva';

  window.grcActualizarApp = async function (e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      const apiBase = ['https://api.github.com/repos/${REPO_GITHUB}/releases/latest'].join('');
      const res = await fetch(apiBase + REPO_GITHUB + '/releases/latest');
      if (!res.ok) throw new Error();
      const data = await res.json();
      const apk = (data.assets || []).find(a => a.name.endsWith('.apk'));
      const url = apk ? apk.browser_download_url : data.html_url;

      if (confirm('Nueva versión disponible: ' + (data.name || data.tag_name) + '\n\n¿Descargar e instalar actualización ahora?')) {
        window.open(url, '_system');
      }
    } catch (err) {
      alert('No se pudo verificar actualizaciones. Revisa tu conexión a internet.');
    }
  };

  function crearBotonActualizar() {
    if (document.getElementById('grcContenedorActualizar')) return;

    const contenedor = document.createElement('div');
    contenedor.id = 'grcContenedorActualizar';
    contenedor.style.cssText = 'text-align:center; margin:16px auto; padding:4px;';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '↻ Actualizar Aplicación';
    btn.style.cssText =
      'background:#0284c7; color:#fff; border:none; padding:10px 18px; border-radius:8px; font-size:13px; font-weight:bold; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.15);';
    btn.addEventListener('click', window.grcActualizarApp);

    contenedor.appendChild(btn);
    document.body.appendChild(contenedor);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', crearBotonActualizar);
  } else {
    crearBotonActualizar();
  }
})();
