
const express = require("express");
const router = express.Router();

const controller = require("../controllers/authController");
const autenticar = require("../middleware/auth");
const users = require("../repositories/userRepository");

// Rotas públicas
router.post("/register", controller.registar);
router.post("/login", controller.login);

// Consultar perfil com login
router.get("/me", autenticar, (req, res) => {
    res.json(users.procurarId(req.user.id));
});

// Editar o próprio perfil com login
router.put("/me", autenticar, controller.atualizarPerfil);

module.exports = router;
