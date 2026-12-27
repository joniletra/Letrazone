
const favoritos = require("../repositories/favoriteRepository");

// Apenas compradores podem usar favoritos
function verificarComprador(req, res) {
    if (req.user.role !== "buyer") {
        res.status(403).json({ erro: "Apenas compradores" });
        return false;
    }

    return true;
}

// Consultar favoritos
function listar(req, res) {
    if (!verificarComprador(req, res)) return;

    res.json(favoritos.listar(req.user.id));
}

// Adicionar favorito
function adicionar(req, res) {
    if (!verificarComprador(req, res)) return;

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ erro: "ID invalido" });
    }

    const existe = favoritos.adicionar(req.user.id, id);

    if (!existe) {
        return res.status(404).json({ erro: "Produto nao encontrado" });
    }

    res.json({ mensagem: "Adicionado aos favoritos" });
}

// Remover favorito
function remover(req, res) {
    if (!verificarComprador(req, res)) return;

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ erro: "ID invalido" });
    }

    favoritos.remover(req.user.id, id);

    res.json({ mensagem: "Removido dos favoritos" });
}

module.exports = { listar, adicionar, remover };
