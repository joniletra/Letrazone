
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const users = require("../repositories/userRepository");

// Criar conta
async function registar(req, res) {
    const { username, email, password, role = "buyer" } = req.body || {};

    if (
        typeof username !== "string" ||
        !username.trim() ||
        username.trim().length > 100 ||
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        email.trim().length > 254 ||
        typeof password !== "string" ||
        password.length < 8 ||
        !["buyer", "seller"].includes(role)
    ) {
        return res.status(400).json({ erro: "Dados de registo invalidos" });
    }

    const emailLimpo = email.trim().toLowerCase();

    if (users.procurarEmail(emailLimpo)) {
        return res.status(409).json({ erro: "Email ja utilizado" });
    }

    try {
        // Guardar a password com hash
        const hash = await bcrypt.hash(password, 10);

        const utilizador = users.criar(
            username.trim(),
            emailLimpo,
            hash,
            role
        );

        res.status(201).json(utilizador);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao criar conta" });
    }
}

// Iniciar sessão
async function login(req, res) {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ erro: "Dados invalidos" });
    }

    const utilizador = users.procurarEmail(email.trim().toLowerCase());

    if (!utilizador || !(await bcrypt.compare(password, utilizador.password_hash))) {
        return res.status(401).json({ erro: "Email ou password incorretos" });
    }

    const token = jwt.sign(
        { id: utilizador.id },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
    );

    res.json({
        token,
        user: users.procurarId(utilizador.id)
    });
}

// Editar perfil do utilizador autenticado
function atualizarPerfil(req, res) {
    const { username, email } = req.body || {};

    if (
        typeof username !== "string" ||
        !username.trim() ||
        username.trim().length > 100 ||
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        email.trim().length > 254
    ) {
        return res.status(400).json({ erro: "Nome ou email invalidos" });
    }

    const emailLimpo = email.trim().toLowerCase();
    const existente = users.procurarEmail(emailLimpo);

    // Impedir emails duplicados
    if (existente && existente.id !== req.user.id) {
        return res.status(409).json({ erro: "Email ja utilizado" });
    }

    try {
        const utilizador = users.atualizar(
            req.user.id,
            username.trim(),
            emailLimpo
        );

        res.json(utilizador);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao atualizar perfil" });
    }
}

module.exports = { registar, login, atualizarPerfil };
