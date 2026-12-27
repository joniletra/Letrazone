
import { useState } from "react";
import { Link } from "react-router";
import { criarEncomenda } from "../services/api";

function Carrinho({ carrinho, alterarQuantidade, remover, utilizador, finalizar }) {
    const [morada, setMorada] = useState("");
    const [erro, setErro] = useState("");
    const [ocupado, setOcupado] = useState(false);

    // Calcular total apresentado no carrinho
    const total = carrinho.reduce(
        (soma, p) => soma + p.price * p.quantidade, 0
    );

    // Enviar encomenda para o servidor
    async function comprar(e) {
        e.preventDefault();
        setErro("");
        setOcupado(true);

        try {
            const itens = carrinho.map(p => ({
                id: p.id,
                quantidade: p.quantidade
            }));

            await criarEncomenda(
                { address: morada, itens },
                sessionStorage.getItem("token")
            );

            await finalizar();
            setMorada("");
            alert("Encomenda realizada com sucesso!");
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section>
            <h2>O meu carrinho</h2>

            {carrinho.length === 0 && (
                <p>O carrinho está vazio.</p>
            )}

            {carrinho.map(p => (
                <div className="item-carrinho" key={p.id}>
                    <h3>{p.name}</h3>
                    <p>Preço: {p.price.toFixed(2)} €</p>

                    {/* Alterar quantidade */}
                    <button onClick={() => alterarQuantidade(p.id, -1)}>-</button>
                    <span> {p.quantidade} </span>
                    <button
                        onClick={() => alterarQuantidade(p.id, 1)}
                        disabled={p.quantidade >= p.stock}
                    >
                        +
                    </button>

                    <button onClick={() => remover(p.id)}>Remover</button>

                    <p>Subtotal: {(p.price * p.quantidade).toFixed(2)} €</p>
                </div>
            ))}

            {carrinho.length > 0 && (
                <div className="total-carrinho">
                    <h2>Total estimado: {total.toFixed(2)} €</h2>

                    {!utilizador && (
                        <p>
                            Tens de <Link to="/login">iniciar sessão</Link> para comprar.
                        </p>
                    )}

                    {utilizador?.role === "seller" && (
                        <p>Apenas os compradores podem finalizar encomendas.</p>
                    )}

                    {utilizador?.role === "buyer" && (
                        <form onSubmit={comprar} className="checkout">
                            <h3>Finalizar encomenda</h3>

                            <label htmlFor="morada">Morada de entrega</label>
                            <input
                                id="morada"
                                placeholder="Rua, número, código postal e localidade"
                                value={morada}
                                onChange={e => setMorada(e.target.value)}
                                required
                                maxLength={300}
                            />

                            {erro && <p className="erro">{erro}</p>}

                            <button className="botao" disabled={ocupado}>
                                {ocupado ? "A processar..." : "Finalizar encomenda"}
                            </button>

                            <p>Compra simulada, sem pagamento real.</p>
                        </form>
                    )}
                </div>
            )}
        </section>
    );
}

export default Carrinho;
