
import { useEffect, useState } from "react";
import {
    obterCategorias,
    guardarProduto,
    eliminarProduto
} from "../services/api";

// Formulário vazio
const vazio = {
    name: "",
    description: "",
    price: "",
    stock: "",
    image: "",
    category_id: ""
};

function GestaoProdutos({ produtos, utilizador, recarregar }) {
    const [categorias, setCategorias] = useState([]);
    const [form, setForm] = useState(vazio);
    const [editarId, setEditarId] = useState(null);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [ocupado, setOcupado] = useState(false);

    // Carregar categorias da base de dados
    useEffect(() => {
        obterCategorias()
            .then(setCategorias)
            .catch(() => setErro("Erro ao carregar categorias."));
    }, []);

    // Mostrar apenas produtos deste vendedor
    const meusProdutos = produtos.filter(
        p => p.seller_id === utilizador.id
    );

    function alterar(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    function limpar() {
        setForm(vazio);
        setEditarId(null);
    }

    // Adicionar ou editar produto
    async function guardar(e) {
        e.preventDefault();
        setErro("");
        setMensagem("");
        setOcupado(true);

        const dados = {
            ...form,
            price: Number(form.price),
            stock: Number(form.stock),
            category_id: Number(form.category_id)
        };

        try {
            await guardarProduto(
                dados,
                sessionStorage.getItem("token"),
                editarId
            );

            await recarregar();
            setMensagem(editarId ? "Produto atualizado!" : "Produto adicionado!");
            limpar();
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    // Preencher formulário com dados existentes
    function editar(produto) {
        setEditarId(produto.id);
        setForm({
            name: produto.name,
            description: produto.description,
            price: String(produto.price),
            stock: String(produto.stock),
            image: produto.image,
            category_id: String(produto.category_id)
        });

        setErro("");
        setMensagem("");
        window.scrollTo(0, 0);
    }

    // Eliminar produto
    async function eliminar(id) {
        if (!window.confirm("Queres eliminar este produto?")) return;

        setErro("");
        setMensagem("");
        setOcupado(true);

        try {
            await eliminarProduto(id, sessionStorage.getItem("token"));
            await recarregar();
            limpar();
            setMensagem("Produto eliminado!");
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section>
            <h2>Gerir Produtos</h2>

            <div className="gestao">
                <h3>{editarId ? "Editar produto" : "Adicionar produto"}</h3>

                <form onSubmit={guardar}>
                    <input
                        name="name"
                        placeholder="Nome do produto"
                        value={form.name}
                        onChange={alterar}
                        required
                    />

                    <input
                        name="description"
                        placeholder="Descrição"
                        value={form.description}
                        onChange={alterar}
                        required
                    />

                    <input
                        name="price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Preço (€)"
                        value={form.price}
                        onChange={alterar}
                        required
                    />

                    <input
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Stock"
                        value={form.stock}
                        onChange={alterar}
                        required
                    />

                    <input
                        name="image"
                        placeholder="Imagem: /imagens/nike.jpg"
                        value={form.image}
                        onChange={alterar}
                        required
                    />

                    <select
                        name="category_id"
                        value={form.category_id}
                        onChange={alterar}
                        required
                    >
                        <option value="">Escolher categoria</option>

                        {categorias.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>

                    <button className="botao" disabled={ocupado}>
                        {ocupado ? "A guardar..." : editarId ? "Guardar alterações" : "Adicionar produto"}
                    </button>

                    {editarId && (
                        <button type="button" onClick={limpar}>
                            Cancelar edição
                        </button>
                    )}
                </form>

                {erro && <p className="erro">{erro}</p>}
                {mensagem && <p className="sucesso">{mensagem}</p>}
            </div>

            <h3>Os meus produtos</h3>

            {meusProdutos.length === 0 && <p>Ainda não tens produtos.</p>}

            <div className="produtos">
                {meusProdutos.map(p => (
                    <article className="cartao" key={p.id}>
                        <h3>{p.name}</h3>
                        <p>{p.price.toFixed(2)} €</p>
                        <p>Stock: {p.stock}</p>

                        <div className="acoes">
                            <button onClick={() => editar(p)} disabled={ocupado}>
                                Editar
                            </button>

                            <button onClick={() => eliminar(p.id)} disabled={ocupado}>
                                Eliminar
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default GestaoProdutos;
