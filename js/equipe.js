const PERFIL_DEMONSTRACAO = {
  usuario: "lia",
  profissionalId: "prof-lia",
  nome: "Lia Martins",
  papel: "Proprietária",
  proprietaria: true
};
const CHAVE_SESSAO_EQUIPE = "sitemanicure.equipe";
const DIAS_SEMANA = [
  ["1", "Segunda-feira"],
  ["2", "Terça-feira"],
  ["3", "Quarta-feira"],
  ["4", "Quinta-feira"],
  ["5", "Sexta-feira"],
  ["6", "Sábado"],
  ["0", "Domingo"]
];
const acesso = document.querySelector("#acesso-equipe");
const painel = document.querySelector("#painel-equipe");
const formularioLogin = document.querySelector("#form-login");
const mensagemLogin = document.querySelector("#mensagem-login");
const mensagemPainel = document.querySelector("#mensagem-painel");
const seletorAgenda = document.querySelector("#profissional-agenda");
const dataAgenda = document.querySelector("#data-agenda");
const dataAgendamentoManual = document.querySelector("#data-agendamento-manual");
const dataBloqueio = document.querySelector("#data-bloqueio");
const gradeAgenda = document.querySelector("#grade-agenda-equipe");
const listaAgendamentos = document.querySelector("#lista-agendamentos-agenda");
const listaPausas = document.querySelector("#lista-pausas-agenda");
const formularioAgendamento = document.querySelector("#form-agendamento-manual");
const formularioBloqueio = document.querySelector("#form-bloqueio-manual");
const formularioHorarios = document.querySelector("#form-horarios-trabalho");
const editorHorarios = document.querySelector("#editor-horarios-trabalho");
const seletorDiaExpediente = document.querySelector("#dia-semana-expediente");
const seletorServico = document.querySelector("#servico-manual");
const campoFimPrevisto = document.querySelector("#fim-previsto");
const campoTelefoneManual = document.querySelector("#telefone-cliente-manual");
const formularioServicos = document.querySelector("#form-servicos");
const seletorProfissionalServicos = document.querySelector("#profissional-servicos");
const listaServicosEdicao = document.querySelector("#lista-servicos-edicao");
const formularioEspaco = document.querySelector("#form-dados-espaco");
const formularioPermissoes = document.querySelector("#form-permissoes");
const popupConfirmacao = document.querySelector("#popup-confirmacao");
const popupTitulo = document.querySelector("#popup-titulo");
const popupMensagem = document.querySelector("#popup-mensagem");
const popupConfirmar = document.querySelector("#popup-confirmar");
const popupCancelar = document.querySelector("#popup-cancelar");
let usuarioAtual = null;
let dadosPainel = null;
let agendamentoEmEdicaoId = "";
let abaAtual = "agenda";
let profissionalEditorHorarioId = "";
let acaoPendentePopup = null;
const rascunhosHorario = new Map();

function abrirPopupConfirmacao({ titulo, mensagem, textoConfirmar = "Confirmar", aoConfirmar }) {
  acaoPendentePopup = aoConfirmar;
  popupTitulo.textContent = titulo;
  popupMensagem.textContent = mensagem;
  popupConfirmar.textContent = textoConfirmar;
  popupConfirmacao.classList.remove("popup-confirmacao--aberto");
  if (typeof popupConfirmacao.showModal === "function") {
    popupConfirmacao.showModal();
  } else {
    popupConfirmacao.setAttribute("open", "");
  }
  requestAnimationFrame(() => {
    popupConfirmacao.classList.add("popup-confirmacao--aberto");
  });
}

function fecharPopupConfirmacao(callbackPosFechar = null) {
  acaoPendentePopup = null;
  popupConfirmacao.classList.remove("popup-confirmacao--aberto");
  window.setTimeout(() => {
    if (typeof popupConfirmacao.close === "function") {
      if (popupConfirmacao.open) popupConfirmacao.close();
    } else {
      popupConfirmacao.removeAttribute("open");
    }
    if (typeof callbackPosFechar === "function") callbackPosFechar();
  }, 200);
}

popupCancelar.addEventListener("click", () => fecharPopupConfirmacao());
popupConfirmar.addEventListener("click", () => {
  const callback = acaoPendentePopup;
  fecharPopupConfirmacao(callback);
});
popupConfirmacao.addEventListener("click", (evento) => {
  if (evento.target === popupConfirmacao) fecharPopupConfirmacao();
});

function criarElemento(tag, classe = "", texto = "") {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto) node.textContent = texto;
  return node;
}

function mostrarMensagem(destino, texto, tipo = "erro") {
  destino.textContent = texto;
  destino.classList.toggle("mensagem-painel--sucesso", tipo === "sucesso");
}

function mostrarResultadoPainel(texto, tipo = "erro") {
  mostrarMensagem(mensagemPainel, texto, tipo);
  mensagemPainel.scrollIntoView({ behavior: "smooth", block: "center" });
}

function carregarDados() {
  return window.armazenamento.carregarDados();
}

function proprietariaAtual() {
  return Boolean(usuarioAtual && usuarioAtual.proprietaria);
}

function profissionalAtualId() {
  return usuarioAtual?.profissionalId || "";
}

function podeEditarAgenda(profissionalId) {
  if (!usuarioAtual || !profissionalId) return false;
  if (proprietariaAtual()) return true;
  const profissional = dadosPainel.profissionais.find(
    (item) => item.id === profissionalId
  );
  return profissionalId === profissionalAtualId() &&
    Boolean(profissional && profissional.podeEditarAgenda !== false);
}

function podeEditarServicos() {
  return proprietariaAtual() ||
    Boolean(dadosPainel?.configuracao?.permitirEdicaoServicosPelasFuncionarias);
}

function minutos(horario) {
  const partes = /^(\d{2}):(\d{2})$/.exec(horario || "");
  if (!partes) return null;
  const total = Number(partes[1]) * 60 + Number(partes[2]);
  return total <= 1439 ? total : null;
}

function horarioDeMinutos(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function adicionarMinutos(horario, duracao) {
  const inicio = minutos(horario);
  if (inicio === null || !Number.isInteger(duracao) || duracao <= 0) {
    throw new Error("O horário ou a duração do serviço não são válidos.");
  }
  const fim = inicio + duracao;
  if (fim > 1439) throw new Error("O atendimento ultrapassa o fim do dia.");
  return horarioDeMinutos(fim);
}

function gerarId(prefixo) {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatarPreco(preco) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(preco);
}

function atualizarOpcoesProfissionais(seletor, selecionadoId, apenasPropria = false) {
  const profissionais = apenasPropria
    ? dadosPainel.profissionais.filter(
        (item) => item.id === profissionalAtualId()
      )
    : dadosPainel.profissionais;
  seletor.replaceChildren(
    ...profissionais.map((profissional) => {
      const opcao = criarElemento("option", "", profissional.nome);
      opcao.value = profissional.id;
      return opcao;
    })
  );
  if (profissionais.some((item) => item.id === selecionadoId)) {
    seletor.value = selecionadoId;
  } else if (profissionais.length) {
    seletor.value = profissionais[0].id;
  }
}

function atualizarOpcoesServicos(profissional, selecionadoId = "") {
  seletorServico.replaceChildren(
    ...profissional.servicos.map((servico) => {
      const opcao = criarElemento(
        "option",
        "",
        `${servico.nome} · ${servico.duracaoMinutos} min · ${formatarPreco(servico.preco)}`
      );
      opcao.value = servico.id;
      return opcao;
    })
  );
  if (profissional.servicos.some((item) => item.id === selecionadoId)) {
    seletorServico.value = selecionadoId;
  }
}

function configurarVisibilidadeAbas() {
  const abas = document.querySelectorAll(".aba-painel");
  const servicosVisiveis = podeEditarServicos();
  for (const aba of abas) {
    const nomeAba = aba.dataset.aba;
    aba.hidden = nomeAba !== "agenda" &&
      (nomeAba === "servicos" ? !servicosVisiveis : !proprietariaAtual());
    aba.classList.remove("aba-painel--ultima-impar");
  }
  const abasVisiveis = [...abas].filter((aba) => !aba.hidden);
  if (abasVisiveis.length % 2 === 1) {
    abasVisiveis[abasVisiveis.length - 1].classList.add("aba-painel--ultima-impar");
  }

  const abaAtualBotao = document.querySelector(`[data-aba="${abaAtual}"]`);
  if (abaAtualBotao?.hidden) trocarAba("agenda");
}

function trocarAba(nome) {
  const botao = document.querySelector(`[data-aba="${nome}"]`);
  const conteudo = document.querySelector(
    `[data-conteudo-aba="${nome}"]`
  );
  if (!botao || !conteudo || botao.hidden) {
    mostrarMensagem(mensagemPainel, "Você não tem permissão para abrir essa seção.");
    return;
  }

  abaAtual = nome;
  document.querySelectorAll(".aba-painel").forEach((item) => {
    const ativa = item.dataset.aba === nome;
    item.classList.toggle("aba-painel--ativa", ativa);
    item.setAttribute("aria-current", ativa ? "page" : "false");
  });
  document.querySelectorAll("[data-conteudo-aba]").forEach((item) => {
    const ativo = item.dataset.conteudoAba === nome;
    item.hidden = !ativo;
    item.classList.remove("conteudo-painel--visivel");
    if (ativo) {
      void item.offsetWidth;
      item.classList.add("conteudo-painel--visivel");
    }
  });
  mostrarMensagem(mensagemPainel, "");
}

function abrirPainel(usuario) {
  try {
    usuarioAtual = usuario;
    dadosPainel = carregarDados();
    acesso.hidden = true;
    painel.hidden = false;
    document.querySelector("#identidade-equipe").textContent =
      `${usuario.nome} · ${usuario.papel}`;
    preencherPainel();
    trocarAba("agenda");
  } catch (erro) {
    console.error("Não foi possível carregar os dados locais do painel.", erro);
    usuarioAtual = null;
    acesso.hidden = false;
    painel.hidden = true;
    mostrarMensagem(
      mensagemLogin,
      "Não foi possível acessar os dados locais. Verifique o navegador e tente novamente."
    );
  }
}

function preencherPainel() {
  const profissionalSelecionado = seletorAgenda.value || profissionalAtualId();
  const profissionalServicos = seletorProfissionalServicos.value ||
    (proprietariaAtual() ? profissionalSelecionado : profissionalAtualId());
  dadosPainel = carregarDados();
  atualizarOpcoesProfissionais(
    seletorAgenda,
    profissionalSelecionado || profissionalAtualId()
  );
  atualizarOpcoesProfissionais(
    seletorProfissionalServicos,
    profissionalServicos,
    !proprietariaAtual()
  );
  seletorProfissionalServicos.disabled = !proprietariaAtual();
  if (!dataAgenda.value) dataAgenda.value = window.agenda.dataHojeLocal();
  sincronizarDatasFormularios(dataAgenda.value);
  document.querySelector("#permitir-edicao-servicos").checked =
    Boolean(dadosPainel.configuracao.permitirEdicaoServicosPelasFuncionarias);
  preencherDadosEspaco();
  configurarVisibilidadeAbas();
  renderizarAgenda();
  renderizarServicos();
}

function sincronizarDatasFormularios(data) {
  dataAgendamentoManual.value = data;
  dataBloqueio.value = data;
}

function abrirSessaoSalva() {
  try {
    const salva = sessionStorage.getItem(CHAVE_SESSAO_EQUIPE);
    if (!salva) return;
    const { usuario } = JSON.parse(salva);
    const conta = usuario === PERFIL_DEMONSTRACAO.usuario
      ? PERFIL_DEMONSTRACAO
      : null;
    if (conta) abrirPainel(conta);
    else sessionStorage.removeItem(CHAVE_SESSAO_EQUIPE);
  } catch (erro) {
    console.error("Não foi possível restaurar a sessão demonstrativa.", erro);
    sessionStorage.removeItem(CHAVE_SESSAO_EQUIPE);
  }
}

/* Horários Livres: 07:00 às 22:00 de 1 em 1 hora, todos com exatamente a mesma cor */
function renderizarGradeAgenda() {
  gradeAgenda.replaceChildren();
  const horaInicialDia = 7 * 60;  // 07:00
  const horaFinalDia = 22 * 60;   // 22:00
  const passoHora = 60;           // 1 em 1 hora

  for (let atual = horaInicialDia; atual < horaFinalDia; atual += passoHora) {
    const proximo = atual + passoHora;
    const horaInicio = horarioDeMinutos(atual);
    const horaFim = horarioDeMinutos(proximo);

    const faixa = criarElemento("div", "faixa-hora-card");
    faixa.append(
      criarElemento("span", "faixa-hora-card__intervalo", `${horaInicio} – ${horaFim}`)
    );
    gradeAgenda.append(faixa);
  }
}

function renderizarEventosPrivados(profissional, data, podeVerDados) {
  listaAgendamentos.replaceChildren();
  listaPausas.replaceChildren();
  const agendamentos = dadosPainel.agendamentos
    .filter((item) =>
      item.profissionalId === profissional.id &&
      item.data === data &&
      item.status !== "cancelado" &&
      item.status !== "cancelled"
    )
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  const pausas = dadosPainel.bloqueios
    .filter((item) => item.profissionalId === profissional.id && item.data === data)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  if (!podeVerDados) {
    document.querySelector("#card-agendamentos").hidden = true;
    document.querySelector("#card-pausas").hidden = true;
    return;
  }

  document.querySelector("#card-agendamentos").hidden = false;
  document.querySelector("#card-pausas").hidden = false;
  if (!agendamentos.length) {
    listaAgendamentos.append(
      criarElemento("p", "vazio-equipe", "Nenhum agendamento nesta data.")
    );
  }
  if (!pausas.length) {
    listaPausas.append(
      criarElemento("p", "vazio-equipe", "Nenhuma pausa ou folga nesta data.")
    );
  }

  for (const agendamento of agendamentos) {
    const servico = profissional.servicos.find(
      (item) => item.id === agendamento.servicoId
    );
    const nomeServico = agendamento.servicoNome || servico?.nome || "Serviço";
    const item = criarElemento("article", "evento-agenda");
    const cabecalho = criarElemento("div", "evento-agenda__cabecalho");
    cabecalho.append(
      criarElemento("strong", "", `${agendamento.inicio} – ${agendamento.fim} · ${nomeServico}`),
      criarElemento("span", "", formatarPreco(agendamento.preco ?? servico?.preco ?? 0))
    );
    item.append(
      cabecalho,
      criarElemento(
        "p",
        "",
        `${agendamento.clienteNome || "Cliente"} · ${window.telefoneCliente.formatar(agendamento.clienteTelefone) || "Telefone não informado"}`
      )
    );
    const acoes = criarElemento("div", "evento-agenda__acoes");
    const remarcar = criarElemento("button", "botao botao--vinho", "Remarcar");
    remarcar.type = "button";
    remarcar.addEventListener("click", () => prepararRemarcacao(agendamento.id));
    const cancelar = criarElemento("button", "botao botao--vinho", "Cancelar");
    cancelar.type = "button";
    cancelar.addEventListener("click", () => cancelarAgendamento(agendamento.id));
    acoes.append(remarcar, cancelar);
    item.append(acoes);
    listaAgendamentos.append(item);
  }

  for (const pausa of pausas) {
    const item = criarElemento("article", "evento-agenda");
    item.append(
      criarElemento(
        "div",
        "evento-agenda__cabecalho",
        criarElemento("strong", "", `Intervalo: ${pausa.inicio} – ${pausa.fim}`)
      )
    );
    if (pausa.motivo) {
      item.append(criarElemento("p", "", pausa.motivo));
    }
    if (podeEditarAgenda(profissional.id)) {
      const remover = criarElemento("button", "botao botao--vinho", "Remover");
      remover.type = "button";
      remover.addEventListener("click", () => liberarBloqueio(pausa.id));
      item.append(remover);
    }
    listaPausas.append(item);
  }
}

function atualizarFimPrevisto() {
  const inicio = minutos(document.querySelector("#inicio-manual").value);
  const profissional = dadosPainel?.profissionais.find(
    (item) => item.id === seletorAgenda.value
  );
  const servico = profissional?.servicos.find(
    (item) => item.id === seletorServico.value
  );
  const duracao = servico?.duracaoMinutos;
  const horarioInicio = document.querySelector("#inicio-manual").value;
  campoFimPrevisto.min = horarioInicio;
  campoFimPrevisto.value = inicio !== null &&
    Number.isInteger(duracao) &&
    duracao > 0 &&
    inicio + duracao <= 1439
    ? adicionarMinutos(horarioInicio, duracao)
    : "";
}

function atualizarFormulariosAgenda(profissional) {
  const podeEditar = podeEditarAgenda(profissional.id);
  sincronizarDatasFormularios(dataAgenda.value);
  formularioAgendamento.hidden = !podeEditar;
  formularioBloqueio.hidden = !podeEditar;
  formularioHorarios.hidden = !podeEditar;
  document.querySelector("#visibilidade-agenda").textContent =
    podeEditar
      ? "Você pode editar esta agenda."
      : "Somente a proprietária ou a profissional responsável pode editar esta agenda. Os detalhes ficam ocultos.";

  const servicoAnterior = seletorServico.value;
  atualizarOpcoesServicos(profissional, servicoAnterior);
  if (podeEditar) renderizarEditorHorarios(profissional);
  atualizarFimPrevisto();
}

function renderizarAgenda() {
  try {
    capturarHorarioVisivel();
    dadosPainel = carregarDados();
    const profissional = dadosPainel.profissionais.find(
      (item) => item.id === seletorAgenda.value
    );
    const data = dataAgenda.value;
    if (!profissional || !data) {
      gradeAgenda.replaceChildren(
        criarElemento("p", "vazio-equipe", "Selecione uma profissional e uma data.")
      );
      return;
    }

    atualizarFormulariosAgenda(profissional);
    renderizarGradeAgenda();
    renderizarEventosPrivados(
      profissional,
      data,
      proprietariaAtual() || profissional.id === profissionalAtualId()
    );
  } catch (erro) {
    console.error("Não foi possível atualizar a agenda da equipe.", erro);
    mostrarMensagem(mensagemPainel, "Não foi possível carregar a agenda. Verifique os dados locais.");
  }
}

function renderizarEditorHorarios(profissional) {
  if (!rascunhosHorario.has(profissional.id)) {
    const rascunho = {};
    for (const [dia] of DIAS_SEMANA) {
      const intervalos = JSON.parse(
        JSON.stringify(profissional.horarios?.[dia] || [])
      );
      const primeiro = intervalos[0];
      const segundo = intervalos[1];
      rascunho[dia] = {
        original: intervalos,
        camposOriginais: {
          atende: intervalos.length > 0,
          inicio: primeiro?.inicio || "",
          fim: intervalos[intervalos.length - 1]?.fim || "",
          almocoInicio: intervalos.length > 1 ? primeiro.fim : "",
          almocoFim: intervalos.length > 1 ? segundo.inicio : ""
        },
        campos: null
      };
      rascunho[dia].campos = { ...rascunho[dia].camposOriginais };
    }
    rascunhosHorario.set(profissional.id, rascunho);
  }
  profissionalEditorHorarioId = profissional.id;
  const dia = seletorDiaExpediente.value;
  const nome = DIAS_SEMANA.find(([chave]) => chave === dia)?.[1];
  const grupo = criarElemento("div", "dia-expediente");
  grupo.dataset.dia = dia;
  const topo = criarElemento("div", "dia-expediente__topo");
  const diaRascunho = rascunhosHorario.get(profissional.id)[dia];
  const campos = diaRascunho.campos;
  const atendeLabel = criarElemento("label", "expediente-ativo");
  const atende = document.createElement("input");
  atende.type = "checkbox";
  atende.className = "expediente-ativo__controle";
  atende.checked = campos.atende;
  atendeLabel.append(atende, criarElemento("span", "", "Atendo neste dia"));
  topo.append(criarElemento("strong", "", nome), atendeLabel);

  const camposHorario = criarElemento("div", "campos-expediente");
  for (const [campo, rotulo, valor] of [
    ["inicio", "Começo", campos.inicio],
    ["fim", "Término", campos.fim],
    ["almocoInicio", "Almoço · início (opcional)", campos.almocoInicio],
    ["almocoFim", "Almoço · fim (opcional)", campos.almocoFim]
  ]) {
    const label = criarElemento("label", "campo-expediente", rotulo);
    const input = document.createElement("input");
    input.type = "time";
    input.dataset.campo = campo;
    input.value = valor;
    label.append(input);
    camposHorario.append(label);
  }
  const atualizarCamposHabilitados = () => {
    camposHorario.querySelectorAll("input").forEach((input) => {
      input.disabled = !atende.checked;
    });
  };
  atende.addEventListener("change", atualizarCamposHabilitados);
  atualizarCamposHabilitados();
  grupo.append(topo);
  if (diaRascunho.original.length > 2) {
    grupo.append(
      criarElemento("p", "nota-painel", "As pausas adicionais já salvas serão mantidas.")
    );
  }
  grupo.append(camposHorario);
  editorHorarios.replaceChildren(grupo);
}

function capturarHorarioVisivel() {
  const grupo = editorHorarios.querySelector(".dia-expediente");
  const rascunho = rascunhosHorario.get(profissionalEditorHorarioId);
  if (!grupo || !rascunho) return;

  const dia = rascunho[grupo.dataset.dia];
  dia.campos = {
    atende: grupo.querySelector(".expediente-ativo__controle").checked,
    inicio: grupo.querySelector('[data-campo="inicio"]').value,
    fim: grupo.querySelector('[data-campo="fim"]').value,
    almocoInicio: grupo.querySelector('[data-campo="almocoInicio"]').value,
    almocoFim: grupo.querySelector('[data-campo="almocoFim"]').value
  };
}

function obterHorariosEditados(profissional) {
  capturarHorarioVisivel();
  const rascunho = rascunhosHorario.get(profissional.id) || {};
  const horarios = { ...(profissional.horarios || {}) };
  for (const [dia] of DIAS_SEMANA) {
    const diaRascunho = rascunho[dia];
    if (!diaRascunho) continue;
    const { campos, camposOriginais, original } = diaRascunho;
    if (JSON.stringify(campos) === JSON.stringify(camposOriginais)) {
      horarios[dia] = JSON.parse(JSON.stringify(original));
      continue;
    }
    if (!campos.atende) {
      horarios[dia] = [];
      continue;
    }

    const inicio = minutos(campos.inicio);
    const fim = minutos(campos.fim);
    const nomeDia = DIAS_SEMANA.find(([chave]) => chave === dia)[1];
    if (inicio === null || fim === null || fim <= inicio) {
      throw new Error(`O término de ${nomeDia} precisa ser depois do começo.`);
    }

    const temAlmoco = campos.almocoInicio || campos.almocoFim;
    const pausas = original.slice(1, -1).map((intervalo, indice) => ({
      inicio: minutos(intervalo.fim),
      fim: minutos(original[indice + 2].inicio)
    }));
    if (temAlmoco) {
      const almocoInicio = minutos(campos.almocoInicio);
      const almocoFim = minutos(campos.almocoFim);
      if (
        almocoInicio === null ||
        almocoFim === null ||
        almocoFim <= almocoInicio ||
        almocoInicio < inicio ||
        almocoFim > fim
      ) {
        throw new Error(`O almoço de ${nomeDia} precisa ficar dentro do expediente.`);
      }
      pausas.push({ inicio: almocoInicio, fim: almocoFim });
    }

    pausas.sort((a, b) => a.inicio - b.inicio);
    let inicioIntervalo = inicio;
    const intervalos = [];
    for (const pausa of pausas) {
      if (
        pausa.inicio === null ||
        pausa.fim === null ||
        pausa.fim <= pausa.inicio ||
        pausa.inicio < inicioIntervalo ||
        pausa.fim > fim
      ) {
        throw new Error(`As pausas já salvas de ${nomeDia} precisam ficar dentro do expediente.`);
      }
      if (pausa.inicio > inicioIntervalo) {
        intervalos.push({
          inicio: horarioDeMinutos(inicioIntervalo),
          fim: horarioDeMinutos(pausa.inicio)
        });
      }
      inicioIntervalo = pausa.fim;
    }
    if (inicioIntervalo < fim) {
      intervalos.push({
        inicio: horarioDeMinutos(inicioIntervalo),
        fim: horarioDeMinutos(fim)
      });
    }
    horarios[dia] = intervalos;
  }
  return horarios;
}

function validarAgendamentosNoExpediente(profissional, horarios, dados) {
  const profissionalAtualizado = { ...profissional, horarios };
  for (const agendamento of dados.agendamentos) {
    if (
      agendamento.profissionalId !== profissional.id ||
      agendamento.status === "cancelado" ||
      agendamento.status === "cancelled" ||
      agendamento.data < window.agenda.dataHojeLocal() ||
      window.agenda.horarioEstaNoPassado(agendamento.data, agendamento.inicio)
    ) {
      continue;
    }

    const servicoSalvo = profissional.servicos.find(
      (item) => item.id === agendamento.servicoId
    );
    const servico = {
      duracaoMinutos: agendamento.duracaoMinutos || servicoSalvo?.duracaoMinutos
    };
    const disponiveis = window.agenda.gerarHorariosDisponiveis({
      profissional: profissionalAtualizado,
      servico,
      data: agendamento.data,
      intervaloMinutos: dados.configuracao.intervaloMinutos,
      agendamentos: dados.agendamentos.filter(
        (item) => item.id !== agendamento.id
      ),
      bloqueios: dados.bloqueios
    });
    if (!disponiveis.includes(agendamento.inicio)) {
      return false;
    }
  }
  return true;
}

function salvarDadosPainel(dados, sucesso) {
  window.armazenamento.salvarDados(dados);
  preencherPainel();
  mostrarResultadoPainel(sucesso, "sucesso");
}

function validarHorarioAgendamento({
  profissional,
  servico,
  data,
  inicio,
  fim,
  dados,
  excetoAgendamentoId = null
}) {
  const inicioMinutos = minutos(inicio);
  const fimMinutos = minutos(fim);
  if (
    inicioMinutos === null ||
    fimMinutos === null ||
    fimMinutos <= inicioMinutos
  ) {
    throw new Error("O horário de término precisa ser depois do horário de início.");
  }
  const duracaoMinutos = fimMinutos - inicioMinutos;
  if (
    data < window.agenda.dataHojeLocal() ||
    window.agenda.horarioEstaNoPassado(data, inicio)
  ) {
    throw new Error("Não é possível lançar ou remarcar em uma data ou horário passado.");
  }

  const agendamentos = dados.agendamentos.filter(
    (item) => item.id !== excetoAgendamentoId
  );
  const disponiveis = window.agenda.gerarHorariosDisponiveis({
    profissional,
    servico: { ...servico, duracaoMinutos },
    data,
    intervaloMinutos: dados.configuracao.intervaloMinutos,
    agendamentos,
    bloqueios: dados.bloqueios
  });
  const conflito = window.agenda.verificarConflito({
    profissionalId: profissional.id,
    data,
    inicio,
    fim,
    agendamentos: dados.agendamentos,
    bloqueios: dados.bloqueios,
    excetoAgendamentoId
  });
  if (!disponiveis.includes(inicio) || conflito) {
    throw new Error("Esse horário não está disponível ou conflita com outro atendimento ou pausa.");
  }
  return fim;
}

function resetarFormularioAgendamento() {
  agendamentoEmEdicaoId = "";
  formularioAgendamento.reset();
  sincronizarDatasFormularios(dataAgenda.value);
  campoTelefoneManual.setCustomValidity("");
  document.querySelector("#titulo-form-agendamento").textContent = "Adicionar agendamento";
  document.querySelector("#salvar-agendamento-manual").textContent = "Adicionar agendamento";
  document.querySelector("#cancelar-edicao-agendamento").hidden = true;
  const profissional = dadosPainel.profissionais.find(
    (item) => item.id === seletorAgenda.value
  );
  if (profissional) atualizarOpcoesServicos(profissional);
  atualizarFimPrevisto();
}

function prepararRemarcacao(id) {
  try {
    const dados = carregarDados();
    const agendamento = dados.agendamentos.find((item) => item.id === id);
    if (!agendamento || !podeEditarAgenda(agendamento.profissionalId)) {
      mostrarMensagem(mensagemPainel, "Você não pode alterar este agendamento.");
      return;
    }

    seletorAgenda.value = agendamento.profissionalId;
    dataAgenda.value = agendamento.data;
    renderizarAgenda();
    agendamentoEmEdicaoId = id;
    const profissional = dados.profissionais.find(
      (item) => item.id === agendamento.profissionalId
    );
    atualizarOpcoesServicos(profissional, agendamento.servicoId);
    document.querySelector("#inicio-manual").value = agendamento.inicio;
    document.querySelector("#nome-cliente-manual").value = agendamento.clienteNome || "";
    campoTelefoneManual.setCustomValidity("");
    campoTelefoneManual.value = window.telefoneCliente.formatar(
      agendamento.clienteTelefone
    );
    atualizarFimPrevisto();
    campoFimPrevisto.value = agendamento.fim || campoFimPrevisto.value;
    document.querySelector("#titulo-form-agendamento").textContent = "Reagendar atendimento";
    document.querySelector("#salvar-agendamento-manual").textContent = "Salvar remarcação";
    document.querySelector("#cancelar-edicao-agendamento").hidden = false;
    formularioAgendamento.classList.remove("cartao-painel--recolhido");
    const botaoRecolher = formularioAgendamento.querySelector(".botao-recolher");
    if (botaoRecolher) {
      botaoRecolher.textContent = "Diminuir";
      botaoRecolher.setAttribute("aria-expanded", "true");
    }
    formularioAgendamento.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (erro) {
    console.error("Não foi possível preparar a remarcação.", erro);
    mostrarMensagem(mensagemPainel, erro.message || "Não foi possível preparar a remarcação.");
  }
}

function cancelarAgendamento(id) {
  try {
    const dados = carregarDados();
    const agendamento = dados.agendamentos.find((item) => item.id === id);
    if (!agendamento || !podeEditarAgenda(agendamento.profissionalId)) {
      throw new Error("Você não pode cancelar este agendamento.");
    }
    agendamento.status = "cancelado";
    salvarDadosPainel(dados, "Agendamento cancelado; o horário está livre.");
  } catch (erro) {
    console.error("Não foi possível cancelar o agendamento.", erro);
    mostrarMensagem(mensagemPainel, erro.message || "Não foi possível cancelar o agendamento.");
  }
}

function liberarBloqueio(id) {
  try {
    const dados = carregarDados();
    const bloqueio = dados.bloqueios.find((item) => item.id === id);
    if (!bloqueio || !podeEditarAgenda(bloqueio.profissionalId)) {
      throw new Error("Você não pode remover esta pausa ou folga.");
    }
    dados.bloqueios = dados.bloqueios.filter((item) => item.id !== id);
    salvarDadosPainel(dados, "Pausa ou folga removida.");
  } catch (erro) {
    console.error("Não foi possível remover a pausa ou folga.", erro);
    mostrarMensagem(mensagemPainel, erro.message || "Não foi possível remover a pausa ou folga.");
  }
}

function iniciarLogin(evento) {
  evento.preventDefault();
  try {
    sessionStorage.setItem(
      CHAVE_SESSAO_EQUIPE,
      JSON.stringify({ usuario: PERFIL_DEMONSTRACAO.usuario })
    );
    formularioLogin.reset();
    mostrarMensagem(mensagemLogin, "");
    abrirPainel(PERFIL_DEMONSTRACAO);
  } catch (erro) {
    console.error("Não foi possível iniciar a sessão desta demonstração.", erro);
    mostrarMensagem(mensagemLogin, "O navegador não permitiu iniciar a sessão.");
  }
}

function sair() {
  sessionStorage.removeItem(CHAVE_SESSAO_EQUIPE);
  usuarioAtual = null;
  painel.hidden = true;
  acesso.hidden = false;
  formularioLogin.reset();
  mostrarMensagem(mensagemLogin, "Você saiu do painel.", "sucesso");
  document.querySelector("#login-usuario").focus();
}

function salvarAgendamentoManual(evento) {
  evento.preventDefault();
  try {
    const dados = carregarDados();
    const profissionalId = seletorAgenda.value;
    const profissional = dados.profissionais.find(
      (item) => item.id === profissionalId
    );
    const servico = profissional?.servicos.find(
      (item) => item.id === seletorServico.value
    );
    if (!profissional || !servico || !podeEditarAgenda(profissionalId)) {
      throw new Error("Você não pode lançar agendamentos nesta agenda.");
    }

    const nome = document.querySelector("#nome-cliente-manual").value.trim();
    const telefone = window.telefoneCliente.normalizar(campoTelefoneManual.value);
    if (nome.length < 2 || !window.telefoneCliente.valido(telefone)) {
      throw new Error("Informe um nome e um telefone com DDD e exatamente 11 dígitos.");
    }

    const agendamentoExistente = agendamentoEmEdicaoId
      ? dados.agendamentos.find((item) => item.id === agendamentoEmEdicaoId)
      : null;
    if (agendamentoEmEdicaoId &&
      (!agendamentoExistente || !podeEditarAgenda(agendamentoExistente.profissionalId))) {
      throw new Error("Este agendamento não pode mais ser alterado.");
    }
    const fim = validarHorarioAgendamento({
      profissional,
      servico,
      data: dataAgendamentoManual.value,
      inicio: document.querySelector("#inicio-manual").value,
      fim: campoFimPrevisto.value,
      dados,
      excetoAgendamentoId: agendamentoEmEdicaoId || null
    });
    const novosDados = {
      profissionalId,
      servicoId: servico.id,
      servicoNome: servico.nome,
      preco: servico.preco,
      duracaoMinutos:
        minutos(fim) - minutos(document.querySelector("#inicio-manual").value),
      data: dataAgendamentoManual.value,
      inicio: document.querySelector("#inicio-manual").value,
      fim,
      clienteNome: nome,
      clienteTelefone: telefone,
      status: "confirmado"
    };

    if (agendamentoExistente) {
      Object.assign(agendamentoExistente, novosDados, {
        alteradoEm: new Date().toISOString()
      });
    } else {
      dados.agendamentos.push({
        id: gerarId("ag"),
        ...novosDados,
        criadoEm: new Date().toISOString()
      });
    }
    agendamentoEmEdicaoId = "";
    salvarDadosPainel(
      dados,
      agendamentoExistente ? "Remarcação salva." : "Agendamento adicionado."
    );
    resetarFormularioAgendamento();
  } catch (erro) {
    console.error("Não foi possível salvar o agendamento manual.", erro);
    mostrarResultadoPainel(erro.message || "Não foi possível salvar o agendamento.");
  }
}

function intervaloDentroDoExpediente(profissional, data, inicio, fim) {
  const inicioMinutos = minutos(inicio);
  const fimMinutos = minutos(fim);
  if (inicioMinutos === null || fimMinutos === null || fimMinutos <= inicioMinutos) {
    return false;
  }
  const dia = String(new Date(`${data}T12:00:00`).getDay());
  const intervalos = profissional.horarios?.[dia] || [];
  return intervalos.some((intervalo) => {
    const inicioExpediente = minutos(intervalo.inicio);
    const fimExpediente = minutos(intervalo.fim);
    return inicioExpediente !== null &&
      fimExpediente !== null &&
      inicioMinutos >= inicioExpediente &&
      fimMinutos <= fimExpediente;
  });
}

function salvarBloqueioManual(evento) {
  evento.preventDefault();
  try {
    const dados = carregarDados();
    const profissionalId = seletorAgenda.value;
    const profissional = dados.profissionais.find(
      (item) => item.id === profissionalId
    );
    if (!profissional || !podeEditarAgenda(profissionalId)) {
      throw new Error("Você não pode fechar horários nesta agenda.");
    }

    const inicio = document.querySelector("#inicio-bloqueio").value;
    const fim = document.querySelector("#fim-bloqueio").value;
    const data = dataBloqueio.value;
    if (
      data < window.agenda.dataHojeLocal() ||
      window.agenda.horarioEstaNoPassado(data, inicio)
    ) {
      throw new Error("Não é possível fechar um horário em uma data ou horário passado.");
    }
    if (!intervaloDentroDoExpediente(profissional, data, inicio, fim)) {
      throw new Error("A pausa ou folga deve caber dentro de um intervalo de atendimento.");
    }
    if (window.agenda.verificarConflito({
      profissionalId,
      data,
      inicio,
      fim,
      agendamentos: dados.agendamentos,
      bloqueios: dados.bloqueios
    })) {
      throw new Error("A pausa ou folga conflita com outro agendamento ou pausa.");
    }

    dados.bloqueios.push({
      id: gerarId("bl"),
      profissionalId,
      data,
      inicio,
      fim,
      motivo: document.querySelector("#motivo-bloqueio").value.trim()
    });
    document.querySelector("#form-bloqueio-manual").reset();
    sincronizarDatasFormularios(dataAgenda.value);
    salvarDadosPainel(dados, "Pausa ou folga salva.");
  } catch (erro) {
    console.error("Não foi possível salvar a pausa ou folga.", erro);
    mostrarResultadoPainel(erro.message || "Não foi possível fechar esse horário.");
  }
}

function salvarHorariosTrabalho(evento) {
  evento.preventDefault();
  try {
    const dados = carregarDados();
    const profissional = dados.profissionais.find(
      (item) => item.id === seletorAgenda.value
    );
    if (!profissional || !podeEditarAgenda(profissional.id)) {
      throw new Error("Você não pode alterar estes horários de atendimento.");
    }

    const horarios = obterHorariosEditados(profissional);
    if (!validarAgendamentosNoExpediente(profissional, horarios, dados)) {
      throw new Error("A alteração tiraria um atendimento futuro do expediente. Reagende-o antes.");
    }
    profissional.horarios = horarios;
    rascunhosHorario.delete(profissional.id);
    salvarDadosPainel(dados, "Horários de atendimento atualizados.");
  } catch (erro) {
    console.error("Não foi possível salvar os horários de atendimento.", erro);
    mostrarResultadoPainel(erro.message || "Não foi possível salvar o expediente.");
  }
}

function criarEditorServico(servico = null) {
  const linha = criarElemento("div", "servico-editor");
  linha.dataset.id = servico?.id || "";
  const campos = [
    ["Nome do serviço", "nome", servico?.nome || "", "text"],
    ["Preço (R$)", "preco", servico?.preco ?? "", "number"],
    ["Duração (min)", "duracaoMinutos", servico?.duracaoMinutos ?? "", "number"]
  ];
  for (const [titulo, chave, valor, tipo] of campos) {
    const label = criarElemento("label", "", titulo);
    const input = document.createElement("input");
    input.type = tipo;
    input.dataset.campo = chave;
    input.value = valor;
    input.required = true;
    if (chave === "preco") {
      input.min = "0.01";
      input.step = "0.01";
    }
    if (chave === "duracaoMinutos") {
      input.min = "1";
      input.step = "1";
    }
    label.append(input);
    linha.append(label);
  }

  const remover = criarElemento("button", "remover-servico", "Remover");
  remover.type = "button";
  remover.addEventListener("click", () => {
    const nomeServico = linha.querySelector('[data-campo="nome"]')?.value.trim() || "este serviço";
    abrirPopupConfirmacao({
      titulo: "Remover serviço",
      mensagem: `Você tem certeza que deseja remover "${nomeServico}"?`,
      textoConfirmar: "Sim, remover",
      aoConfirmar: () => {
        linha.classList.add("servico-editor--removendo");
        window.setTimeout(() => linha.remove(), 220);
      }
    });
  });

  linha.append(remover);
  return linha;
}

function renderizarServicos() {
  listaServicosEdicao.replaceChildren();
  const profissional = dadosPainel.profissionais.find(
    (item) => item.id === seletorProfissionalServicos.value
  );
  const permitido = podeEditarServicos() &&
    profissional &&
    (proprietariaAtual() || profissional.id === profissionalAtualId());
  formularioServicos.hidden = !permitido;
  document.querySelector("#aviso-edicao-servicos").textContent =
    permitido
      ? proprietariaAtual()
        ? "A proprietária pode editar serviços e preços das três profissionais."
        : "Você pode editar somente seus próprios serviços e preços."
      : "A proprietária ainda não habilitou a edição de serviços para as manicures.";
  if (!permitido) return;
  for (const servico of profissional.servicos) {
    listaServicosEdicao.append(criarEditorServico(servico));
  }
  if (!profissional.servicos.length) {
    listaServicosEdicao.append(
      criarElemento("p", "vazio-equipe", "Nenhum serviço cadastrado.")
    );
  }
}

function salvarServicos(evento) {
  evento.preventDefault();
  try {
    const dados = carregarDados();
    const profissional = dados.profissionais.find(
      (item) => item.id === seletorProfissionalServicos.value
    );
    if (
      !profissional ||
      !podeEditarServicos() ||
      (!proprietariaAtual() && profissional.id !== profissionalAtualId())
    ) {
      throw new Error("Você não pode editar os serviços desta profissional.");
    }

    const servicos = [...listaServicosEdicao.querySelectorAll(".servico-editor")].map((linha) => {
      const valores = {};
      linha.querySelectorAll("input[data-campo]").forEach((input) => {
        valores[input.dataset.campo] = input.value.trim();
      });
      const preco = Number(valores.preco);
      const duracaoMinutos = Number(valores.duracaoMinutos);
      if (
        !valores.nome ||
        !Number.isFinite(preco) ||
        preco <= 0 ||
        !Number.isInteger(duracaoMinutos) ||
        duracaoMinutos <= 0
      ) {
        throw new Error("Informe nome, preço maior que zero e duração em minutos.");
      }
      return {
        id: linha.dataset.id || gerarId(`srv-${profissional.id}`),
        nome: valores.nome,
        preco,
        duracaoMinutos
      };
    });
    if (!servicos.length) {
      throw new Error("Mantenha pelo menos um serviço cadastrado.");
    }

    const idsNovos = new Set(servicos.map((item) => item.id));
    const removidos = profissional.servicos.filter((item) => !idsNovos.has(item.id));
    const existemReservasFuturas = dados.agendamentos.some((agendamento) =>
      agendamento.profissionalId === profissional.id &&
      agendamento.status !== "cancelado" &&
      agendamento.status !== "cancelled" &&
      agendamento.data >= window.agenda.dataHojeLocal() &&
      removidos.some((item) => item.id === agendamento.servicoId)
    );
    if (existemReservasFuturas) {
      throw new Error("Não remova um serviço usado por agendamentos futuros ativos.");
    }

    profissional.servicos = servicos;
    salvarDadosPainel(dados, "Serviços e preços atualizados.");
  } catch (erro) {
    console.error("Não foi possível salvar os serviços.", erro);
    mostrarMensagem(mensagemPainel, erro.message || "Não foi possível salvar os serviços.");
  }
}

function preencherDadosEspaco() {
  const site = dadosPainel.site;
  document.querySelector("#nome-espaco").value = site.nome || "";
  document.querySelector("#assinatura-espaco").value = site.assinatura || "";
  document.querySelector("#historia-espaco").value = site.historia.texto || "";
  document.querySelector("#texto-cuidado-espaco").value = site.textoHigiene || "";
  document.querySelector("#endereco-espaco").value = site.localizacao.endereco || "";
  document.querySelector("#cidade-espaco").value = site.localizacao.cidade || "";
  document.querySelector("#horarios-espaco").value =
    (site.localizacao.horarios || []).join("\n");
}

function salvarDadosEspaco(evento) {
  evento.preventDefault();
  try {
    const dados = carregarDados();
    const horarios = document.querySelector("#horarios-espaco").value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
    dados.site = {
      ...dados.site,
      nome: document.querySelector("#nome-espaco").value.trim(),
      assinatura: document.querySelector("#assinatura-espaco").value.trim(),
      historia: {
        ...dados.site.historia,
        texto: document.querySelector("#historia-espaco").value.trim()
      },
      textoHigiene: document.querySelector("#texto-cuidado-espaco").value.trim(),
      localizacao: {
        ...dados.site.localizacao,
        endereco: document.querySelector("#endereco-espaco").value.trim(),
        cidade: document.querySelector("#cidade-espaco").value.trim(),
        horarios
      }
    };
    if (!dados.site.nome || !dados.site.assinatura || !horarios.length) {
      throw new Error("Informe o nome, a assinatura e pelo menos um horário do espaço.");
    }
    salvarDadosPainel(dados, "Dados do espaço salvos. Atualize o site público para conferir.");
  } catch (erro) {
    console.error("Não foi possível salvar os dados do espaço.", erro);
    mostrarMensagem(mensagemPainel, erro.message || "Não foi possível salvar os dados do espaço.");
  }
}

function salvarPermissoes(evento) {
  evento.preventDefault();
  try {
    const dados = carregarDados();
    if (!proprietariaAtual()) {
      throw new Error("Somente a proprietária pode alterar permissões.");
    }
    dados.configuracao.permitirEdicaoServicosPelasFuncionarias =
      document.querySelector("#permitir-edicao-servicos").checked;
    salvarDadosPainel(dados, "Permissão atualizada.");
  } catch (erro) {
    console.error("Não foi possível salvar as permissões.", erro);
    mostrarMensagem(mensagemPainel, erro.message || "Não foi possível salvar as permissões.");
  }
}

function solicitarRestaurarDemonstracao() {
  if (!proprietariaAtual()) {
    mostrarMensagem(mensagemPainel, "Somente a proprietária pode restaurar os dados.");
    return;
  }
  abrirPopupConfirmacao({
    titulo: "Restaurar dados demonstrativos",
    mensagem: "Você tem certeza que deseja restaurar os dados demonstrativos? Agendamentos, pausas, folgas e alterações locais serão apagados.",
    textoConfirmar: "Sim, restaurar",
    aoConfirmar: () => {
      try {
        window.armazenamento.restaurarDadosIniciais();
        rascunhosHorario.clear();
        preencherPainel();
        mostrarResultadoPainel("Dados demonstrativos restaurados.", "sucesso");
      } catch (erro) {
        console.error("Não foi possível restaurar os dados demonstrativos.", erro);
        mostrarMensagem(mensagemPainel, "Não foi possível restaurar os dados demonstrativos.");
      }
    }
  });
}

function configurarControlesCards() {
  document.querySelectorAll(".botao-recolher").forEach((botao) => {
    botao.addEventListener("click", () => {
      const card = botao.closest(".cartao-painel");
      if (!card) return;
      const recolhido = card.classList.toggle("cartao-painel--recolhido");
      botao.textContent = recolhido ? "Aumentar" : "Diminuir";
      botao.setAttribute("aria-expanded", String(!recolhido));
    });
  });

  document.querySelectorAll(".botao-compactar").forEach((botao) => {
    botao.addEventListener("click", () => {
      const alvo = document.getElementById(botao.dataset.alvoCompactar);
      if (!alvo) return;
      const classeCompacta = alvo.classList.contains("grade-agenda-equipe")
        ? "grade-agenda-equipe--compacta"
        : "lista-eventos-agenda--compacta";
      const estaCompacto = alvo.classList.contains(classeCompacta);
      alvo.classList.toggle(classeCompacta, !estaCompacto);
      botao.textContent = estaCompacto ? "Compactar" : "Ver todos";
      botao.setAttribute("aria-expanded", String(estaCompacto));
    });
  });
}

formularioLogin.addEventListener("submit", iniciarLogin);
document.querySelector("#sair-equipe").addEventListener("click", sair);
document.querySelector("#cancelar-edicao-agendamento").addEventListener("click", () => {
  resetarFormularioAgendamento();
  renderizarAgenda();
});
document.querySelector("#adicionar-servico").addEventListener("click", () => {
  listaServicosEdicao.append(criarEditorServico());
});
document.querySelector("#restaurar-demonstracao").addEventListener("click", solicitarRestaurarDemonstracao);
formularioAgendamento.addEventListener("submit", salvarAgendamentoManual);
formularioBloqueio.addEventListener("submit", salvarBloqueioManual);
formularioHorarios.addEventListener("submit", salvarHorariosTrabalho);
formularioServicos.addEventListener("submit", salvarServicos);
formularioEspaco.addEventListener("submit", salvarDadosEspaco);
formularioPermissoes.addEventListener("submit", salvarPermissoes);
seletorAgenda.addEventListener("change", () => {
  capturarHorarioVisivel();
  resetarFormularioAgendamento();
  renderizarAgenda();
});
seletorDiaExpediente.addEventListener("change", () => {
  capturarHorarioVisivel();
  const profissional = dadosPainel.profissionais.find(
    (item) => item.id === seletorAgenda.value
  );
  if (profissional) renderizarEditorHorarios(profissional);
});
document.querySelector("#inicio-manual").addEventListener("input", atualizarFimPrevisto);
seletorServico.addEventListener("change", atualizarFimPrevisto);
dataAgendamentoManual.addEventListener("change", () => {
  dataAgenda.value = dataAgendamentoManual.value;
  renderizarAgenda();
});
dataBloqueio.addEventListener("change", () => {
  dataAgenda.value = dataBloqueio.value;
  renderizarAgenda();
});
campoTelefoneManual.addEventListener("input", () => {
  campoTelefoneManual.value = window.telefoneCliente.formatar(
    campoTelefoneManual.value
  );
  campoTelefoneManual.setCustomValidity("");
});
dataAgenda.addEventListener("change", renderizarAgenda);
seletorProfissionalServicos.addEventListener("change", renderizarServicos);
document.querySelectorAll(".aba-painel").forEach((botao) => {
  botao.addEventListener("click", () => trocarAba(botao.dataset.aba));
});

window.addEventListener("storage", (evento) => {
  if (evento.key !== "sitemanicure.dados" || !usuarioAtual) return;
  try {
    rascunhosHorario.clear();
    preencherPainel();
    mostrarResultadoPainel("Agenda atualizada com os dados do site.", "sucesso");
  } catch (erro) {
    console.error("Não foi possível atualizar o painel com os dados do site.", erro);
    mostrarResultadoPainel("Não foi possível atualizar a agenda. Recarregue o painel.");
  }
});

configurarControlesCards();
abrirSessaoSalva();