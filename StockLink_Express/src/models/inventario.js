// Lógica de stock. El stock NO se guarda: se calcula siempre a partir de las
// existencias iniciales y los movimientos, así nunca se descuadra.
const m = require('./index');

const clave = (productoId, almacenId) => `${productoId}:${almacenId}`;

// Devuelve un Map "producto:almacén" -> unidades
function calcularExistencias(movimientos = m.movimientos.todos()) {
  const existencias = new Map();
  const sumar = (productoId, almacenId, unidades) => {
    const k = clave(productoId, almacenId);
    existencias.set(k, (existencias.get(k) || 0) + unidades);
  };

  for (const e of m.existenciasIniciales.todos()) sumar(e.productoId, e.almacenId, e.cantidad);

  for (const mov of movimientos) {
    if (mov.tipo === 'entrada') sumar(mov.productoId, mov.almacenId, mov.cantidad);
    if (mov.tipo === 'salida') sumar(mov.productoId, mov.almacenId, -mov.cantidad);
    if (mov.tipo === 'traspaso') {
      sumar(mov.productoId, mov.almacenId, -mov.cantidad);
      sumar(mov.productoId, mov.destinoId, mov.cantidad);
    }
  }
  return existencias;
}

function totalPor(posicion, id, existencias) {
  let total = 0;
  for (const [k, unidades] of existencias) {
    if (Number(k.split(':')[posicion]) === id) total += unidades;
  }
  return total;
}

const stockProducto = (id, ex = calcularExistencias()) => totalPor(0, id, ex);
const ocupacionAlmacen = (id, ex = calcularExistencias()) => totalPor(1, id, ex);

// Crítico: sin stock o por debajo de la mitad del mínimo. Bajo: en el mínimo o por debajo.
function estadoStock(stock, minimo) {
  if (stock <= 0 || stock < minimo / 2) return 'critico';
  if (stock <= minimo) return 'bajo';
  return 'correcto';
}

function estadoAlmacen(ocupadas, capacidad) {
  const porcentaje = capacidad > 0 ? Math.round((ocupadas / capacidad) * 100) : 0;
  let estado = 'disponible';
  if (ocupadas >= capacidad) estado = 'completo';
  else if (porcentaje >= 85) estado = 'casi';
  return { porcentaje, estado };
}

// Comprueba que una lista de movimientos no deja stock negativo ni supera la
// capacidad de ningún almacén afectado. Devuelve un mensaje de error o null.
function comprobarMovimientos(propuestos, afectados) {
  const antes = calcularExistencias();
  const despues = calcularExistencias(propuestos);

  for (const [k, unidades] of despues) {
    if (unidades < 0) {
      const [productoId, almacenId] = k.split(':').map(Number);
      return `No hay stock suficiente de ${m.productos.buscar(productoId).nombre} en ${m.almacenes.buscar(almacenId).nombre}.`;
    }
  }
  for (const id of new Set(afectados.filter(Boolean))) {
    const almacen = m.almacenes.buscar(id);
    const nueva = ocupacionAlmacen(id, despues);
    if (nueva > almacen.capacidad && nueva > ocupacionAlmacen(id, antes)) {
      return `Se superaría la capacidad de ${almacen.nombre} (${almacen.capacidad} uds.).`;
    }
  }
  return null;
}

module.exports = {
  calcularExistencias,
  stockProducto,
  ocupacionAlmacen,
  estadoStock,
  estadoAlmacen,
  comprobarMovimientos,
};
