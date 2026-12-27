
const express = require("express");
const router = express.Router();

const controller = require("../controllers/orderController");
const autenticar = require("../middleware/auth");

// Todas as rotas exigem login
router.use(autenticar);

// Criar encomenda
router.post("/", controller.criar);

// Consultar histórico
router.get("/", controller.listar);

// Alterar estado de encomenda
router.patch("/:id/status", controller.atualizarEstado);

module.exports = router;
