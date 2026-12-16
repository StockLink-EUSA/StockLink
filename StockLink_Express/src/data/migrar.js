// Adapta un data/db.json creado antes de que existieran los roles.
const bcrypt = require('bcryptjs');

const siguienteId = (lista) => lista.reduce((max, r) => Math.max(max, r.id), 0) + 1;

// Antes las categorías eran comunes: se hace una copia para cada empresa que la use
function repartirCategorias(datos) {
  const comunes = datos.categorias;
  let id = 0;
  datos.categorias = [];
  for (const categoria of comunes) {
    const usos = [...datos.productos, ...datos.almacenes].filter((r) => r.categoriaId === categoria.id);
    // Una categoría sin usar se conserva en todas las empresas
    const empresas = usos.length ? new Set(usos.map((r) => r.empresaId)) : datos.empresas.map((e) => e.id);
    for (const empresaId of empresas) {
      id += 1;
      datos.categorias.push({ ...categoria, id, empresaId });
      for (const r of usos.filter((x) => x.empresaId === empresaId)) r.nuevaCategoriaId = id;
    }
  }
  for (const r of [...datos.productos, ...datos.almacenes]) {
    if (r.nuevaCategoriaId) r.categoriaId = r.nuevaCategoriaId;
    delete r.nuevaCategoriaId;
  }
}

// Devuelve true si ha cambiado algo
module.exports = function migrar(datos) {
  if (datos.configuracion) return false;
  datos.configuracion = { registroAbierto: true };

  // Hasta ahora cada cuenta controlaba sus empresas: eso es un gerente
  for (const u of datos.usuarios) Object.assign(u, { rol: 'gerente', estado: 'activo' });
  const libre = (email) => !datos.usuarios.some((u) => u.email === email);
  datos.usuarios.push({
    id: siguienteId(datos.usuarios),
    nombre: 'Administrador',
    email: libre('admin@stocklink.es') ? 'admin@stocklink.es' : 'plataforma@stocklink.es',
    hash: bcrypt.hashSync('stocklink123', 10),
    rol: 'administrador',
    estado: 'activo',
  });

  repartirCategorias(datos);
  return true;
};
