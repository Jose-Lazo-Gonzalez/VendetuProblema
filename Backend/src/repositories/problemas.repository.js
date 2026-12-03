const pool = require('../db');

const COLUMNAS =
  'id, id_cliente, id_categoria, titulo, descripcion, estado, prioritario, fecha_publicacion';

exports.listar = async ({ categoria, estado, limit, offset }) => {
  const condiciones = ['estado = $1'];
  const valores = [estado];
  if (categoria) {
    valores.push(categoria);
    condiciones.push(`id_categoria = $${valores.length}`);
  }
  const where = condiciones.join(' AND ');
  const total = await pool.query(
    `SELECT COUNT(*)::int AS total FROM problema WHERE ${where}`,
    valores
  );
  valores.push(limit, offset);
  const filas = await pool.query(
    `SELECT ${COLUMNAS} FROM problema WHERE ${where}
     ORDER BY prioritario DESC, fecha_publicacion DESC
     LIMIT $${valores.length - 1} OFFSET $${valores.length}`,
    valores
  );
  return { datos: filas.rows, total: total.rows[0].total };
};

exports.buscarPorId = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNAS} FROM problema WHERE id = $1`,
    [id]
  );
  return rows[0];
};

exports.insertar = async (p) => {
  const { rows } = await pool.query(
    `INSERT INTO problema (id_cliente, id_categoria, titulo, descripcion, prioritario, estado)
     VALUES ($1, $2, $3, $4, $5, 'abierto') RETURNING ${COLUMNAS}`,
    [p.idCliente, p.idCategoria, p.titulo, p.descripcion, p.prioritario]
  );
  return rows[0];
};

exports.actualizar = async (id, p) => {
  const { rows } = await pool.query(
    `UPDATE problema SET titulo = $1, descripcion = $2, id_categoria = $3
     WHERE id = $4 RETURNING ${COLUMNAS}`,
    [p.titulo, p.descripcion, p.idCategoria, id]
  );
  return rows[0];
};

exports.cancelar = async (id) => {
  const { rows } = await pool.query(
    `UPDATE problema SET estado = 'cancelado' WHERE id = $1 RETURNING ${COLUMNAS}`,
    [id]
  );
  return rows[0];
};

exports.existeCategoria = async (id) => {
  const { rowCount } = await pool.query('SELECT 1 FROM categoria WHERE id = $1', [id]);
  return rowCount > 0;
};

exports.existeCliente = async (id) => {
  const { rowCount } = await pool.query('SELECT 1 FROM cliente WHERE id_usuario = $1', [id]);
  return rowCount > 0;
};

exports.tieneContratacion = async (idProblema) => {
  const { rowCount } = await pool.query(
    'SELECT 1 FROM contratacion WHERE id_problema = $1',
    [idProblema]
  );
  return rowCount > 0;
};