
const reviews = require("../repositories/reviewRepository");

// Verificar ID do produto
function idProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({ erro: "ID invalido" });
        return null;
    }

    return id;
}

// Consultar avaliações (público)
function listar(req, res) {
    const id = idProduto(req, res);
    if (!id) return;

    if (!reviews.produtoExiste(id)) {
        return res.status(404).json({ erro: "Produto nao encontrado" });
    }

    const lista = reviews.listar(id);

    const media = lista.length
        ? lista.reduce((soma, r) => soma + r.rating, 0) / lista.length
        : 0;

    res.json({
        media: Math.round(media * 10) / 10,
        quantidade: lista.length,
        avaliacoes: lista
    });
}

// Guardar avaliação de comprador
function guardar(req, res) {
    if (req.user.role !== "buyer") {
        return res.status(403).json({ erro: "Apenas compradores" });
    }

    const id = idProduto(req, res);
    if (!id) return;

    if (!reviews.produtoExiste(id)) {
        return res.status(404).json({ erro: "Produto nao encontrado" });
    }

    const { rating, comment = "" } = req.body || {};

    if (
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5 ||
        typeof comment !== "string" ||
        comment.length > 500
    ) {
        return res.status(400).json({ erro: "Avaliacao invalida" });
    }

    reviews.guardar(req.user.id, id, rating, comment.trim());

    res.json({ mensagem: "Avaliacao guardada!" });
}

// Eliminar a própria avaliação
function eliminar(req, res) {
    if (req.user.role !== "buyer") {
        return res.status(403).json({ erro: "Apenas compradores" });
    }

    const id = idProduto(req, res);
    if (!id) return;

    reviews.eliminar(req.user.id, id);

    res.json({ mensagem: "Avaliacao eliminada!" });
}

module.exports = { listar, guardar, eliminar };
