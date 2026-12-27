
const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "../db/loja.db"));
db.pragma("foreign_keys = ON");

// Consultar todos os produtos
function listar() {
    return db.prepare(`
        SELECT products.*, categories.name AS category,
               users.username AS seller
        FROM products
        JOIN categories ON products.category_id = categories.id
        JOIN users ON products.seller_id = users.id
    `).all();
}

// Procurar produto pelo ID
function procurar(id) {
    return db.prepare(`
        SELECT products.*, categories.name AS category,
               users.username AS seller
        FROM products
        JOIN categories ON products.category_id = categories.id
        JOIN users ON products.seller_id = users.id
        WHERE products.id = ?
    `).get(id);
}

// Consultar categorias
function categorias() {
    return db.prepare("SELECT * FROM categories").all();
}

// Criar produto
function criar(p, vendedorId) {
    return db.prepare(`
        INSERT INTO products
        (name, description, price, stock, image, category_id, seller_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        p.name, p.description, p.price, p.stock,
        p.image, p.category_id, vendedorId
    );
}

// Atualizar produto do próprio vendedor
function atualizar(id, p, vendedorId) {
    return db.prepare(`
        UPDATE products
        SET name = ?, description = ?, price = ?, stock = ?,
            image = ?, category_id = ?
        WHERE id = ? AND seller_id = ?
    `).run(
        p.name, p.description, p.price, p.stock,
        p.image, p.category_id, id, vendedorId
    );
}

// Eliminar produto do próprio vendedor
function eliminar(id, vendedorId) {
    return db.prepare(`
        DELETE FROM products
        WHERE id = ? AND seller_id = ?
    `).run(id, vendedorId);
}

module.exports = {
    listar, procurar, categorias, criar, atualizar, eliminar
};
