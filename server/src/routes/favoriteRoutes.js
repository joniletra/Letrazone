
const express = require("express");
const router = express.Router();

const controller = require("../controllers/favoriteController");
const autenticar = require("../middleware/auth");

// Todas as rotas exigem login
router.use(autenticar);

router.get("/", controller.listar);
router.post("/:id", controller.adicionar);
router.delete("/:id", controller.remover);

module.exports = router;
