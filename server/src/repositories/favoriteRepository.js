
const Database = require("better-sqlite3");
const path = require("path");

// Ligar à base de dados
const db = new Database(path.join(__dirname, "../db/loja.db"));
db.pragma("foreign_keys = ON");

// Criar tabela dos favoritos, se ainda não existir
db.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        PRIMARY KEY (user_id, product_id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
            ON DELETE CASCADE
    )
`);

// Listar IDs dos produtos favoritos de um comprador
function listar(userId) {
    return db.prepare(`
        SELECT product_id
        FROM favorites
        WHERE user_id = ?
    `).all(userId).map(f => f.product_id);
}

// Adicionar produto aos favoritos
function adicionar(userId, productId) {
    const produto = db.prepare(`
        SELECT id FROM products WHERE id = ?
    `).get(productId);

    if (!produto) return false;

    db.prepare(`
        INSERT OR IGNORE INTO favorites (user_id, product_id)
        VALUES (?, ?)
    `).run(userId, productId);

    return true;
}

// Remover produto dos favoritos
function remover(userId, productId) {
    db.prepare(`
        DELETE FROM favorites
        WHERE user_id = ? AND product_id = ?
    `).run(userId, productId);
}

module.exports = { listar, adicionar, remover };
