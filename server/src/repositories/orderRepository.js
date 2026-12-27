
const Database = require("better-sqlite3");
const path = require("path");

// Ligação à base de dados
const db = new Database(path.join(__dirname, "../db/loja.db"));
db.pragma("foreign_keys = ON");

// Criar encomenda com transação
const criar = db.transaction((buyerId, address, itens) => {
    let totalCentimos = 0;
    const produtos = [];

    for (const item of itens) {
        const p = db.prepare(`
            SELECT id, price, stock
            FROM products
            WHERE id = ?
        `).get(item.id);

        if (!p) {
            throw new Error("Produto não encontrado");
        }

        if (p.stock < item.quantidade) {
            throw new Error("Stock insuficiente");
        }

        totalCentimos += Math.round(p.price * 100) * item.quantidade;

        produtos.push({
            ...p,
            quantidade: item.quantidade
        });
    }

    const total = totalCentimos / 100;

    // Guardar encomenda
    const resultado = db.prepare(`
        INSERT INTO orders (buyer_id, address, total, status)
        VALUES (?, ?, ?, 'pending')
    `).run(buyerId, address, total);

    const orderId = Number(resultado.lastInsertRowid);

    for (const p of produtos) {
        // Guardar artigo comprado
        db.prepare(`
            INSERT INTO order_items
            (order_id, product_id, quantity, price)
            VALUES (?, ?, ?, ?)
        `).run(orderId, p.id, p.quantidade, p.price);

        // Descontar stock
        db.prepare(`
            UPDATE products
            SET stock = stock - ?
            WHERE id = ?
        `).run(p.quantidade, p.id);
    }

    return { id: orderId, total };
});

// Histórico do comprador
function compras(userId) {
    const encomendas = db.prepare(`
        SELECT *
        FROM orders
        WHERE buyer_id = ?
        ORDER BY id DESC
    `).all(userId);

    return encomendas.map(e => ({
        ...e,
        itens: db.prepare(`
            SELECT p.name, oi.quantity, oi.price
            FROM order_items oi
            JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id = ?
        `).all(e.id)
    }));
}

// Histórico do vendedor
function vendas(userId) {
    const encomendas = db.prepare(`
        SELECT DISTINCT
            o.*,
            u.username AS buyer_name
        FROM orders o
        JOIN users u ON u.id = o.buyer_id
        JOIN order_items oi ON oi.order_id = o.id
        JOIN products p ON p.id = oi.product_id
        WHERE p.seller_id = ?
        ORDER BY o.id DESC
    `).all(userId);

    return encomendas.map(e => {
        const itens = db.prepare(`
            SELECT p.name, oi.quantity, oi.price
            FROM order_items oi
            JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id = ? AND p.seller_id = ?
        `).all(e.id, userId);

        return {
            ...e,
            itens,
            total: Math.round(itens.reduce(
                (soma, p) => soma + p.price * p.quantity,
                0
            ) * 100) / 100,

            // Só pode alterar se todos os artigos forem seus
            podeAlterar: podeAlterar(e.id, userId)
        };
    });
}

// Verificar se todos os artigos são deste vendedor
function podeAlterar(orderId, sellerId) {
    const dados = db.prepare(`
        SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN p.seller_id = ? THEN 1 ELSE 0 END) AS proprios
        FROM order_items oi
        JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ?
    `).get(sellerId, orderId);

    return dados.total > 0 && dados.total === dados.proprios;
}

// Atualizar estado de uma encomenda
function atualizarEstado(orderId, sellerId, novoEstado) {
    const encomenda = db.prepare(`
        SELECT id, status
        FROM orders
        WHERE id = ?
    `).get(orderId);

    if (!encomenda) {
        return { erro: "Encomenda não encontrada", codigo: 404 };
    }

    if (!podeAlterar(orderId, sellerId)) {
        return {
            erro: "Não tens permissão para alterar esta encomenda",
            codigo: 403
        };
    }

    // Impedir regressar a estados anteriores
    const estados = ["pending", "processing", "shipped", "delivered"];
    const atual = estados.indexOf(encomenda.status);
    const seguinte = estados.indexOf(novoEstado);

    if (atual === -1 || seguinte !== atual + 1) {
        return {
            erro: "Estado inválido. Escolhe o próximo estado.",
            codigo: 400
        };
    }

    db.prepare(`
        UPDATE orders
        SET status = ?
        WHERE id = ?
    `).run(novoEstado, orderId);

    return { id: orderId, status: novoEstado };
}

module.exports = {
    criar,
    compras,
    vendas,
    atualizarEstado
};
