const profissionalSelect = document.querySelector("#profissional-horarios");
const servicoSelect = document.querySelector("#servico-horarios");
const avisoHorarios = document.querySelector("#aviso-horarios-livres");
const diasHorarios = document.querySelector("#dias-horarios-livres");
const slotsHorarios = document.querySelector("#slots-horarios-livres");
const contatoHorarios = document.querySelector("#contato-horarios-livres");
let diaSelecionado = "";

function criarElementoConsulta(tag, classe, texto) {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto !== undefined) node.textContent = texto;
  return node;
}

function dataEmISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function diaDaConsulta(deslocamento) {
  const hoje = new Date();
  return new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate() + deslocamento,
    12
  );
}

function formatarDia(data) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit"
  }).format(data);
}

function servicoMaisCurto(profissional) {
  return profissional.servicos
    .filter((servico) =>
      Number.isInteger(servico.duracaoMinutos) && servico.duracaoMinutos > 0
    )
    .reduce(
      (maisCurto, servico) =>
        !maisCurto || servico.duracaoMinutos < maisCurto.duracaoMinutos
          ? servico
          : maisCurto,
      null
    );
}

function atualizarServicos(profissional) {
  const opcaoPadrao = criarElementoConsulta(
    "option",
    "",
    "Usar serviço mais curto"
  );
  opcaoPadrao.value = "";
  servicoSelect.replaceChildren(opcaoPadrao);
  servicoSelect.disabled = !profissional;
  if (!profissional) return;

  for (const servico of profissional.servicos) {
    const opcao = criarElementoConsulta(
      "option",
      "",
      `${servico.nome} · ${servico.duracaoMinutos} min`
    );
    opcao.value = servico.id;
    servicoSelect.append(opcao);
  }
}

function renderizarConsulta() {
  diasHorarios.replaceChildren();
  slotsHorarios.replaceChildren();
  contatoHorarios.replaceChildren(
    window.contatoDemonstrativo.criar(
      window.dadosIniciais.profissionais,
      profissionalSelect.value
    )
  );

  const profissionalId = profissionalSelect.value;
  if (!profissionalId) {
    avisoHorarios.textContent =
      "Escolha uma profissional para consultar os dias com horários livres.";
    return;
  }

  try {
    const dados = window.armazenamento.carregarDados();
    const profissional = dados.profissionais.find(
      (item) => item.id === profissionalId
    );
    if (!profissional) {
      avisoHorarios.textContent =
        "Não foi possível encontrar essa profissional. Atualize a página e tente novamente.";
      return;
    }

    const servico = servicoSelect.value
      ? profissional.servicos.find((item) => item.id === servicoSelect.value)
      : servicoMaisCurto(profissional);
    if (!servico) {
      avisoHorarios.textContent =
        "Esta profissional ainda não tem serviços disponíveis para consulta.";
      return;
    }

    avisoHorarios.textContent = servicoSelect.value
      ? `Horários calculados para ${servico.nome} (${servico.duracaoMinutos} min).`
      : `Sem filtro: mostramos horários considerando o serviço mais curto, ${servico.nome} (${servico.duracaoMinutos} min).`;

    const horariosPorDia = new Map();
    for (let deslocamento = 0; deslocamento < 14; deslocamento += 1) {
      const data = diaDaConsulta(deslocamento);
      const chaveData = dataEmISO(data);
      const horarios = window.agenda.gerarHorariosDisponiveis({
        profissional,
        servico,
        data: chaveData,
        intervaloMinutos: dados.configuracao.intervaloMinutos,
        agendamentos: dados.agendamentos,
        bloqueios: dados.bloqueios
      });
      horariosPorDia.set(chaveData, horarios);

      const botaoDia = criarElementoConsulta(
        "button",
        "dia-horarios-livres",
        ""
      );
      botaoDia.type = "button";
      botaoDia.disabled = horarios.length === 0;
      botaoDia.classList.toggle(
        "dia-horarios-livres--selecionado",
        chaveData === diaSelecionado
      );
      botaoDia.classList.toggle(
        "dia-horarios-livres--sem-vagas",
        horarios.length === 0
      );
      botaoDia.setAttribute(
        "aria-pressed",
        String(chaveData === diaSelecionado)
      );
      botaoDia.append(
        criarElementoConsulta("strong", "", formatarDia(data)),
        criarElementoConsulta(
          "span",
          "",
          horarios.length
            ? `${horarios.length} ${horarios.length === 1 ? "horário" : "horários"}`
            : "Sem vagas"
        )
      );
      botaoDia.addEventListener("click", () => {
        diaSelecionado = chaveData;
        renderizarConsulta();
      });
      diasHorarios.append(botaoDia);
    }

    if (!horariosPorDia.get(diaSelecionado)) {
      diaSelecionado = "";
    }
    if (!diaSelecionado) return;

    const dia = new Date(`${diaSelecionado}T12:00:00`);
    slotsHorarios.append(
      criarElementoConsulta(
        "h3",
        "etapa-agendamento__titulo",
        `Horários livres · ${formatarDia(dia)}`
      )
    );
    const horariosDoDia = horariosPorDia.get(diaSelecionado) || [];
    if (horariosDoDia.length === 0) {
      slotsHorarios.append(
        criarElementoConsulta(
          "p",
          "horarios-vazios",
          "Não há mais horários livres neste dia. Escolha outra data."
        )
      );
      return;
    }

    const grade = criarElementoConsulta("div", "grade-horarios");
    for (const horario of horariosDoDia) {
      const botaoHorario = criarElementoConsulta(
        "button",
        "horario-opcao",
        horario
      );
      botaoHorario.type = "button";
      botaoHorario.addEventListener("click", () => {
        window.agendamento.abrirComHorario({
          profissionalId: profissional.id,
          servicoId: servico.id,
          data: diaSelecionado,
          horario
        });
      });
      grade.append(botaoHorario);
    }
    slotsHorarios.append(grade);
  } catch (erro) {
    console.error("Não foi possível consultar os horários livres.", erro);
    avisoHorarios.textContent =
      "Não foi possível carregar os horários. Confira o armazenamento local e tente novamente.";
    diasHorarios.replaceChildren();
    slotsHorarios.replaceChildren();
  }
}

for (const profissional of window.dadosIniciais.profissionais) {
  const opcao = criarElementoConsulta("option", "", profissional.nome);
  opcao.value = profissional.id;
  profissionalSelect.append(opcao);
}

profissionalSelect.addEventListener("change", () => {
  diaSelecionado = "";
  const profissional = window.dadosIniciais.profissionais.find(
    (item) => item.id === profissionalSelect.value
  );
  atualizarServicos(profissional);
  renderizarConsulta();
});

servicoSelect.addEventListener("change", () => {
  renderizarConsulta();
});

document.addEventListener("click", (evento) => {
  const acionador = evento.target.closest("[data-consultar-profissional]");
  if (!acionador) return;

  profissionalSelect.value = acionador.dataset.consultarProfissional;
  diaSelecionado = "";
  atualizarServicos(
    window.dadosIniciais.profissionais.find(
      (item) => item.id === profissionalSelect.value
    )
  );
  renderizarConsulta();
});
