const repo = require('../repositories/problemas.repository');
const { ErrorApi } = require('../utils/errores');

const ESTADOS = ['abierto', 'cerrado', 'cancelado'];

const entero = (valor, mensaje) => {
  const n = Number(valor);
  if (!/^\d+$/.test(String(valor)) || n < 1 || n > 2147483647) {
    throw new ErrorApi(400, mensaje);
  }
  return n;
};

const texto = (v) => typeof v === 'string' && v.trim() !== '';
const vacio = (v) => v === undefined || v === null || v === '';

const validarDatos = (d, conCliente) => {
  const faltan =
    !texto(d.titulo) ||
    !texto(d.descripcion) ||
    vacio(d.id_categoria) ||
    (conCliente && vacio(d.id_cliente));
  if (faltan) {
    const campos = conCliente
      ? 'id_cliente, titulo, descripcion e id_categoria'
      : 'titulo, descripcion e id_categoria';
    throw new ErrorApi(400, `Faltan datos: ${campos} son obligatorios (RN-03)`);
  }
};

exports.listar = async (query) => {
  const estado = query.estado ?? 'abierto';
  if (!ESTADOS.includes(estado)) {
    throw new ErrorApi(400, 'estado debe ser abierto, cerrado o cancelado');
  }
  const categoria =
    query.categoria === undefined
      ? null
      : entero(query.categoria, 'categoria debe ser un número');
  const page =
    query.page === undefined
      ? 1
      : entero(query.page, 'page debe ser un número entero mayor que 0');
  const limit = Math.min(
    query.limit === undefined
      ? 10
      : entero(query.limit, 'limit debe ser un número entero mayor que 0'),
    50
  );
  const { datos, total } = await repo.listar({
    categoria,
    estado,
    limit,
    offset: (page - 1) * limit
  });
  return { datos, pagina: page, limite: limit, total };
};

exports.obtener = async (idParam) => {
  const id = entero(idParam, 'El id debe ser un número');
  const problema = await repo.buscarPorId(id);
  if (!problema) throw new ErrorApi(404, 'Problema no encontrado');
  return problema;
};

exports.crear = async (datos) => {
  validarDatos(datos, true);
  const idCliente = entero(datos.id_cliente, 'id_cliente debe ser un número');
  const idCategoria = entero(datos.id_categoria, 'id_categoria debe ser un número');
  const prioritario = datos.prioritario === undefined ? false : datos.prioritario;
  if (typeof prioritario !== 'boolean') {
    throw new ErrorApi(400, 'prioritario debe ser true o false');
  }
  if (!(await repo.existeCliente(idCliente))) {
    throw new ErrorApi(400, 'El cliente no existe');
  }
  if (!(await repo.existeCategoria(idCategoria))) {
    throw new ErrorApi(400, 'La categoría no existe');
  }
  return repo.insertar({
    idCliente,
    idCategoria,
    titulo: datos.titulo.trim(),
    descripcion: datos.descripcion.trim(),
    prioritario
  });
};

exports.actualizar = async (idParam, datos) => {
  const id = entero(idParam, 'El id debe ser un número');
  validarDatos(datos, false);
  const idCategoria = entero(datos.id_categoria, 'id_categoria debe ser un número');
  const problema = await repo.buscarPorId(id);
  if (!problema) throw new ErrorApi(404, 'Problema no encontrado');
  if (problema.estado !== 'abierto') {
    throw new ErrorApi(409, 'Solo se puede editar un problema abierto (RN-04)');
  }
  if (!(await repo.existeCategoria(idCategoria))) {
    throw new ErrorApi(400, 'La categoría no existe');
  }
  return repo.actualizar(id, {
    idCategoria,
    titulo: datos.titulo.trim(),
    descripcion: datos.descripcion.trim()
  });
};

exports.cancelar = async (idParam) => {
  const id = entero(idParam, 'El id debe ser un número');
  const problema = await repo.buscarPorId(id);
  if (!problema) throw new ErrorApi(404, 'Problema no encontrado');
  if (await repo.tieneContratacion(id)) {
    throw new ErrorApi(409, 'No se puede cancelar un problema que ya tiene contratación');
  }
  if (problema.estado !== 'abierto') {
    throw new ErrorApi(409, 'Solo se puede cancelar un problema abierto (RN-04)');
  }
  return repo.cancelar(id);
};