const express = require('express')
const router = express.Router()
const Juego = require('../models/juego')

router.get('/', async (req, res) => {
  const arrayJuegos = await Juego.find().sort({ titulo: 1 })
  res.render('juegos', { titulo: 'Juegos', arrayJuegos })
})

router.get('/baratos', async (req, res) => {
  const arrayJuegos = await Juego.find({ precio: { $lt: 30 } }).sort({ precio: 1 })
  res.render('juegos', { titulo: 'Juegos de menos de 30 €', arrayJuegos })
})

router.get('/crear', (req, res) => {
  res.render('crear', { titulo: 'Nuevo juego', error: null, datos: {} })
})

router.post('/', async (req, res) => {
  try {
    await Juego.create(req.body)
    res.redirect('/juegos')
  } catch (err) {
    res.render('crear', {
      titulo: 'Nuevo juego',
      error: 'Revisa los datos: título, plataforma y precio (0 o más) son obligatorios',
      datos: req.body
    })
  }
})

module.exports = router