const CHAVE_DADOS = "sitemanicure.dados";

function copiarDadosIniciais() {
  return JSON.parse(JSON.stringify(window.dadosIniciais));
}

function normalizarDados(dadosSalvos) {
  const iniciais = copiarDadosIniciais();
  if (!dadosSalvos || typeof dadosSalvos !== "object" || Array.isArray(dadosSalvos)) {
    throw new Error("Os dados salvos da demonstração não têm um formato válido.");
  }
  if (dadosSalvos.profissionais !== undefined && !Array.isArray(dadosSalvos.profissionais)) {
    throw new Error("A lista de profissionais salva não é válida.");
  }
  if (dadosSalvos.agendamentos !== undefined && !Array.isArray(dadosSalvos.agendamentos)) {
    throw new Error("A lista de agendamentos salva não é válida.");
  }
  if (dadosSalvos.bloqueios !== undefined && !Array.isArray(dadosSalvos.bloqueios)) {
    throw new Error("A lista de pausas ou folgas salva não é válida.");
  }
  if (
    dadosSalvos.site !== undefined &&
    (!dadosSalvos.site || typeof dadosSalvos.site !== "object" || Array.isArray(dadosSalvos.site))
  ) {
    throw new Error("Os dados salvos do espaço não são válidos.");
  }
  if (
    dadosSalvos.site?.localizacao !== undefined &&
    (!dadosSalvos.site.localizacao ||
      typeof dadosSalvos.site.localizacao !== "object" ||
      Array.isArray(dadosSalvos.site.localizacao))
  ) {
    throw new Error("Os dados de localização salvos não são válidos.");
  }

  const profissionaisSalvos = dadosSalvos.profissionais || [];
  iniciais.profissionais = iniciais.profissionais.map((profissionalInicial) => {
    const salvo = profissionaisSalvos.find((item) => item.id === profissionalInicial.id);
    if (!salvo) return profissionalInicial;

    return {
      ...profissionalInicial,
      ...salvo,
      whatsapp: profissionalInicial.whatsapp,
      servicos: Array.isArray(salvo.servicos) ? salvo.servicos : profissionalInicial.servicos
    };
  });

  iniciais.agendamentos = dadosSalvos.agendamentos || [];
  iniciais.bloqueios = dadosSalvos.bloqueios || [];
  iniciais.configuracao = {
    ...iniciais.configuracao,
    ...(dadosSalvos.configuracao || {})
  };
  if (dadosSalvos.site) {
    iniciais.site = {
      ...iniciais.site,
      ...dadosSalvos.site,
      capa: {
        ...iniciais.site.capa,
        ...(dadosSalvos.site.capa || {})
      },
      historia: {
        ...iniciais.site.historia,
        ...(dadosSalvos.site.historia || {})
      },
      localizacao: {
        ...iniciais.site.localizacao,
        ...dadosSalvos.site.localizacao,
        horarios: Array.isArray(dadosSalvos.site.localizacao?.horarios)
          ? dadosSalvos.site.localizacao.horarios
          : iniciais.site.localizacao.horarios
      },
      espaco: Array.isArray(dadosSalvos.site.espaco)
        ? dadosSalvos.site.espaco
        : iniciais.site.espaco,
      higiene: Array.isArray(dadosSalvos.site.higiene)
        ? dadosSalvos.site.higiene
        : iniciais.site.higiene,
      depoimentos: Array.isArray(dadosSalvos.site.depoimentos)
        ? dadosSalvos.site.depoimentos
        : iniciais.site.depoimentos
    };
  }
  return iniciais;
}

function carregarDados() {
  const dadosSalvos = window.localStorage.getItem(CHAVE_DADOS);

  if (dadosSalvos === null) {
    const dados = copiarDadosIniciais();
    salvarDados(dados);
    return dados;
  }

  return normalizarDados(JSON.parse(dadosSalvos));
}

function salvarDados(dados) {
  window.localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
}

function restaurarDadosIniciais() {
  const dados = copiarDadosIniciais();
  salvarDados(dados);
  return dados;
}

window.armazenamento = {
  carregarDados,
  salvarDados,
  restaurarDadosIniciais
};
