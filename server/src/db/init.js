
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

// Abrir ou criar a base de dados
const db = new Database(path.join(__dirname, "loja.db"));

// Ativar as chaves estrangeiras
db.pragma("foreign_keys = ON");

// Ler e executar o ficheiro SQL
const sql = fs.readFileSync(
    path.join(__dirname, "schema.sql"),
    "utf8"
);

db.exec(sql);

console.log("Base de dados criada com sucesso!");

db.close();
