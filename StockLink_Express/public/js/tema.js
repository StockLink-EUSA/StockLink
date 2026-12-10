// Cambia entre tema oscuro y claro y recuerda la elección del usuario.
// Los colores del tema claro están en light.css, bajo :root[data-theme="light"].
(() => {
  const html = document.documentElement;

  try {
    const guardado = localStorage.getItem('tema');
    if (guardado) html.setAttribute('data-theme', guardado);
  } catch { /* almacenamiento bloqueado: se usa el tema oscuro */ }

  for (const boton of document.querySelectorAll('[data-theme-toggle]')) {
    boton.addEventListener('click', () => {
      const nuevo = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', nuevo);
      try { localStorage.setItem('tema', nuevo); } catch { /* sin persistencia */ }
    });
  }
})();
