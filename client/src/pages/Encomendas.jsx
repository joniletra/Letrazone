
import { useEffect, useState } from "react";
import {
    obterEncomendas,
    atualizarEstadoEncomenda
} from "../services/api";

// Tradução dos estados
const nomes = {
    pending: "Pendente",
    processing: "Em preparação",
    shipped: "Enviada",
    delivered: "Entregue"
};

// Próximo estado possível
const seguintes = {
    pending: "processing",
    processing: "shipped",
    shipped: "delivered"
};

function Encomendas({ utilizador }) {
    const [encomendas, setEncomendas] = useState([]);
    const [estado, setEstado] = useState("loading");
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [ocupado, setOcupado] = useState(false);

    // Carregar encomendas da base de dados
    async function carregar() {
        const dados = await obterEncomendas(
            sessionStorage.getItem("token")
        );

        setEncomendas(dados);
    }

    useEffect(() => {
        carregar()
            .then(() => setEstado("success"))
            .catch(e => {
                setErro(e.message);
                setEstado("error");
            });
    }, []);

    // Alterar estado como vendedor
    async function avancar(encomenda) {
        const proximo = seguintes[encomenda.status];

        if (!proximo) return;

        setErro("");
        setMensagem("");
        setOcupado(true);

        try {
            await atualizarEstadoEncomenda(
                encomenda.id,
                proximo,
                sessionStorage.getItem("token")
            );

            await carregar();

            setMensagem(
                "Estado da encomenda #" +
                encomenda.id +
                " atualizado!"
            );
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    if (estado === "loading") {
        return <p>A carregar encomendas...</p>;
    }

    if (estado === "error") {
        return <p className="erro">Erro ao carregar encomendas: {erro}</p>;
    }

    return (
        <section>
            <h2>
                {utilizador.role === "seller"
                    ? "Encomendas dos meus produtos"
                    : "As minhas encomendas"}
            </h2>

            {erro && <p className="erro">{erro}</p>}
            {mensagem && <p className="sucesso">{mensagem}</p>}

            {encomendas.length === 0 && (
                <p>Ainda não existem encomendas.</p>
            )}

            {encomendas.map(e => (
                <div className="item-carrinho" key={e.id}>
                    <h3>Encomenda #{e.id}</h3>
                    <p>Data: {e.created_at}</p>

                    <p>
                        Estado: <strong>
                            {nomes[e.status] || e.status}
                        </strong>
                    </p>

                    {/* Informação de entrega */}
                    {utilizador.role === "seller" && (
                        <>
                            <p>Comprador: {e.buyer_name}</p>
                            <p>Morada de entrega: {e.address}</p>
                        </>
                    )}

                    {utilizador.role === "buyer" && (
                        <p>Morada: {e.address}</p>
                    )}

                    {/* Produtos da encomenda */}
                    {e.itens.map((p, i) => (
                        <p key={i}>
                            {p.name} — {p.quantity} x{" "}
                            {p.price.toFixed(2)} €
                        </p>
                    ))}

                    <h3>Total: {e.total.toFixed(2)} €</h3>

                    {/* Só vendedor pode atualizar */}
                    {utilizador.role === "seller" &&
                        e.podeAlterar &&
                        seguintes[e.status] && (
                        <button
                            className="botao"
                            disabled={ocupado}
                            onClick={() => avancar(e)}
                        >
                            {ocupado
                                ? "A atualizar..."
                                : "Marcar como " + nomes[seguintes[e.status]]}
                        </button>
                    )}

                    {utilizador.role === "seller" &&
                        !e.podeAlterar && (
                        <p>
                            Esta encomenda inclui produtos de outros vendedores.
                        </p>
                    )}

                    {e.status === "delivered" && (
                        <p className="sucesso">
                            Encomenda entregue!
                        </p>
                    )}
                </div>
            ))}
        </section>
    );
}

export default Encomendas;
