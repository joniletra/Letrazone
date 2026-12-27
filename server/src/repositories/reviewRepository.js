
const Database = require("better-sqlite3");
const path = require("path");

// Ligar ao SQLite
const db = new Database(path.join(__dirname, "../db/loja.db"));
db.pragma("foreign_keys = ON");

// Criar a tabela das avaliações
db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
        comment TEXT NOT NULL DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, product_id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
            ON DELETE CASCADE
    )
`);

// Listar avaliações de um produto
function listar(productId) {
    return db.prepare(`
        SELECT r.id, r.user_id, r.rating, r.comment,
               r.created_at, u.username
        FROM reviews r
        JOIN users u ON u.id = r.user_id
        WHERE r.product_id = ?
        ORDER BY r.id DESC
    `).all(productId);
}

// Verificar se existe um produto
function produtoExiste(productId) {
    return !!db.prepare(`
        SELECT id FROM products WHERE id = ?
    `).get(productId);
}

// Criar ou atualizar avaliação
function guardar(userId, productId, rating, comment) {
    db.prepare(`
        INSERT INTO reviews (user_id, product_id, rating, comment)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, product_id)
        DO UPDATE SET
            rating = excluded.rating,
            comment = excluded.comment
    `).run(userId, productId, rating, comment);
}

// Eliminar a própria avaliação
function eliminar(userId, productId) {
    return db.prepare(`
        DELETE FROM reviews
        WHERE user_id = ? AND product_id = ?
    `).run(userId, productId).changes;
}

module.exports = {
    listar,
    produtoExiste,
    guardar,
    eliminar
};
