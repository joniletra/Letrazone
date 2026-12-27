
const jwt = require("jsonwebtoken");
const users = require("../repositories/userRepository");

// Proteger rotas com autenticação
function autenticar(req, res, next) {
    const authorization = req.headers.authorization || "";
    const partes = authorization.split(" ");

    if (partes[0] !== "Bearer" || !partes[1]) {
        return res.status(401).json({ erro: "Token em falta" });
    }

    try {
        // Verificar se o token é válido
        const dados = jwt.verify(partes[1], process.env.JWT_SECRET);
        const user = users.procurarId(dados.id);

        if (!user) {
            return res.status(401).json({ erro: "Utilizador nao encontrado" });
        }

        req.user = user;
        next();
    } catch {
        res.status(401).json({ erro: "Token invalido ou expirado" });
    }
}

module.exports = autenticar;
