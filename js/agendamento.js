let erroCarregamento = "";
let dadosAgendamento = carregarDadosParaAgendamento();
const estado = {
  etapa: 0,
  profissionalId: "",
  servicoId: "",
  data: "",
  horario: "",
  horarioPredefinido: false,
  nome: "",
  telefone: "",
  agendamento: null
};

const etapas = [
  "Profissional",
  "Serviço",
  "Data",
  "Horário",
  "Seus dados",
  "Resumo",
  "Confirmado"
];
const listaEtapas = document.querySelector("#passos-agendamento");
const conteudoEtapa = document.querySelector("#conteudo-agendamento");
const mensagemEtapa = document.querySelector("#mensagem-agendamento");
const botaoVoltar = document.querySelector("#voltar-agendamento");
const botaoAvancar = document.querySelector("#avancar-agendamento");
const contatoEtapa = document.querySelector("#contato-etapa-agendamento");

function carregarDadosParaAgendamento() {
  try {
    return window.armazenamento.carregarDados();
  } catch (erro) {
    console.error("Não foi possível carregar os dados locais de agendamento.", erro);
    erroCarregamento =
      "Não foi possível acessar os dados salvos. Use um navegador com armazenamento local habilitado.";
    return JSON.parse(JSON.stringify(window.dadosIniciais));
  }
}

function criarElemento(tag, classe, texto) {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto !== undefined) node.textContent = texto;
  return node;
}

function profissionalSelecionado() {
  return dadosAgendamento.profissionais.find(
    (profissional) => profissional.id === estado.profissionalId
  );
}

function servicoSelecionado() {
  const profissional = profissionalSelecionado();
  return profissional?.servicos.find((servico) => servico.id === estado.servicoId);
}

function formatarPreco(preco) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(preco);
}

function formatarData(data) {
  const [ano, mes, dia] = data.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(
    new Date(ano, mes - 1, dia, 12)
  );
}

function mostrarMensagem(texto = "", tipo = "erro") {
  mensagemEtapa.textContent = texto;
  mensagemEtapa.classList.toggle("mensagem-agendamento--erro", tipo === "erro");
}

function renderizarEtapas() {
  listaEtapas.replaceChildren(
    ...etapas.map((titulo, indice) => {
      const item = criarElemento("li", "passos-agendamento__item", titulo);
      if (indice < estado.etapa) item.classList.add("passos-agendamento__item--concluido");
      if (indice === estado.etapa) {
        item.classList.add("passos-agendamento__item--atual");
        item.setAttribute("aria-current", "step");
      }
      return item;
    })
  );
}

function renderizarEscolhaProfissional() {
  const grade = criarElemento("div", "opcoes-profissionais");
  grade.append(criarElemento("h3", "etapa-agendamento__titulo", "Escolha sua profissional"));

  for (const profissional of dadosAgendamento.profissionais) {
    const cartao = criarElemento("article", "opcao-profissional");
    const escolher = criarElemento("button", "opcao-profissional__escolher");
    escolher.type = "button";

    const foto = document.createElement("img");
    foto.src = profissional.foto;
    foto.alt = profissional.fotoAlt;
    foto.loading = "lazy";

    const informacoes = criarElemento("span", "opcao-profissional__info");
    informacoes.append(
      criarElemento("strong", "", profissional.nome),
      criarElemento("small", "", profissional.especialidade)
    );
    escolher.append(foto, informacoes, criarElemento("span", "opcao-profissional__seta", "↗"));
    escolher.addEventListener("click", () => {
      estado.profissionalId = profissional.id;
      estado.servicoId = "";
      estado.data = "";
      estado.horario = "";
      estado.horarioPredefinido = false;
      estado.etapa = 1;
      document.querySelector("#titulo-agendamento").textContent =
        `Agende com ${profissional.nome}`;
      renderizar();
    });

    cartao.append(escolher);
    grade.append(cartao);
  }

  conteudoEtapa.replaceChildren(grade);
}

function renderizarEscolhaServico(profissional) {
  const secao = criarElemento("div", "opcoes-servicos");
  secao.append(
    criarElemento("p", "etapa-agendamento__contexto", `Profissional · ${profissional.nome}`),
    criarElemento("h3", "etapa-agendamento__titulo", "Escolha o serviço")
  );

  for (const servico of profissional.servicos) {
    const botao = criarElemento("button", "opcao-servico");
    botao.type = "button";
    botao.setAttribute("aria-pressed", String(servico.id === estado.servicoId));

    const descricao = criarElemento("span", "opcao-servico__descricao");
    descricao.append(
      criarElemento("strong", "", servico.nome),
      criarElemento("small", "", `${servico.duracaoMinutos} minutos`)
    );
    botao.append(
      descricao,
      criarElemento("strong", "opcao-servico__preco", formatarPreco(servico.preco))
    );
    botao.addEventListener("click", () => {
      if (estado.horarioPredefinido) {
        try {
          const dadosAtuais = window.armazenamento.carregarDados();
          const profissionalAtual = dadosAtuais.profissionais.find(
            (item) => item.id === profissional.id
          );
          const servicoAtual = profissionalAtual?.servicos.find(
            (item) => item.id === servico.id
          );
          if (!profissionalAtual || !servicoAtual) {
            dadosAgendamento = dadosAtuais;
            estado.etapa = profissionalAtual ? 1 : 0;
            renderizar("A profissional ou o serviço mudou. Confira sua seleção.");
            return;
          }

          dadosAgendamento = dadosAtuais;
          estado.servicoId = servicoAtual.id;
          const horarios = window.agenda.gerarHorariosDisponiveis({
            profissional: profissionalAtual,
            servico: servicoAtual,
            data: estado.data,
            intervaloMinutos: dadosAtuais.configuracao.intervaloMinutos,
            agendamentos: dadosAtuais.agendamentos,
            bloqueios: dadosAtuais.bloqueios
          });
          if (!horarios.includes(estado.horario)) {
            estado.horarioPredefinido = false;
            estado.etapa = 3;
            renderizar(
              `Esse serviço não cabe às ${estado.horario}. Escolha um dos horários disponíveis para ${servicoAtual.nome}.`
            );
            return;
          }

          estado.horarioPredefinido = false;
          estado.etapa = 4;
          renderizar();
        } catch (erro) {
          console.error("Não foi possível atualizar a disponibilidade do horário escolhido.", erro);
          mostrarMensagem("Não foi possível conferir esse horário. Tente novamente.");
        }
        return;
      }

      estado.servicoId = servico.id;
      estado.data = "";
      estado.horario = "";
      estado.horarioPredefinido = false;
      estado.etapa = 2;
      renderizar();
    });
    secao.append(botao);
  }

  conteudoEtapa.replaceChildren(secao);
}

function renderizarEscolhaData(profissional, servico) {
  const secao = criarElemento("div", "campo-agendamento");
  secao.append(
    criarElemento(
      "p",
      "etapa-agendamento__contexto",
      `${profissional.nome} · ${servico.nome} · ${servico.duracaoMinutos} min · ${formatarPreco(servico.preco)}`
    ),
    criarElemento("h3", "etapa-agendamento__titulo", "Escolha a data")
  );

  const label = criarElemento("label", "", "Data do atendimento");
  label.htmlFor = "data-agendamento";
  const input = document.createElement("input");
  input.id = "data-agendamento";
  input.name = "data";
  input.type = "date";
  input.required = true;
  input.min = window.agenda.dataHojeLocal();
  input.value = estado.data;
  input.addEventListener("input", () => {
    estado.data = input.value;
    estado.horario = "";
  });
  secao.append(label, input);
  conteudoEtapa.replaceChildren(secao);
}

function renderizarEscolhaHorario(profissional, servico) {
  const secao = criarElemento("div", "opcoes-horarios");
  secao.append(
    criarElemento(
      "p",
      "etapa-agendamento__contexto",
      `${profissional.nome} · ${servico.nome} · ${formatarData(estado.data)}`
    ),
    criarElemento("h3", "etapa-agendamento__titulo", "Escolha um horário livre")
  );

  const horarios = window.agenda.gerarHorariosDisponiveis({
    profissional,
    servico,
    data: estado.data,
    intervaloMinutos: dadosAgendamento.configuracao.intervaloMinutos,
    agendamentos: dadosAgendamento.agendamentos,
    bloqueios: dadosAgendamento.bloqueios
  });

  if (horarios.length === 0) {
    secao.append(
      criarElemento(
        "p",
        "horarios-vazios",
        "Não há horários livres para esse serviço nesta data. Volte e escolha outra data."
      )
    );
  }

  const grade = criarElemento("div", "grade-horarios");
  for (const horario of horarios) {
    const botao = criarElemento("button", "horario-opcao", horario);
    botao.type = "button";
    botao.setAttribute("aria-pressed", String(horario === estado.horario));
    botao.addEventListener("click", () => {
      estado.horario = horario;
      estado.etapa = 4;
      renderizar();
    });
    grade.append(botao);
  }
  secao.append(grade);
  conteudoEtapa.replaceChildren(secao);
}

function renderizarDadosCliente() {
  const secao = criarElemento("form", "formulario-cliente");
  secao.addEventListener("submit", (evento) => evento.preventDefault());
  secao.append(
    criarElemento("p", "etapa-agendamento__contexto", `${formatarData(estado.data)} · ${estado.horario}`),
    criarElemento("h3", "etapa-agendamento__titulo", "Como podemos chamar você?")
  );

  const labelNome = criarElemento("label", "", "Seu nome");
  labelNome.htmlFor = "nome-cliente";
  const nome = document.createElement("input");
  nome.id = "nome-cliente";
  nome.name = "nome";
  nome.type = "text";
  nome.autocomplete = "name";
  nome.required = true;
  nome.minLength = 2;
  nome.maxLength = 80;
  nome.value = estado.nome;
  nome.addEventListener("input", () => {
    estado.nome = nome.value;
  });

  const labelTelefone = criarElemento("label", "", "Telefone com DDD");
  labelTelefone.htmlFor = "telefone-cliente";
  const telefone = document.createElement("input");
  telefone.id = "telefone-cliente";
  telefone.name = "telefone";
  telefone.type = "tel";
  telefone.inputMode = "numeric";
  telefone.autocomplete = "tel";
  telefone.placeholder = "(11) 99999-9999";
  telefone.required = true;
  telefone.value = window.telefoneCliente.formatar(estado.telefone);
  telefone.addEventListener("input", () => {
    telefone.value = window.telefoneCliente.formatar(telefone.value);
    estado.telefone = window.telefoneCliente.normalizar(telefone.value);
  });

  secao.append(labelNome, nome, labelTelefone, telefone);
  conteudoEtapa.replaceChildren(secao);
}

function resumoAgendamento() {
  const profissional = profissionalSelecionado();
  const servico = servicoSelecionado();
  const resumo = criarElemento("dl", "resumo-agendamento");
  const itens = [
    ["Profissional", profissional.nome],
    ["Serviço", servico.nome],
    ["Duração", `${servico.duracaoMinutos} minutos`],
    ["Valor", formatarPreco(servico.preco)],
    ["Data", formatarData(estado.data)],
    ["Horário", estado.horario],
    ["Nome", estado.nome.trim()],
    ["Telefone", window.telefoneCliente.formatar(estado.telefone)]
  ];

  for (const [titulo, valor] of itens) {
    const linha = criarElemento("div", "resumo-agendamento__linha");
    linha.append(
      criarElemento("dt", "", titulo),
      criarElemento("dd", "", valor)
    );
    resumo.append(linha);
  }

  return resumo;
}

function renderizarResumo() {
  const secao = criarElemento("div", "revisao-agendamento");
  secao.append(
    criarElemento("p", "etapa-agendamento__contexto", "Confira os detalhes antes de confirmar"),
    criarElemento("h3", "etapa-agendamento__titulo", "Resumo do agendamento"),
    resumoAgendamento()
  );
  conteudoEtapa.replaceChildren(secao);
}

function renderizarConfirmacao() {
  const profissional = profissionalSelecionado();
  const servico = servicoSelecionado();
  const secao = criarElemento("div", "confirmacao-agendamento");
  secao.append(
    criarElemento("span", "confirmacao-agendamento__icone", "✓"),
    criarElemento("h3", "etapa-agendamento__titulo", "Horário salvo neste navegador"),
    criarElemento(
      "p",
      "confirmacao-agendamento__texto",
      `${profissional.nome} · ${servico.nome} · ${formatarData(estado.data)} às ${estado.horario}`
    )
  );

  const enviar = criarElemento(
    "button",
    "botao botao--vinho botao--desativado",
    "WhatsApp · ilustrativo"
  );
  enviar.type = "button";
  enviar.disabled = true;
  secao.append(
    enviar,
    criarElemento(
      "p",
      "chamada-final__aviso",
      "Contato demonstrativo; nenhum link externo é aberto."
    )
  );

  const novo = criarElemento("button", "botao botao--contorno", "Fazer outro agendamento");
  novo.type = "button";
  novo.addEventListener("click", () => {
    Object.assign(estado, {
      etapa: 0,
      profissionalId: "",
      servicoId: "",
      data: "",
      horario: "",
      horarioPredefinido: false,
      nome: "",
      telefone: "",
      agendamento: null
    });
    document.querySelector("#titulo-agendamento").textContent = "Um tempinho para você?";
    renderizar();
  });

  secao.append(novo);
  conteudoEtapa.replaceChildren(secao);
}

function renderizar(aviso = "") {
  renderizarEtapas();
  const mensagem = aviso || erroCarregamento;
  mensagemEtapa.textContent = mensagem;
  mensagemEtapa.classList.toggle("mensagem-agendamento--erro", Boolean(mensagem));

  const profissional = profissionalSelecionado();
  const servico = servicoSelecionado();
  if (estado.etapa === 0) renderizarEscolhaProfissional();
  if (estado.etapa === 1 && profissional) renderizarEscolhaServico(profissional);
  if (estado.etapa === 2 && profissional && servico) renderizarEscolhaData(profissional, servico);
  if (estado.etapa === 3 && profissional && servico) renderizarEscolhaHorario(profissional, servico);
  if (estado.etapa === 4) renderizarDadosCliente();
  if (estado.etapa === 5) renderizarResumo();
  if (estado.etapa === 6) renderizarConfirmacao();

  contatoEtapa.replaceChildren(
    window.contatoDemonstrativo.criar(
      window.dadosIniciais.profissionais,
      profissional?.id || ""
    )
  );
  botaoVoltar.hidden = estado.etapa === 0 || estado.etapa === 6;
  botaoAvancar.hidden = ![2, 4, 5].includes(estado.etapa);
  botaoAvancar.textContent =
    estado.etapa === 5 ? "Confirmar horário" :
    estado.etapa === 4 ? "Revisar agendamento" :
    "Ver horários";
}

function validarDadosCliente() {
  const nome = document.querySelector("#nome-cliente").value.trim();
  estado.nome = nome;
  if (nome.length < 2) {
    mostrarMensagem("Informe seu nome para continuar.");
    document.querySelector("#nome-cliente")?.focus();
    return false;
  }
  const campoTelefone = document.querySelector("#telefone-cliente");
  estado.telefone = window.telefoneCliente.normalizar(campoTelefone.value);
  if (!window.telefoneCliente.valido(estado.telefone)) {
    mostrarMensagem("Informe um telefone com DDD e exatamente 11 dígitos.");
    campoTelefone.focus();
    return false;
  }
  return true;
}

function avancar() {
  if (estado.etapa === 2) {
    if (!estado.data) {
      mostrarMensagem("Escolha uma data para ver os horários livres.");
      return;
    }
    if (estado.data < window.agenda.dataHojeLocal()) {
      mostrarMensagem("Não é possível agendar em uma data passada.");
      return;
    }
    estado.etapa = 3;
    renderizar();
    return;
  }

  if (estado.etapa === 4) {
    if (!validarDadosCliente()) return;
    estado.etapa = 5;
    renderizar();
    return;
  }

  if (estado.etapa === 5) confirmarAgendamento();
}

function adicionarMinutos(horario, duracao) {
  const [horas, minutos] = horario.split(":").map(Number);
  const total = horas * 60 + minutos + duracao;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function confirmarAgendamento() {
  try {
    const dadosAtuais = window.armazenamento.carregarDados();
    const profissional = dadosAtuais.profissionais.find(
      (item) => item.id === estado.profissionalId
    );
    const servico = profissional?.servicos.find(
      (item) => item.id === estado.servicoId
    );
    if (!profissional || !servico) {
      dadosAgendamento = dadosAtuais;
      estado.etapa = profissional ? 1 : 0;
      renderizar("A profissional ou o serviço mudou. Confira sua seleção.");
      return;
    }

    const fim = adicionarMinutos(estado.horario, servico.duracaoMinutos);
    const horariosAtuais = window.agenda.gerarHorariosDisponiveis({
      profissional,
      servico,
      data: estado.data,
      intervaloMinutos: dadosAtuais.configuracao.intervaloMinutos,
      agendamentos: dadosAtuais.agendamentos,
      bloqueios: dadosAtuais.bloqueios
    });
    const conflito = window.agenda.verificarConflito({
      profissionalId: profissional.id,
      data: estado.data,
      inicio: estado.horario,
      fim,
      agendamentos: dadosAtuais.agendamentos,
      bloqueios: dadosAtuais.bloqueios
    });

    if (
      estado.data < window.agenda.dataHojeLocal() ||
      window.agenda.horarioEstaNoPassado(estado.data, estado.horario) ||
      !horariosAtuais.includes(estado.horario) ||
      conflito
    ) {
      dadosAgendamento = dadosAtuais;
      estado.etapa = 3;
      renderizar("Esse horário acabou de ficar indisponível. Escolha outro horário livre.");
      return;
    }

    const novoAgendamento = {
      id: `ag-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      profissionalId: profissional.id,
      servicoId: servico.id,
      servicoNome: servico.nome,
      preco: servico.preco,
      duracaoMinutos: servico.duracaoMinutos,
      data: estado.data,
      inicio: estado.horario,
      fim,
      clienteNome: estado.nome.trim(),
      clienteTelefone: window.telefoneCliente.normalizar(estado.telefone),
      status: "confirmado",
      criadoEm: new Date().toISOString()
    };
    const dadosAtualizados = {
      ...dadosAtuais,
      agendamentos: [...dadosAtuais.agendamentos, novoAgendamento]
    };

    window.armazenamento.salvarDados(dadosAtualizados);
    dadosAgendamento = dadosAtualizados;
    estado.agendamento = novoAgendamento;
    estado.etapa = 6;
    renderizar();
  } catch (erro) {
    console.error("Não foi possível salvar o agendamento no navegador.", erro);
    mostrarMensagem("Não foi possível salvar. Verifique se o armazenamento do navegador está habilitado.");
  }
}

botaoVoltar.addEventListener("click", () => {
  if (estado.etapa > 0 && estado.etapa < 6) {
    estado.etapa -= 1;
    renderizar();
  }
});
botaoAvancar.addEventListener("click", avancar);

document.addEventListener("click", (evento) => {
  const acionador = evento.target.closest("[data-agendar-profissional]");
  if (!acionador) return;

  evento.preventDefault();
  estado.profissionalId = acionador.dataset.agendarProfissional;
  estado.servicoId = "";
  estado.data = "";
  estado.horario = "";
  estado.etapa = 1;
  document.querySelector("#titulo-agendamento").textContent =
    `Agende com ${profissionalSelecionado().nome}`;
  renderizar();
  document.querySelector("#agendamento").scrollIntoView({ behavior: "smooth" });
});

window.agendamento = {
  abrirComHorario({ profissionalId, servicoId, data, horario }) {
    try {
      const dadosAtuais = window.armazenamento.carregarDados();
      const profissional = dadosAtuais.profissionais.find(
        (item) => item.id === profissionalId
      );
      const servico = profissional?.servicos.find(
        (item) => item.id === servicoId
      );
      if (!profissional || !servico) {
        mostrarMensagem("A profissional ou o serviço não está disponível para consulta.");
        document.querySelector("#agendamento").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const horarios = window.agenda.gerarHorariosDisponiveis({
        profissional,
        servico,
        data,
        intervaloMinutos: dadosAtuais.configuracao.intervaloMinutos,
        agendamentos: dadosAtuais.agendamentos,
        bloqueios: dadosAtuais.bloqueios
      });
      dadosAgendamento = dadosAtuais;
      const selecionadoContinuaLivre = horarios.includes(horario);
      Object.assign(estado, {
        profissionalId,
        servicoId: selecionadoContinuaLivre ? "" : servico.id,
        data,
        horario,
        horarioPredefinido: selecionadoContinuaLivre,
        etapa: selecionadoContinuaLivre ? 1 : 3
      });
      document.querySelector("#titulo-agendamento").textContent =
        `Agende com ${profissional.nome}`;
      renderizar(
        selecionadoContinuaLivre
          ? ""
          : `Esse horário acabou de ficar indisponível para ${servico.nome}. Escolha outro horário livre.`
      );
      document.querySelector("#agendamento").scrollIntoView({ behavior: "smooth" });
    } catch (erro) {
      console.error("Não foi possível abrir o agendamento com o horário selecionado.", erro);
      mostrarMensagem("Não foi possível carregar esse horário. Tente novamente.");
      document.querySelector("#agendamento").scrollIntoView({ behavior: "smooth" });
    }
  },
  renderizar
};

renderizar();
