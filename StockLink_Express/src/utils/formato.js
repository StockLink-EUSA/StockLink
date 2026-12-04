// Funciones para mostrar datos en las vistas.
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

module.exports = {
  euros: (n) => euros.format(n || 0),
  // "2026-11-17" -> "17/11/2026"
  fecha: (iso) => iso.split('-').reverse().join('/'),
  // Texto en minúsculas y sin tildes, para buscar
  normalizar: (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(),
};
