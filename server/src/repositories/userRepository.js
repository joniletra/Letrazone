
const Database = require("better-sqlite3");
const path = require("path");

// Ligação à base de dados
const db = new Database(path.join(__dirname, "../db/loja.db"));
db.pragma("foreign_keys = ON");

// Procurar utilizador pelo email
function procurarEmail(email) {
    return db.prepare(
        "SELECT * FROM users WHERE email = ?"
    ).get(email);
}

// Criar comprador ou vendedor
function criar(username, email, passwordHash, role = "buyer") {
    if (!["buyer", "seller"].includes(role)) {
        throw new Error("Tipo de conta inválido");
    }

    const resultado = db.prepare(`
        INSERT INTO users (username, email, password_hash, role)
        VALUES (?, ?, ?, ?)
    `).run(username, email, passwordHash, role);

    return procurarId(Number(resultado.lastInsertRowid));
}

// Procurar utilizador pelo ID
function procurarId(id) {
    return db.prepare(`
        SELECT id, username, email, role
        FROM users
        WHERE id = ?
    `).get(id);
}

// Atualizar nome e email
function atualizar(id, username, email) {
    db.prepare(`
        UPDATE users
        SET username = ?, email = ?
        WHERE id = ?
    `).run(username, email, id);

    return procurarId(id);
}

module.exports = {
    procurarEmail,
    criar,
    procurarId,
    atualizar
};
