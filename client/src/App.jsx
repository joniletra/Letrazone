
import { useEffect, useState } from "react";
import {
    BrowserRouter, Routes, Route, Link,
    NavLink, useParams, Navigate, useNavigate
} from "react-router";

import {
    obterProdutos, obterCategorias,
    registar, login, obterPerfil,
    obterFavoritos, adicionarFavorito, removerFavorito
} from "./services/api";

import GestaoProdutos from "./pages/GestaoProdutos";
import Carrinho from "./pages/Carrinho";
import Encomendas from "./pages/Encomendas";
import Perfil from "./pages/Perfil";
import Favoritos from "./pages/Favoritos";
import Avaliacoes from "./pages/Avaliacoes";

import "./Catalogo.css";
import "./Favoritos.css";
import "./Avaliacoes.css";

// Página inicial
function Inicio() {
    return (
        <section className="inicio">
            <h1>Bem-vindo à Letrazone!</h1>
            <p>A tua loja online de equipamentos de futebol.</p>
            <Link className="botao" to="/produtos">
                Ver produtos
            </Link>
        </section>
    );
}

// Imagens dos produtos
function Imagem({ produto }) {
    const [erro, setErro] = useState(false);

    useEffect(() => {
        setErro(false);
    }, [produto.image]);

    return (
        <div className="imagem">
            {!erro && produto.image ? (
                <img
                    src={produto.image}
                    alt={produto.name}
                    onError={() => setErro(true)}
                />
            ) : <span>⚽</span>}
        </div>
    );
}

// Catálogo com filtros e paginação
function Produtos({
    produtos, estado, adicionarCarrinho,
    utilizador, favoritos, alterarFavorito
}) {
    const [pesquisa, setPesquisa] = useState("");
    const [categoria, setCategoria] = useState("");
    const [ordenacao, setOrdenacao] = useState("recentes");
    const [pagina, setPagina] = useState(1);
    const [categorias, setCategorias] = useState([]);

    useEffect(() => {
        obterCategorias()
            .then(setCategorias)
            .catch(() => setCategorias([]));
    }, []);

    useEffect(() => {
        setPagina(1);
    }, [pesquisa, categoria, ordenacao]);

    if (estado === "loading") return <p>A carregar produtos...</p>;
    if (estado === "error") return <p>Erro ao carregar produtos.</p>;

    let lista = produtos.filter(p => {
        const nome = p.name
            .toLowerCase()
            .includes(pesquisa.toLowerCase());

        const cat = !categoria || p.category_id === Number(categoria);

        return nome && cat;
    });

    lista = [...lista].sort((a, b) => {
        if (ordenacao === "preco-asc") return a.price - b.price;
        if (ordenacao === "preco-desc") return b.price - a.price;
        if (ordenacao === "antigos") return a.id - b.id;
        return b.id - a.id;
    });

    const porPagina = 4;
    const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
    const paginaAtual = Math.min(pagina, totalPaginas);

    const produtosPagina = lista.slice(
        (paginaAtual - 1) * porPagina,
        paginaAtual * porPagina
    );

    return (
        <section>
            <h2>Os nossos produtos</h2>

            <div className="filtros">
                <input
                    placeholder="Pesquisar produtos..."
                    value={pesquisa}
                    onChange={e => setPesquisa(e.target.value)}
                />

                <select
                    value={categoria}
                    onChange={e => setCategoria(e.target.value)}
                >
                    <option value="">Todas as categorias</option>
                    {categorias.map(c => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>

                <select
                    value={ordenacao}
                    onChange={e => setOrdenacao(e.target.value)}
                >
                    <option value="recentes">Mais recentes</option>
                    <option value="antigos">Mais antigos</option>
                    <option value="preco-asc">Preço: menor para maior</option>
                    <option value="preco-desc">Preço: maior para menor</option>
                </select>
            </div>

            <p>{lista.length} produtos encontrados</p>
            {lista.length === 0 && <p>Nenhum produto encontrado.</p>}

            <div className="produtos">
                {produtosPagina.map(p => (
                    <article className="cartao" key={p.id}>
                        <Imagem produto={p} />

                        <h3>{p.name}</h3>
                        <p>{p.category}</p>
                        <h3>{p.price.toFixed(2)} €</h3>

                        <Link className="botao" to={"/produtos/" + p.id}>
                            Ver detalhes
                        </Link>

                        <button
                            className="botao"
                            disabled={p.stock === 0}
                            onClick={() => adicionarCarrinho(p)}
                        >
                            {p.stock === 0
                                ? "Esgotado"
                                : "Adicionar ao carrinho"}
                        </button>

                        {utilizador?.role === "buyer" && (
                            <button
                                className="botao-favorito"
                                onClick={() => alterarFavorito(p.id)}
                            >
                                {favoritos.includes(p.id)
                                    ? "❤️ Remover favorito"
                                    : "♡ Adicionar favorito"}
                            </button>
                        )}
                    </article>
                ))}
            </div>

            {lista.length > porPagina && (
                <div className="paginacao">
                    <button
                        disabled={paginaAtual === 1}
                        onClick={() => setPagina(paginaAtual - 1)}
                    >
                        Anterior
                    </button>

                    <span>Página {paginaAtual} de {totalPaginas}</span>

                    <button
                        disabled={paginaAtual === totalPaginas}
                        onClick={() => setPagina(paginaAtual + 1)}
                    >
                        Seguinte
                    </button>
                </div>
            )}
        </section>
    );
}

// Detalhes de produto e avaliações
function Detalhes({
    produtos, estado, adicionarCarrinho,
    utilizador, favoritos, alterarFavorito
}) {
    const { id } = useParams();
    const produto = produtos.find(p => p.id === Number(id));

    if (estado === "loading") return <p>A carregar produto...</p>;
    if (estado === "error") return <p>Erro ao carregar produto.</p>;
    if (!produto) return <p>Produto não encontrado.</p>;

    return (
        <>
            <section className="detalhes">
                <Imagem key={produto.id} produto={produto} />

                <div>
                    <h2>{produto.name}</h2>
                    <p>{produto.description}</p>
                    <p>Categoria: {produto.category}</p>
                    <p>Vendedor: {produto.seller}</p>
                    <p>Stock disponível: {produto.stock}</p>
                    <h2>{produto.price.toFixed(2)} €</h2>

                    <button
                        className="botao"
                        disabled={produto.stock === 0}
                        onClick={() => adicionarCarrinho(produto)}
                    >
                        {produto.stock === 0
                            ? "Esgotado"
                            : "Adicionar ao carrinho"}
                    </button>

                    {utilizador?.role === "buyer" && (
                        <button
                            className="botao-favorito"
                            onClick={() => alterarFavorito(produto.id)}
                        >
                            {favoritos.includes(produto.id)
                                ? "❤️ Remover favorito"
                                : "♡ Adicionar favorito"}
                        </button>
                    )}

                    <p>
                        <Link to="/produtos">Voltar aos produtos</Link>
                    </p>
                </div>
            </section>

            {/* Avaliações por baixo dos detalhes */}
            <Avaliacoes
                key={produto.id}
                produtoId={produto.id}
                utilizador={utilizador}
            />
        </>
    );
}

// Login e registo
function Autenticacao({ tipo, entrar }) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("buyer");
    const [erro, setErro] = useState("");
    const [ocupado, setOcupado] = useState(false);
    const navegar = useNavigate();

    const novo = tipo === "registo";

    async function enviar(e) {
        e.preventDefault();
        setErro("");
        setOcupado(true);

        try {
            if (novo) {
                await registar({ username, email, password, role });
                navegar("/login");
            } else {
                const dados = await login({ email, password });
                sessionStorage.setItem("token", dados.token);
                entrar(dados.user);
                navegar("/perfil");
            }
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section className="formulario">
            <h2>{novo ? "Criar conta" : "Iniciar sessão"}</h2>

            <form onSubmit={enviar}>
                {novo && (
                    <input
                        placeholder="Nome de utilizador"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />
                )}

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password (mínimo 8 caracteres)"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    minLength={novo ? 8 : undefined}
                    required
                />

                {novo && (
                    <select
                        value={role}
                        onChange={e => setRole(e.target.value)}
                    >
                        <option value="buyer">Comprador</option>
                        <option value="seller">Vendedor</option>
                    </select>
                )}

                {erro && <p className="erro">{erro}</p>}

                <button className="botao" disabled={ocupado}>
                    {ocupado ? "A processar..." : novo ? "Registar" : "Entrar"}
                </button>
            </form>

            <p>
                {novo ? "Já tens conta? " : "Ainda não tens conta? "}
                <Link to={novo ? "/login" : "/registo"}>
                    {novo ? "Iniciar sessão" : "Criar conta"}
                </Link>
            </p>
        </section>
    );
}

// Aplicação principal
function App() {
    const [produtos, setProdutos] = useState([]);
    const [estado, setEstado] = useState("loading");
    const [utilizador, setUtilizador] = useState(null);
    const [aVerificarLogin, setAVerificarLogin] = useState(true);

    const [favoritos, setFavoritos] = useState([]);
    const [erroFavoritos, setErroFavoritos] = useState("");

    // Recuperar carrinho da sessão
    const [carrinho, setCarrinho] = useState(() => {
        try {
            const dados = JSON.parse(
                sessionStorage.getItem("carrinho") || "[]"
            );

            return Array.isArray(dados) ? dados : [];
        } catch {
            return [];
        }
    });

    // Guardar carrinho na sessão
    useEffect(() => {
        sessionStorage.setItem("carrinho", JSON.stringify(carrinho));
    }, [carrinho]);

    // Carregar produtos
    async function carregarProdutos() {
        const dados = await obterProdutos();
        setProdutos(dados);
        setEstado("success");
    }

    useEffect(() => {
        carregarProdutos().catch(() => setEstado("error"));
    }, []);

    // Restaurar o login
    useEffect(() => {
        const token = sessionStorage.getItem("token");

        if (!token) {
            setAVerificarLogin(false);
            return;
        }

        obterPerfil(token)
            .then(setUtilizador)
            .catch(() => {
                sessionStorage.removeItem("token");
                setUtilizador(null);
            })
            .finally(() => setAVerificarLogin(false));
    }, []);

    // Carregar favoritos do comprador
    useEffect(() => {
        let ativo = true;

        if (utilizador?.role === "buyer") {
            obterFavoritos(sessionStorage.getItem("token"))
                .then(dados => {
                    if (ativo) {
                        setFavoritos(dados);
                        setErroFavoritos("");
                    }
                })
                .catch(e => {
                    if (ativo) setErroFavoritos(e.message);
                });
        } else {
            setFavoritos([]);
            setErroFavoritos("");
        }

        return () => { ativo = false; };
    }, [utilizador?.id, utilizador?.role]);

    // Adicionar ou remover favorito
    async function alterarFavorito(id) {
        const token = sessionStorage.getItem("token");
        setErroFavoritos("");

        try {
            if (favoritos.includes(id)) {
                await removerFavorito(id, token);
                setFavoritos(atual => atual.filter(n => n !== id));
            } else {
                await adicionarFavorito(id, token);
                setFavoritos(atual => [...atual, id]);
            }
        } catch (e) {
            setErroFavoritos(e.message);
            alert("Erro nos favoritos: " + e.message);
        }
    }

    // Adicionar ao carrinho
    function adicionarCarrinho(produto) {
        setCarrinho(atual => {
            const existente = atual.find(p => p.id === produto.id);

            if (existente) {
                return atual.map(p =>
                    p.id === produto.id
                        ? {
                            ...p,
                            quantidade: Math.min(
                                p.quantidade + 1,
                                produto.stock
                            ),
                            stock: produto.stock
                        }
                        : p
                );
            }

            if (produto.stock <= 0) return atual;

            return [...atual, { ...produto, quantidade: 1 }];
        });
    }

    // Alterar quantidade no carrinho
    function alterarQuantidade(id, valor) {
        setCarrinho(atual => atual.map(p => {
            if (p.id !== id) return p;

            const produtoAtual = produtos.find(produto => produto.id === id);
            const stock = produtoAtual ? produtoAtual.stock : p.stock;

            return {
                ...p,
                stock,
                quantidade: Math.max(
                    1,
                    Math.min(p.quantidade + valor, stock)
                )
            };
        }));
    }

    // Remover do carrinho
    function removerCarrinho(id) {
        setCarrinho(atual => atual.filter(p => p.id !== id));
    }

    // Limpar carrinho após a compra
    async function finalizarCompra() {
        setCarrinho([]);
        sessionStorage.removeItem("carrinho");

        try {
            await carregarProdutos();
        } catch {
            setEstado("error");
        }
    }

    // Terminar sessão
    function sair() {
        sessionStorage.removeItem("token");
        setUtilizador(null);
        setFavoritos([]);
        setCarrinho([]);
    }

    return (
        <BrowserRouter>
            <header>
                <Link to="/" className="logo">⚽ Letrazone</Link>

                <nav>
                    <NavLink to="/" end>Início</NavLink>
                    <NavLink to="/produtos">Produtos</NavLink>

                    <NavLink to="/carrinho">
                        Carrinho ({carrinho.reduce(
                            (soma, p) => soma + p.quantidade, 0
                        )})
                    </NavLink>

                    {utilizador ? (
                        <>
                            {utilizador.role === "seller" && (
                                <NavLink to="/gerir">Gerir Produtos</NavLink>
                            )}

                            {utilizador.role === "buyer" && (
                                <NavLink to="/favoritos">Favoritos ❤️</NavLink>
                            )}

                            <NavLink to="/encomendas">Encomendas</NavLink>
                            <NavLink to="/perfil">Perfil</NavLink>
                            <Link to="/" onClick={sair}>Sair</Link>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login">Login</NavLink>
                            <NavLink to="/registo">Registo</NavLink>
                        </>
                    )}
                </nav>
            </header>

            <main>
                {aVerificarLogin ? (
                    <p>A verificar sessão...</p>
                ) : (
                    <Routes>
                        <Route path="/" element={<Inicio />} />

                        <Route path="/produtos" element={
                            <Produtos
                                produtos={produtos}
                                estado={estado}
                                adicionarCarrinho={adicionarCarrinho}
                                utilizador={utilizador}
                                favoritos={favoritos}
                                alterarFavorito={alterarFavorito}
                            />
                        } />

                        <Route path="/produtos/:id" element={
                            <Detalhes
                                produtos={produtos}
                                estado={estado}
                                adicionarCarrinho={adicionarCarrinho}
                                utilizador={utilizador}
                                favoritos={favoritos}
                                alterarFavorito={alterarFavorito}
                            />
                        } />

                        <Route path="/carrinho" element={
                            <Carrinho
                                carrinho={carrinho}
                                alterarQuantidade={alterarQuantidade}
                                remover={removerCarrinho}
                                utilizador={utilizador}
                                finalizar={finalizarCompra}
                            />
                        } />

                        <Route path="/login" element={
                            utilizador ? <Navigate to="/perfil" replace /> :
                            <Autenticacao
                                tipo="login"
                                entrar={setUtilizador}
                            />
                        } />

                        <Route path="/registo" element={
                            <Autenticacao
                                tipo="registo"
                                entrar={setUtilizador}
                            />
                        } />

                        <Route path="/perfil" element={
                            utilizador ? (
                                <Perfil
                                    utilizador={utilizador}
                                    atualizarUtilizador={setUtilizador}
                                />
                            ) : <Navigate to="/login" replace />
                        } />

                        <Route path="/gerir" element={
                            utilizador?.role === "seller" ? (
                                <GestaoProdutos
                                    produtos={produtos}
                                    utilizador={utilizador}
                                    recarregar={carregarProdutos}
                                />
                            ) : <Navigate to="/" replace />
                        } />

                        <Route path="/encomendas" element={
                            utilizador ? (
                                <Encomendas utilizador={utilizador} />
                            ) : <Navigate to="/login" replace />
                        } />

                        <Route path="/favoritos" element={
                            utilizador?.role === "buyer" ? (
                                <Favoritos
                                    produtos={produtos}
                                    favoritos={favoritos}
                                    alterarFavorito={alterarFavorito}
                                    erro={erroFavoritos}
                                />
                            ) : <Navigate to="/login" replace />
                        } />

                        <Route path="*" element={
                            <h2>Página não encontrada (404)</h2>
                        } />
                    </Routes>
                )}
            </main>

            <footer>Letrazone — Loja de Desporto</footer>
        </BrowserRouter>
    );
}

export default App;
