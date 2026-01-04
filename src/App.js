import { useEffect, useState } from "react";
import "./App.css";


function App() {
  const [peladas, setPeladas] = useState([]);
  const [nomePelada, setNomePelada] = useState("");
  const [local, setLocal] = useState("");
  const [jogador, setJogador] = useState("");
  const [nivel, setNivel] = useState(3);
  const [porTime, setPorTime] = useState(5);
  const [peladaSelecionada, setPeladaSelecionada] = useState(null);

  // ====== RODÍZIO ======
  const [filaTimes, setFilaTimes] = useState([]);
  const [jogoAtual, setJogoAtual] = useState(null);
  const [mostrarPenaltis, setMostrarPenaltis] = useState(false);

  function carregarPeladas() {
    fetch("https://pelada-beckend.onrender.com/api/peladas")
      .then(res => res.json())
      .then(data => setPeladas(data));
  }

  useEffect(() => {
    carregarPeladas();
  }, []);

  function criarPelada(e) {
    e.preventDefault();
    fetch("https://pelada-beckend.onrender.com/api/peladas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: nomePelada, local })
    }).then(() => {
      setNomePelada("");
      setLocal("");
      carregarPeladas();
    });
  }

  function adicionarJogador(index) {
    fetch(`https://pelada-beckend.onrender.com/api/peladas/${index}/jogadores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: jogador, nivel })
    }).then(() => {
      setJogador("");
      carregarPeladas();
    });
  }

  function sortearTimes(index) {
    fetch(`https://pelada-beckend.onrender.com/api/peladas/${index}/sortear`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ porTime })
    })
      .then(res => res.json())
      .then(pelada => {
        carregarPeladas();
        iniciarRodizio(pelada.times);
      });
  }

  // ====== RODÍZIO ======

  function iniciarRodizio(times) {
    const timesFormatados = times.map((t, i) => ({
      nome: `Time ${String.fromCharCode(65 + i)}`,
      jogadores: t
    }));

    setFilaTimes(timesFormatados);
    setJogoAtual([timesFormatados[0], timesFormatados[1]]);
  }

  function finalizarJogo(vencedor, perdedor) {
    const novaFila = filaTimes.filter(
      t => t.nome !== vencedor.nome && t.nome !== perdedor.nome
    );

    novaFila.unshift(vencedor); // vencedor continua
    novaFila.push(perdedor);    // perdedor vai pro fim

    setFilaTimes(novaFila);
    setJogoAtual([novaFila[0], novaFila[1]]);
    setMostrarPenaltis(false);
  }

  function empate() {
    setMostrarPenaltis(true);
  }

  function vencedorPenaltis(vencedor) {
    const perdedor =
      jogoAtual[0].nome === vencedor.nome
        ? jogoAtual[1]
        : jogoAtual[0];

    finalizarJogo(vencedor, perdedor);
  }

  return (
  <div className="app">
    <h1>⚽ Pelada Pro</h1>

    <div className="card">
      <form onSubmit={criarPelada}>
        <input
          placeholder="Nome da pelada"
          value={nomePelada}
          onChange={e => setNomePelada(e.target.value)}
          required
        />

        <input
          placeholder="Local"
          value={local}
          onChange={e => setLocal(e.target.value)}
          required
        />

        <button>Criar Pelada</button>
      </form>
    </div>

    <div className="card">
      <label>
        Jogadores por time:
        <input
          type="number"
          min="2"
          value={porTime}
          onChange={e => setPorTime(e.target.value)}
        />
      </label>
    </div>

    {peladas.map((p, i) => (
      <div className="card" key={i}>
        <strong>{p.nome}</strong> – {p.local}

        <button onClick={() => sortearTimes(i)}>
          🔀 Sortear Times
        </button>

        <input
          placeholder="Nome do jogador"
          value={peladaSelecionada === i ? jogador : ""}
          onChange={e => {
            setPeladaSelecionada(i);
            setJogador(e.target.value);
          }}
        />

        <select value={nivel} onChange={e => setNivel(e.target.value)}>
          {[1, 2, 3, 4, 5].map(n => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>

        <button onClick={() => adicionarJogador(i)}>
          Adicionar Jogador
        </button>

        {p.times?.map((time, idx) => (
          <div className="time" key={idx}>
            <strong>Time {String.fromCharCode(65 + idx)}</strong>
            {time.map((j, jidx) => (
              <div key={jidx}>⚽ {j.nome}</div>
            ))}
          </div>
        ))}
      </div>
    ))}

    {jogoAtual && (
      <div className="card jogo">
        <h2>
          {jogoAtual[0].nome} x {jogoAtual[1].nome}
        </h2>

        <button onClick={() =>
          finalizarJogo(jogoAtual[0], jogoAtual[1])
        }>
          {jogoAtual[0].nome} venceu
        </button>

        <button
          className="secondary"
          onClick={() =>
            finalizarJogo(jogoAtual[1], jogoAtual[0])
          }
        >
          {jogoAtual[1].nome} venceu
        </button>

        <button className="danger" onClick={empate}>
          Empate
        </button>

        {mostrarPenaltis && (
          <div>
            <h3>Quem venceu nos pênaltis?</h3>

            <button onClick={() => vencedorPenaltis(jogoAtual[0])}>
              {jogoAtual[0].nome}
            </button>

            <button
              className="secondary"
              onClick={() => vencedorPenaltis(jogoAtual[1])}
            >
              {jogoAtual[1].nome}
            </button>
          </div>
        )}
      </div>
    )}
  </div>
);

}

export default App;






