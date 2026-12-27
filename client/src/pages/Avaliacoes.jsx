
import { useEffect, useState } from "react";
import {
    obterAvaliacoes,
    guardarAvaliacao,
    eliminarAvaliacao
} from "../services/api";

// Avaliações de um produto
function Avaliacoes({ produtoId, utilizador }) {
    const [dados, setDados] = useState({
        media: 0,
        quantidade: 0,
        avaliacoes: []
    });

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [ocupado, setOcupado] = useState(false);
    const [carregar, setCarregar] = useState(true);

    // Buscar avaliações ao servidor
    async function atualizar() {
        const resposta = await obterAvaliacoes(produtoId);
        setDados(resposta);
    }

    useEffect(() => {
        let ativo = true;

        obterAvaliacoes(produtoId)
            .then(resposta => {
                if (ativo) {
                    setDados(resposta);
                    setCarregar(false);
                }
            })
            .catch(e => {
                if (ativo) {
                    setErro(e.message);
                    setCarregar(false);
                }
            });

        return () => { ativo = false; };
    }, [produtoId]);

    // Procurar a avaliação do próprio comprador
    const minha = dados.avaliacoes.find(
        a => a.user_id === utilizador?.id
    );

    useEffect(() => {
        if (minha) {
            setRating(minha.rating);
            setComment(minha.comment);
        } else {
            setRating(5);
            setComment("");
        }
    }, [minha?.id, minha?.rating, minha?.comment, produtoId]);

    // Guardar estrelas e comentário
    async function guardar(e) {
        e.preventDefault();
        setErro("");
        setMensagem("");
        setOcupado(true);

        try {
            await guardarAvaliacao(
                produtoId,
                { rating, comment },
                sessionStorage.getItem("token")
            );

            await atualizar();
            setMensagem("Avaliação guardada com sucesso!");
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    // Eliminar a própria avaliação
    async function eliminar() {
        if (!window.confirm("Queres eliminar a tua avaliação?")) return;

        setErro("");
        setMensagem("");
        setOcupado(true);

        try {
            await eliminarAvaliacao(
                produtoId,
                sessionStorage.getItem("token")
            );

            await atualizar();
            setMensagem("Avaliação eliminada!");
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    if (carregar) return <p>A carregar avaliações...</p>;

    return (
        <section className="avaliacoes">
            <h2>Avaliações dos clientes ⭐</h2>

            <p>
                <strong>
                    {dados.quantidade > 0
                        ? dados.media.toFixed(1) + " / 5 estrelas"
                        : "Ainda sem avaliações"}
                </strong>
                {" "}({dados.quantidade} avaliações)
            </p>

            {/* Apenas compradores podem avaliar */}
            {utilizador?.role === "buyer" && (
                <form onSubmit={guardar} className="form-avaliacao">
                    <h3>{minha ? "Editar a minha avaliação" : "Avaliar produto"}</h3>

                    <label htmlFor="estrelas">Classificação</label>

                    <select
                        id="estrelas"
                        value={rating}
                        onChange={e => setRating(Number(e.target.value))}
                    >
                        <option value={5}>★★★★★ — 5 estrelas</option>
                        <option value={4}>★★★★ — 4 estrelas</option>
                        <option value={3}>★★★ — 3 estrelas</option>
                        <option value={2}>★★ — 2 estrelas</option>
                        <option value={1}>★ — 1 estrela</option>
                    </select>

                    <label htmlFor="comentario">Comentário (opcional)</label>

                    <textarea
                        id="comentario"
                        placeholder="O que achaste deste produto?"
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        maxLength={500}
                        rows={3}
                    />

                    <button className="botao" disabled={ocupado}>
                        {ocupado ? "A guardar..." : "Guardar avaliação"}
                    </button>

                    {minha && (
                        <button
                            type="button"
                            onClick={eliminar}
                            disabled={ocupado}
                        >
                            Eliminar a minha avaliação
                        </button>
                    )}
                </form>
            )}

            {erro && <p className="erro">{erro}</p>}
            {mensagem && <p className="sucesso">{mensagem}</p>}

            {/* Avaliações públicas */}
            {dados.avaliacoes.map(a => (
                <article className="comentario" key={a.id}>
                    <strong>{a.username}</strong>

                    <p>{"⭐".repeat(a.rating)} ({a.rating}/5)</p>

                    {a.comment && <p>{a.comment}</p>}

                    <small>{a.created_at}</small>
                </article>
            ))}
        </section>
    );
}

export default Avaliacoes;
