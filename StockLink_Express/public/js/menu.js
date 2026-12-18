// En móvil el menú lateral se pliega y se abre con el botón hamburguesa.
(() => {
  const barra = document.querySelector('.aplicacion__barra-lateral');
  const boton = document.querySelector('[data-menu-boton]');
  if (!barra || !boton) return;

  // Mismo punto de corte que $ancho-tablet en scss/_variables.scss (48rem)
  const movil = window.matchMedia('(max-width: 47.98rem)');
  const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';

  const abrir = (abierto) => {
    barra.classList.toggle('aplicacion__barra-lateral--abierta', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  };

  barra.classList.add('aplicacion__barra-lateral--plegable');
  boton.addEventListener('click', () => abrir(!estaAbierto()));

  // Escape cierra el menú y, si el foco estaba dentro, lo devuelve al botón
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !estaAbierto()) return;
    const foco = barra.contains(document.activeElement);
    abrir(false);
    if (foco) boton.focus();
  });

  // Un clic fuera de la barra también lo cierra
  document.addEventListener('click', (evento) => {
    if (estaAbierto() && !barra.contains(evento.target)) abrir(false);
  });

  // Al pasar a pantalla ancha el menú vuelve a su estado inicial
  movil.addEventListener('change', (evento) => {
    if (!evento.matches) abrir(false);
  });
})();
