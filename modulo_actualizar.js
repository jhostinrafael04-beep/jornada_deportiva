(function () {
  const REPO = 'jhostinrafael04-beep/jornada_deportiva';

  function ponerBotonActualizar() {
    if (document.getElementById('grcBtnUpdateTop')) return;

    const btn = document.createElement('span');
    btn.id = 'grcBtnUpdateTop';
    btn.textContent = '↻ Actualizar';
    btn.style.cssText =
      'background:#0284c7; color:#fff; padding:6px 12px; border-radius:8px; font-family:sans-serif; font-size:12px; font-weight:bold; cursor:pointer; margin-right:8px; display:inline-block;';

    btn.onclick = async function (e) {
      e.preventDefault();
      e.stopPropagation();
      btn.textContent = '⏳ Buscando...';
      try {
        const res = await fetch('https://api.github.com/repos/${REPO_GITHUB}/releases/latest');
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
        alert('No se pudo verificar actualizaciones o aún no hay una versión publicada en Releases.');
      }
    };

    // Buscar el botón "Cerrar sesión" para poner "↻ Actualizar" justo a su lado
    const elementos = Array.from(document.querySelectorAll('button, a, span, div'));
    const btnCerrar = elementos.find(el => el.textContent && el.textContent.trim() === 'Cerrar sesión' && el.children.length === 0);

    if (btnCerrar && btnCerrar.parentNode) {
      btnCerrar.parentNode.insertBefore(btn, btnCerrar);
    } else {
      const box = document.createElement('div');
      box.style.cssText = 'text-align:center; padding:12px;';
      box.appendChild(btn);
      document.body.appendChild(box);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ponerBotonActualizar);
  } else {
    ponerBotonActualizar();
  }
})();
