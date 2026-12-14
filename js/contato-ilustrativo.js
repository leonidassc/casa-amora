function criarBlocoContato(profissionais, profissionalPrioritarioId = "") {
  const bloco = document.createElement("section");
  bloco.className = "contato-ilustrativo";
  bloco.setAttribute("aria-label", "Contato demonstrativo");

  const titulo = document.createElement("p");
  titulo.className = "contato-ilustrativo__titulo";
  titulo.textContent = "Alguma dúvida? Fale com a gente:";

  const botoes = document.createElement("div");
  botoes.className = "contato-ilustrativo__botoes";
  const aviso = document.createElement("p");
  aviso.className = "contato-ilustrativo__aviso";
  aviso.setAttribute("role", "status");
  aviso.setAttribute("aria-live", "polite");

  for (const profissional of profissionais) {
    const nomeCurto = profissional.nome.split(/\s+/)[0];
    const botao = document.createElement("button");
    botao.className = "contato-ilustrativo__botao";
    botao.type = "button";
    botao.textContent = `Falar com ${nomeCurto}`;
    botao.dataset.nome = profissional.nome;
    botao.dataset.numero = profissional.whatsapp || "";
    botao.setAttribute(
      "aria-pressed",
      String(profissional.id === profissionalPrioritarioId)
    );
    if (profissional.id === profissionalPrioritarioId) {
      botao.classList.add("contato-ilustrativo__botao--prioritario");
    }

    botao.addEventListener("click", () => {
      for (const outroBotao of botoes.querySelectorAll("button")) {
        const selecionado = outroBotao === botao;
        outroBotao.classList.toggle(
          "contato-ilustrativo__botao--prioritario",
          selecionado
        );
        outroBotao.setAttribute("aria-pressed", String(selecionado));
      }
      aviso.textContent = botao.dataset.numero
        ? `Contato ilustrativo: no site real, abre o WhatsApp de ${botao.dataset.nome}`
        : `Contato ilustrativo indisponível para ${botao.dataset.nome}.`;
    });
    botoes.append(botao);
  }

  bloco.append(titulo, botoes, aviso);
  return bloco;
}

window.contatoDemonstrativo = {
  criar: criarBlocoContato
};
