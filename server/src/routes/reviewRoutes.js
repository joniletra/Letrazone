
const express = require("express");
const router = express.Router();

const controller = require("../controllers/reviewController");
const autenticar = require("../middleware/auth");

// Todos podem consultar as avaliações
router.get("/:id", controller.listar);

// Apenas utilizadores autenticados podem avaliar
router.put("/:id", autenticar, controller.guardar);
router.delete("/:id", autenticar, controller.eliminar);

module.exports = router;
