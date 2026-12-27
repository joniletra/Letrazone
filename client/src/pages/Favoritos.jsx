
import { Link } from "react-router";

// Página dos produtos favoritos
function Favoritos({ produtos, favoritos, alterarFavorito, erro }) {
    const lista = produtos.filter(p => favoritos.includes(p.id));

    return (
        <section>
            <h2>Os meus favoritos </h2>

            {erro && <p className="erro">{erro}</p>}

            {lista.length === 0 && !erro && (
                <p>Ainda não tens produtos favoritos.</p>
            )}

            <div className="produtos">
                {lista.map(p => (
                    <article className="cartao" key={p.id}>
                        <div className="imagem">
                            {p.image ? (
                                <img src={p.image} alt={p.name} />
                            ) : "⚽"}
                        </div>

                        <h3>{p.name}</h3>
                        <p>{p.price.toFixed(2)} €</p>

                        <Link className="botao" to={"/produtos/" + p.id}>
                            Ver detalhes
                        </Link>

                        <button
                            className="botao-favorito"
                            onClick={() => alterarFavorito(p.id)}
                        >
                            Remover favorito 
                        </button>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Favoritos;
