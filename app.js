const STORAGE_KEY = "pelada_bancrevea_jogadores";
let jogadores = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const form = document.getElementById("form-jogador");
const listaEl = document.getElementById("lista-jogadores");
const kpiLinha = document.getElementById("kpi-linha");
const kpiGol = document.getElementById("kpi-gol");
const kpiTimes = document.getElementById("kpi-times");
const totalGeral = document.getElementById("total-geral");
const resultadoTimes = document.getElementById("resultado-times");

// Controle das abas
document.querySelectorAll(".aba").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach((b) => b.classList.remove("ativa"));
    document.querySelectorAll(".painel").forEach((p) => p.classList.remove("ativo"));
    btn.classList.add("ativa");
    document.getElementById(`aba-${btn.dataset.aba}`).classList.add("ativo");
  });
});

function salvar() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jogadores));
  renderizarLista();
}

function renderizarLista() {
  const linha = jogadores.filter((j) => j.tipo === "linha");
  const goleiros = jogadores.filter((j) => j.tipo === "goleiro");
  const timesCompletos = Math.min(Math.floor(linha.length / 10), goleiros.length);

  kpiLinha.textContent = `${linha.length} / 20`;
  kpiGol.textContent = `${goleiros.length} / 2`;
  kpiTimes.textContent = timesCompletos;
  totalGeral.textContent = jogadores.length;

  listaEl.innerHTML = "";
  if (jogadores.length === 0) {
    listaEl.innerHTML = `<li class="item-jogador"><span>Nenhum jogador confirmado ainda.</span></li>`;
    return;
  }

  jogadores.forEach((j, idx) => {
    const li = document.createElement("li");
    li.className = "item-jogador";
    const badgeClass = j.tipo === "goleiro" ? "badge-gol" : "badge-linha";
    const badgeTexto = j.tipo === "goleiro" ? "Goleiro" : "Linha";

    li.innerHTML = `
      <div>
        <strong>${idx + 1}. ${j.nome}</strong>
        <span class="badge ${badgeClass}">${badgeTexto}</span>
        <div style="font-size:12px;color:#6b7280;">${j.posicao} • Chegada: ${j.chegada}</div>
      </div>
      <button type="button" class="btn-perigo" onclick="removerJogador(${idx})">Remover</button>
    `;
    listaEl.appendChild(li);
  });
}

window.removerJogador = function (index) {
  jogadores.splice(index, 1);
  salvar();
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = document.getElementById("nome").value.trim();
  const tipo = document.getElementById("tipo").value;
  const posicao = tipo === "goleiro" ? "Goleiro" : document.getElementById("posicao").value;
  const chegada = document.getElementById("chegada").value || "15:00";

  if (!nome) return;
  jogadores.push({ nome, tipo, posicao, chegada });
  form.reset();
  document.getElementById("chegada").value = "15:00";
  salvar();
});

// Botão de teste rápido (20 linha + 2 goleiros)
document.getElementById("btn-demo").addEventListener("click", () => {
  jogadores = [
    { nome: "Marcos (GK)", tipo: "goleiro", posicao: "Goleiro", chegada: "14:50" },
    { nome: "Rafael (GK)", tipo: "goleiro", posicao: "Goleiro", chegada: "14:55" },
    ...Array.from({ length: 20 }, (_, i) => ({
      nome: `Atleta ${i + 1}`,
      tipo: "linha",
      posicao: ["Zagueiro", "Lateral", "Meio-campo", "Atacante"][i % 4],
      chegada: "15:00",
    })),
  ];
  salvar();
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  if (confirm("Deseja limpar toda a lista de sábado?")) {
    jogadores = [];
    salvar();
  }
});

// Embaralhar array (Fisher-Yates)
function embaralhar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

document.getElementById("btn-sortear").addEventListener("click", () => {
  const qtd = Number(document.getElementById("qtd-times").value);
  const nomesTimes = ["Time A (Vermelho)", "Time B (Verde)", "Time C (Preto)"];
  const times = Array.from({ length: qtd }, (_, i) => ({
    nome: nomesTimes[i],
    jogadores: [],
  }));

  const goleiros = embaralhar(jogadores.filter((j) => j.tipo === "goleiro"));
  const linha = embaralhar(jogadores.filter((j) => j.tipo === "linha"));

  goleiros.forEach((g, idx) => times[idx % qtd].jogadores.push(g));
  linha.forEach((l, idx) => times[idx % qtd].jogadores.push(l));

  resultadoTimes.innerHTML = times
    .map(
      (t, i) => `
      <div class="card-time time-${i}">
        <h3>${t.nome} (${t.jogadores.length})</h3>
        <ul>
          ${t.jogadores
            .map((j) => `<li>${j.tipo === "goleiro" ? "🧤" : "⚽"} ${j.nome} <small>(${j.posicao})</small></li>`)
            .join("")}
        </ul>
      </div>
    `
    )
    .join("");
});

// Gerar resumo para WhatsApp
document.getElementById("btn-gerar-zap").addEventListener("click", () => {
  const golsA = document.getElementById("gols-a").value;
  const golsB = document.getElementById("gols-b").value;
  const artilheiros = document.getElementById("artilheiros").value.trim() || "A registrar";

  const texto = `⚽ *PELADA DO BANCREVEA — SÁBADO*\n_É mais que futebol, é nossa tradição!_\n\n🏆 *Placar:* Time A (Vermelho) ${golsA} x ${golsB} Time B (Verde)\n🥅 *Artilheiros / Destaques:* ${artilheiros}\n👥 *Confirmados:* ${jogadores.length} atletas\n\nAmizade • Respeito • União • Paixão`;

  document.getElementById("preview-zap").textContent = texto;
  navigator.clipboard?.writeText(texto);
});

renderizarLista();
