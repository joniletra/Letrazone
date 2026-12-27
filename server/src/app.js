
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();
const PORT = process.env.PORT || 6013;

if (!process.env.JWT_SECRET) {
    throw new Error("Falta configurar JWT_SECRET no .env");
}

// Permitir o React
app.use(cors({ origin: "http://localhost:5184" }));
app.use(express.json());

// Testar o servidor
app.get("/api/status", (req, res) => {
    res.json({ mensagem: "Servidor a funcionar!" });
});

// Rotas da API
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/reviews", reviewRoutes);

// Tratar erros
app.use((erro, req, res, next) => {
    console.error(erro);
    res.status(500).json({ erro: "Erro interno do servidor" });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log("Servidor em http://localhost:" + PORT);
});
