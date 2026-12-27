
const orders = require("../repositories/orderRepository");

// Finalizar uma compra
function criar(req, res) {
    if (req.user.role !== "buyer") {
        return res.status(403).json({
            erro: "Apenas compradores podem fazer encomendas"
        });
    }

    const { address, itens } = req.body || {};

    if (
        typeof address !== "string" ||
        !address.trim() ||
        address.length > 300 ||
        !Array.isArray(itens) ||
        itens.length === 0 ||
        itens.length > 50
    ) {
        return res.status(400).json({ erro: "Dados inválidos" });
    }

    const ids = new Set();

    for (const item of itens) {
        if (
            !item ||
            !Number.isInteger(item.id) ||
            item.id <= 0 ||
            !Number.isInteger(item.quantidade) ||
            item.quantidade <= 0 ||
            item.quantidade > 100 ||
            ids.has(item.id)
        ) {
            return res.status(400).json({
                erro: "Produtos ou quantidades inválidos"
            });
        }

        ids.add(item.id);
    }

    try {
        const encomenda = orders.criar(
            req.user.id,
            address.trim(),
            itens
        );

        res.status(201).json({
            mensagem: "Encomenda realizada com sucesso!",
            ...encomenda
        });
    } catch (erro) {
        res.status(400).json({ erro: erro.message });
    }
}

// Consultar encomendas
function listar(req, res) {
    try {
        const encomendas = req.user.role === "seller"
            ? orders.vendas(req.user.id)
            : orders.compras(req.user.id);

        res.json(encomendas);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao consultar encomendas"
        });
    }
}

// Vendedor altera o estado da encomenda
function atualizarEstado(req, res) {
    if (req.user.role !== "seller") {
        return res.status(403).json({
            erro: "Apenas vendedores podem alterar estados"
        });
    }

    const id = Number(req.params.id);
    const { status } = req.body || {};

    const estados = ["processing", "shipped", "delivered"];

    if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        !estados.includes(status)
    ) {
        return res.status(400).json({
            erro: "ID ou estado inválido"
        });
    }

    try {
        const resultado = orders.atualizarEstado(
            id,
            req.user.id,
            status
        );

        if (resultado.erro) {
            return res.status(resultado.codigo).json({
                erro: resultado.erro
            });
        }

        res.json({
            mensagem: "Estado atualizado com sucesso!",
            ...resultado
        });
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao atualizar estado"
        });
    }
}

module.exports = {
    criar,
    listar,
    atualizarEstado
};
