// Al hacer clic en una imagen con enlace [data-ampliar] se muestra grande en una ventana modal.
// El enlace apunta a la imagen grande: sin JavaScript (o con Ctrl/Cmd + clic) se abre en otra pestaña.
(() => {
  // Navegador sin <dialog>: queda el enlace normal
  if (typeof HTMLDialogElement === 'undefined') return;

  let dialogo;
  let imagen;
  let pie;

  // La ventana se crea la primera vez que hace falta y se reutiliza
  const crear = () => {
    dialogo = document.createElement('dialog');
    dialogo.className = 'ampliada';
    dialogo.setAttribute('aria-label', 'Imagen ampliada');
    dialogo.innerHTML = `
      <figure class="ampliada__figura">
        <img class="ampliada__imagen" alt="">
        <figcaption class="ampliada__pie"></figcaption>
      </figure>
      <button class="ampliada__cerrar" type="button" aria-label="Cerrar imagen">&times;</button>`;
    imagen = dialogo.querySelector('.ampliada__imagen');
    pie = dialogo.querySelector('.ampliada__pie');

    // Un clic en cualquier punto (fondo, imagen o botón) cierra; Escape lo hace el propio <dialog>
    dialogo.addEventListener('click', () => dialogo.close());
    // Al cerrar se vacía la imagen para que la siguiente no muestre un instante la anterior
    dialogo.addEventListener('close', () => imagen.removeAttribute('src'));
    document.body.append(dialogo);
  };

  const abrir = (enlace) => {
    if (!dialogo) crear();
    // El texto sale de la miniatura: alt para la imagen y title como pie de foto
    const miniatura = enlace.querySelector('img');
    imagen.src = enlace.href;
    imagen.alt = miniatura?.alt ?? '';
    pie.textContent = miniatura?.title || miniatura?.alt || '';
    pie.hidden = !pie.textContent;
    dialogo.showModal();
  };

  // Un solo escuchador para todas las imágenes, también las que se añadan después
  document.addEventListener('click', (evento) => {
    const enlace = evento.target.closest?.('a[data-ampliar]');
    if (!enlace || evento.defaultPrevented) return;
    // Clic con otro botón o con teclas modificadoras: comportamiento normal del enlace
    if (evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    abrir(enlace);
  });
})();
