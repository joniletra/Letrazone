
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

// Abrir a base de dados
const db = new Database(path.join(__dirname, "loja.db"));
db.pragma("foreign_keys = ON");

// Criar os dados de exemplo
function criarDados() {

    // Inserir categorias
    const categorias = ["Chuteiras", "Bolas", "Equipamentos"];

    for (const nome of categorias) {
        db.prepare(
            "INSERT OR IGNORE INTO categories (name) VALUES (?)"
        ).run(nome);
    }

    // Criar vendedor de teste
    const email = "vendedor@example.com";

    let vendedor = db.prepare(
        "SELECT id FROM users WHERE email = ?"
    ).get(email);

    if (!vendedor) {
        const hash = bcrypt.hashSync("Teste1234!", 10);

        const resultado = db.prepare(`
            INSERT INTO users (username, email, password_hash, role)
            VALUES (?, ?, ?, ?)
        `).run("Vendedor", email, hash, "seller");

        vendedor = { id: resultado.lastInsertRowid };
    }

    // Criar comprador de teste
    const comprador = db.prepare(
        "SELECT id FROM users WHERE email = ?"
    ).get("comprador@example.com");

    if (!comprador) {
        const hash = bcrypt.hashSync("Teste1234!", 10);

        db.prepare(`
            INSERT INTO users (username, email, password_hash, role)
            VALUES (?, ?, ?, ?)
        `).run(
            "Comprador",
            "comprador@example.com",
            hash,
            "buyer"
        );
    }

    // Produtos de exemplo
    const produtos = [
        ["Chuteiras Nike", "Chuteiras de futebol Nike", 89.99, 15, "/imagens/nike.jpg", "Chuteiras"],
        ["Chuteiras Adidas", "Chuteiras de futebol Adidas", 74.99, 12, "/imagens/adidas.jpg", "Chuteiras"],
        ["Bola de Futebol", "Bola para jogos de futebol", 24.99, 30, "/imagens/bola.jpg", "Bolas"],
        ["Camisola de Futebol", "Camisola para jogar futebol", 39.99, 20, "/imagens/camisola.jpg", "Equipamentos"]
    ];

    // Inserir apenas produtos que ainda não existem
    for (const p of produtos) {
        const categoria = db.prepare(
            "SELECT id FROM categories WHERE name = ?"
        ).get(p[5]);

        const existente = db.prepare(
            "SELECT id FROM products WHERE name = ? AND seller_id = ?"
        ).get(p[0], vendedor.id);

        if (!existente) {
            db.prepare(`
                INSERT INTO products
                (name, description, price, stock, image, category_id, seller_id)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
                p[0],
                p[1],
                p[2],
                p[3],
                p[4],
                categoria.id,
                vendedor.id
            );
        }
    }
}

// Executar numa transação
db.transaction(criarDados)();

console.log("Dados de exemplo preparados com sucesso!");

db.close();
