const servicio = require('../services/problemas.service.js');

exports.listar = async (req, res, next) => {
  try {
    res.json(await servicio.listar(req.query));
  } catch (err) {
    next(err);
  }
};

exports.obtener = async (req, res, next) => {
  try {
    res.json(await servicio.obtener(req.params.id));
  } catch (err) {
    next(err);
  }
};

exports.crear = async (req, res, next) => {
  try {
    res.status(201).json(await servicio.crear(req.body ?? {}));
  } catch (err) {
    next(err);
  }
};

exports.modificar = async (req, res, next) => {
  try {
    res.json(await servicio.actualizar(req.params.id, req.body ?? {}));
  } catch (err) {
    next(err);
  }
};

exports.cancelar = async (req, res, next) => {
  try {
    res.json(await servicio.cancelar(req.params.id));
  } catch (err) {
    next(err);
  }
};