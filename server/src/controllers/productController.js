
const produtos = require("../repositories/productRepository");

// Consultar produtos
function listar(req, res) {
    res.json(produtos.listar());
}

function procurar(req, res) {
    const produto = produtos.procurar(req.params.id);

    if (!produto) {
        return res.status(404).json({ erro: "Produto nao encontrado" });
    }

    res.json(produto);
}

// Consultar categorias
function categorias(req, res) {
    res.json(produtos.categorias());
}

// Validar dados recebidos
function validar(p) {
    return p &&
        typeof p.name === "string" && p.name.trim() !== "" &&
        typeof p.description === "string" && p.description.trim() !== "" &&
        typeof p.image === "string" &&
        p.image.trim() !== "" && p.image.length <= 500 &&
        typeof p.price === "number" && Number.isFinite(p.price) &&
        p.price > 0 &&
        Number.isInteger(p.stock) && p.stock >= 0 &&
        Number.isInteger(p.category_id) && p.category_id > 0;
}

// Criar produto
function criar(req, res) {
    if (!validar(req.body)) {
        return res.status(400).json({ erro: "Dados invalidos" });
    }

    const categoria = produtos.categorias().find(
        c => c.id === req.body.category_id
    );

    if (!categoria) {
        return res.status(400).json({ erro: "Categoria invalida" });
    }

    const resultado = produtos.criar(req.body, req.user.id);
    res.status(201).json(produtos.procurar(resultado.lastInsertRowid));
}

// Editar produto
function atualizar(req, res) {
    const produto = produtos.procurar(req.params.id);

    if (!produto) {
        return res.status(404).json({ erro: "Produto nao encontrado" });
    }

    // Impedir que um vendedor altere produtos de outro
    if (produto.seller_id !== req.user.id) {
        return res.status(403).json({ erro: "Sem permissao" });
    }

    if (!validar(req.body)) {
        return res.status(400).json({ erro: "Dados invalidos" });
    }

    const categoria = produtos.categorias().find(
        c => c.id === req.body.category_id
    );

    if (!categoria) {
        return res.status(400).json({ erro: "Categoria invalida" });
    }

    produtos.atualizar(req.params.id, req.body, req.user.id);
    res.json(produtos.procurar(req.params.id));
}

// Eliminar produto
function eliminar(req, res) {
    const produto = produtos.procurar(req.params.id);

    if (!produto) {
        return res.status(404).json({ erro: "Produto nao encontrado" });
    }

    if (produto.seller_id !== req.user.id) {
        return res.status(403).json({ erro: "Sem permissao" });
    }

    try {
        produtos.eliminar(req.params.id, req.user.id);
        res.json({ mensagem: "Produto eliminado!" });
    } catch {
        res.status(409).json({
            erro: "Nao e possivel eliminar um produto com encomendas"
        });
    }
}

module.exports = { listar, procurar, categorias, criar, atualizar, eliminar };
