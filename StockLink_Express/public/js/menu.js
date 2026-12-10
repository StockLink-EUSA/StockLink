// En móvil el menú lateral se pliega y se abre con el botón "Menú".
(() => {
  const barra = document.querySelector('.aplicacion__barra-lateral');
  const boton = document.querySelector('[data-menu-boton]');
  if (!barra || !boton) return;

  const abrir = (abierto) => {
    barra.classList.toggle('aplicacion__barra-lateral--abierta', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    boton.textContent = abierto ? 'Cerrar' : 'Menú';
  };

  barra.classList.add('aplicacion__barra-lateral--plegable');
  boton.addEventListener('click', () => abrir(boton.getAttribute('aria-expanded') !== 'true'));

  // Escape cierra el menú y devuelve el foco al botón
  barra.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') {
      abrir(false);
      boton.focus();
    }
  });
})();
