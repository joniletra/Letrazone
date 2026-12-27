
const API = "http://localhost:6013/api";

// Fazer pedidos à API
async function pedido(url, opcoes = {}) {
    const resposta = await fetch(API + url, opcoes);
    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.erro || "Erro no servidor");
    }

    return dados;
}

// Produtos
export function obterProdutos() {
    return pedido("/products");
}

export function obterCategorias() {
    return pedido("/products/categories");
}

// Registo
export function registar(dados) {
    return pedido("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    });
}

// Login
export function login(dados) {
    return pedido("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    });
}

// Consultar perfil
export function obterPerfil(token) {
    return pedido("/auth/me", {
        headers: { Authorization: "Bearer " + token }
    });
}

// Atualizar perfil
export function atualizarPerfil(dados, token) {
    return pedido("/auth/me", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify(dados)
    });
}

// Adicionar ou editar produto
export function guardarProduto(dados, token, id = null) {
    return pedido(id ? "/products/" + id : "/products", {
        method: id ? "PUT" : "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify(dados)
    });
}

// Eliminar produto
export function eliminarProduto(id, token) {
    return pedido("/products/" + id, {
        method: "DELETE",
        headers: {
            Authorization: "Bearer " + token
        }
    });
}

// Finalizar encomenda
export function criarEncomenda(dados, token) {
    return pedido("/orders", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify(dados)
    });
}

// Histórico de encomendas
export function obterEncomendas(token) {
    return pedido("/orders", {
        headers: {
            Authorization: "Bearer " + token
        }
    });
}

// Atualizar estado de uma encomenda
export function atualizarEstadoEncomenda(id, status, token) {
    return pedido("/orders/" + id + "/status", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ status })
    });
}

// Favoritos
export function obterFavoritos(token) {
    return pedido("/favorites", {
        headers: {
            Authorization: "Bearer " + token
        }
    });
}

export function adicionarFavorito(id, token) {
    return pedido("/favorites/" + id, {
        method: "POST",
        headers: {
            Authorization: "Bearer " + token
        }
    });
}

export function removerFavorito(id, token) {
    return pedido("/favorites/" + id, {
        method: "DELETE",
        headers: {
            Authorization: "Bearer " + token
        }
    });
}

// Avaliações de produtos
export function obterAvaliacoes(id) {
    return pedido("/reviews/" + id);
}

export function guardarAvaliacao(id, dados, token) {
    return pedido("/reviews/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify(dados)
    });
}

export function eliminarAvaliacao(id, token) {
    return pedido("/reviews/" + id, {
        method: "DELETE",
        headers: {
            Authorization: "Bearer " + token
        }
    });
}
