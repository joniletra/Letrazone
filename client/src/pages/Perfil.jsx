
import { useState } from "react";
import { atualizarPerfil } from "../services/api";

function Perfil({ utilizador, atualizarUtilizador }) {
    const [username, setUsername] = useState(utilizador.username);
    const [email, setEmail] = useState(utilizador.email);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [ocupado, setOcupado] = useState(false);

    // Guardar as alterações na base de dados
    async function guardar(e) {
        e.preventDefault();
        setErro("");
        setMensagem("");
        setOcupado(true);

        try {
            const dados = await atualizarPerfil(
                { username, email },
                sessionStorage.getItem("token")
            );

            atualizarUtilizador(dados);
            setMensagem("Perfil atualizado com sucesso!");
        } catch (e) {
            setErro(e.message);
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section className="formulario">
            <h2>O meu perfil</h2>

            <p>
                Tipo de conta:{" "}
                {utilizador.role === "seller" ? "Vendedor" : "Comprador"}
            </p>

            <form onSubmit={guardar}>
                <label htmlFor="username">Nome</label>
                <input
                    id="username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                    maxLength={100}
                />

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    maxLength={254}
                />

                {erro && <p className="erro">{erro}</p>}
                {mensagem && <p className="sucesso">{mensagem}</p>}

                <button className="botao" disabled={ocupado}>
                    {ocupado ? "A guardar..." : "Guardar alterações"}
                </button>
            </form>
        </section>
    );
}

export default Perfil;
