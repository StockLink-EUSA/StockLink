// Al cambiar un desplegable del listado se aplica el filtro sin pulsar el botón.
document.querySelectorAll('.barra-herramientas select').forEach((select) => {
  select.addEventListener('change', () => select.form.requestSubmit());
});
