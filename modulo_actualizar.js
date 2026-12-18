(function () {
  const URL_API = 'https://api.github.com/repos/jhostinrafael04-beep/jornada_deportiva/releases/latest';

  function ponerBotonActualizar() {
    if (document.getElementById('grcBtnUpdateTop')) return;

    const btn = document.createElement('span');
    btn.id = 'grcBtnUpdateTop';
    btn.textContent = '↻ Actualizar';
    btn.style.cssText =
      'background:#0284c7; color:#fff; padding:8px 16px; border-radius:10px; font-family:sans-serif; font-size:13px; font-weight:bold; cursor:pointer; display:inline-block;';

    btn.onclick = async function (e) {
      e.preventDefault();
      e.stopPropagation();
      btn.textContent = '⏳ Buscando...';
      try {
        const res = await fetch(URL_API);
        if (!res.ok) throw new Error();
        const data = await res.json();
        const apk = (data.assets || []).find(a => a.name.endsWith('.apk'));
        const url = apk ? apk.browser_download_url : data.html_url;
        btn.textContent = '↻ Actualizar';
        if (confirm('Nueva versión: ' + (data.name || data.tag_name) + '\n\n¿Descargar actualización ahora?')) {
          window.open(url, '_system');
        }
      } catch (err) {
        btn.textContent = '↻ Actualizar';
        alert('No se pudo verificar actualizaciones. Revisa tu conexión a internet.');
      }
    };

    const box = document.createElement('div');
    box.style.cssText = 'text-align:center; padding:14px;';
    box.appendChild(btn);
    document.body.appendChild(box);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ponerBotonActualizar);
  } else {
    ponerBotonActualizar();
  }
})();
