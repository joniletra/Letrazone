
const express = require("express");
const router = express.Router();

const controller = require("../controllers/productController");
const autenticar = require("../middleware/auth");

// Rotas públicas
router.get("/", controller.listar);
router.get("/categories", controller.categorias);
router.get("/:id", controller.procurar);

// Verificar se é vendedor
function vendedor(req, res, next) {
    if (req.user.role !== "seller") {
        return res.status(403).json({ erro: "Apenas vendedores" });
    }

    next();
}

// Rotas protegidas
router.post("/", autenticar, vendedor, controller.criar);
router.put("/:id", autenticar, vendedor, controller.atualizar);
router.delete("/:id", autenticar, vendedor, controller.eliminar);

module.exports = router;
