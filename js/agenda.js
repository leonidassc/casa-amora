function minutosDoHorario(horario) {
  const correspondencia = /^(\d{2}):(\d{2})$/.exec(horario || "");
  if (!correspondencia) return null;

  const horas = Number(correspondencia[1]);
  const minutos = Number(correspondencia[2]);
  if (horas > 23 || minutos > 59) return null;
  return horas * 60 + minutos;
}

function dataLocal(data) {
  const partes = data.split("-").map(Number);
  return new Date(partes[0], partes[1] - 1, partes[2]);
}

function dataHojeLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function horarioEstaNoPassado(data, horario, agora = new Date()) {
  const partes = data.split("-").map(Number);
  const [horas, minutos] = horario.split(":").map(Number);
  const instante = new Date(partes[0], partes[1] - 1, partes[2], horas, minutos);
  return instante <= agora;
}

function verificarConflito({
  profissionalId,
  data,
  inicio,
  fim,
  agendamentos = [],
  bloqueios = [],
  excetoAgendamentoId = null
}) {
  const inicioNovo = minutosDoHorario(inicio);
  const fimNovo = minutosDoHorario(fim);
  if (inicioNovo === null || fimNovo === null || fimNovo <= inicioNovo) return true;

  const itens = [
    ...agendamentos.filter((agendamento) =>
      agendamento.id !== excetoAgendamentoId &&
      agendamento.status !== "cancelado" &&
      agendamento.status !== "cancelled"
    ),
    ...bloqueios
  ];

  return itens.some((item) => {
    if (item.profissionalId !== profissionalId || item.data !== data) return false;
    const inicioExistente = minutosDoHorario(item.inicio);
    const fimExistente = minutosDoHorario(item.fim);
    if (inicioExistente === null || fimExistente === null || fimExistente <= inicioExistente) {
      return true;
    }

    return inicioNovo < fimExistente && inicioExistente < fimNovo;
  });
}

function gerarHorariosDisponiveis({
  profissional,
  servico,
  data,
  intervaloMinutos,
  agendamentos,
  bloqueios,
  agora = new Date()
}) {
  if (!profissional || !servico || !data || data < dataHojeLocal()) return [];
  if (!Number.isInteger(servico.duracaoMinutos) || servico.duracaoMinutos <= 0) return [];
  if (!Number.isInteger(intervaloMinutos) || intervaloMinutos <= 0) return [];

  const diaSemana = dataLocal(data).getDay();
  const intervalos = profissional.horarios[String(diaSemana)] || [];
  const horarios = new Set();

  for (const intervalo of intervalos) {
    const inicioIntervalo = minutosDoHorario(intervalo.inicio);
    const fimIntervalo = minutosDoHorario(intervalo.fim);
    if (inicioIntervalo === null || fimIntervalo === null || fimIntervalo <= inicioIntervalo) {
      continue;
    }

    for (
      let inicio = inicioIntervalo;
      inicio + servico.duracaoMinutos <= fimIntervalo;
      inicio += intervaloMinutos
    ) {
      const horaInicio = `${String(Math.floor(inicio / 60)).padStart(2, "0")}:${String(inicio % 60).padStart(2, "0")}`;
      const fim = inicio + servico.duracaoMinutos;
      const horaFim = `${String(Math.floor(fim / 60)).padStart(2, "0")}:${String(fim % 60).padStart(2, "0")}`;

      if (horarioEstaNoPassado(data, horaInicio, agora)) continue;
      if (verificarConflito({
        profissionalId: profissional.id,
        data,
        inicio: horaInicio,
        fim: horaFim,
        agendamentos,
        bloqueios
      })) {
        continue;
      }

      horarios.add(horaInicio);
    }
  }

  return [...horarios].sort();
}

window.agenda = {
  dataHojeLocal,
  horarioEstaNoPassado,
  gerarHorariosDisponiveis,
  verificarConflito
};
