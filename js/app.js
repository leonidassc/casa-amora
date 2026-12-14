const dadosIniciais = window.dadosIniciais;

function formatarPreco(preco) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(preco);
}

const marca = document.querySelector(".marca");
const imagemCapa = document.querySelector("#imagem-capa");
const visualizador = document.querySelector("#visualizador");
const imagemAmpliada = document.querySelector("#imagem-ampliada");
const creditoImagem = document.querySelector("#credito-imagem");

function elemento(tag, classe, texto) {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto !== undefined) node.textContent = texto;
  return node;
}

function imagemComAmpliacao(imagem, classe, legenda) {
  const botao = elemento("button", classe);
  botao.type = "button";
  botao.setAttribute("aria-label", `Ampliar imagem: ${legenda || imagem.alt}`);

  const img = document.createElement("img");
  img.src = imagem.imagem;
  img.alt = imagem.alt;
  img.loading = "lazy";
  botao.append(img);

  if (legenda) {
    botao.append(elemento("span", "galeria__legenda", legenda));
  }

  botao.addEventListener("click", () => {
    imagemAmpliada.src = imagem.imagem;
    imagemAmpliada.alt = imagem.alt;
    creditoImagem.textContent = imagem.credito
      ? `Imagem ilustrativa · ${imagem.credito}`
      : "Imagem ilustrativa";
    visualizador.showModal();
  });

  return botao;
}

function renderizarGaleria(destino, imagens) {
  destino.replaceChildren(
    ...imagens.map((imagem) =>
      imagemComAmpliacao(imagem, "galeria__item", imagem.legenda)
    )
  );
}

function renderizarProfissional(profissional) {
  const cartao = elemento("article", "cartao-profissional");
  const foto = elemento("div", "cartao-profissional__foto");
  const portrait = document.createElement("img");
  portrait.src = profissional.foto;
  portrait.alt = profissional.fotoAlt;
  portrait.loading = "lazy";
  foto.append(portrait, elemento("span", "nota-foto", "Foto ilustrativa"));

  const corpo = elemento("div", "cartao-profissional__corpo");
  corpo.append(
    elemento("h3", "", profissional.nome),
    elemento("span", "cartao-profissional__papel", profissional.papel),
    elemento("p", "", profissional.apresentacao),
    elemento(
      "div",
      "cartao-profissional__especialidade",
      `Especialidade · ${profissional.especialidade}`
    )
  );

  const redes = elemento("div", "cartao-profissional__redes");
  redes.append(elemento("span", "", "Instagram"));
  const instagram = elemento(
    "span",
    "link-instagram",
    profissional.instagram || "A configurar"
  );
  if (!profissional.instagram) instagram.setAttribute("aria-disabled", "true");
  redes.append(instagram);
  corpo.append(redes);

  const trabalho = profissional.galeria[0];
  if (trabalho) {
    const miniatura = imagemComAmpliacao(
      trabalho,
      "cartao-profissional__trabalho",
      ""
    );
    miniatura.append(elemento("span", "", "Ver trabalho ilustrativo"));
    corpo.append(miniatura);
  }

  const acoes = elemento("div", "cartao-profissional__acoes");
  const agendar = elemento("a", "botao botao--vinho", "Agendar com ela");
  agendar.href = "#agendamento";
  agendar.dataset.agendarProfissional = profissional.id;
  const horarios = elemento("a", "botao botao--contorno", "Ver horários");
  horarios.href = "#horarios-livres";
  horarios.dataset.consultarProfissional = profissional.id;
  acoes.append(agendar, horarios);
  corpo.append(acoes);
  cartao.append(foto, corpo);
  return cartao;
}

function renderizarServicos(profissionais) {
  const lista = document.querySelector("#lista-servicos");
  lista.replaceChildren(
    ...profissionais.map((profissional) => {
      const cartao = elemento("article", "cartao-servicos");
      cartao.append(elemento("h3", "", profissional.nome));
      for (const servico of profissional.servicos) {
        const linha = elemento("div", "cartao-servicos__item");
        linha.append(
          elemento("span", "", servico.nome),
          elemento("strong", "", formatarPreco(servico.preco)),
          elemento("small", "", `${servico.duracaoMinutos} minutos`)
        );
        cartao.append(linha);
      }
      return cartao;
    })
  );
}

function renderizarDepoimentos(depoimentos) {
  const lista = document.querySelector("#lista-depoimentos");
  lista.replaceChildren(
    ...depoimentos.map((depoimento) => {
      const cartao = elemento("article", "depoimento");
      cartao.append(elemento("span", "depoimento__aspas", "“"));
      cartao.append(elemento("blockquote", "", depoimento.texto));
      const autora = elemento("div", "depoimento__autora", depoimento.autora);
      autora.append(elemento("small", "", depoimento.observacao));
      cartao.append(autora);
      return cartao;
    })
  );
}

function renderizarContato(localizacao) {
  document.querySelector("#endereco-estudio").textContent =
    `${localizacao.endereco} · ${localizacao.cidade}`;
  document.querySelector("#cidade-estudio").textContent = localizacao.cidade;
  document.querySelector("#horarios-estudio").replaceChildren(
    ...localizacao.horarios.map((horario) => elemento("li", "", horario))
  );
}

function ativarAnimacoes() {
  const secoes = document.querySelectorAll("[data-revelar]");
  if (!("IntersectionObserver" in window)) {
    secoes.forEach((secao) => secao.classList.add("visivel"));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas, observer) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          observer.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  secoes.forEach((secao) => observador.observe(secao));
}

function inicializarPagina() {
  let dadosDaPagina;
  try {
    dadosDaPagina = window.armazenamento.carregarDados();
  } catch (erro) {
    console.error("Não foi possível carregar as alterações locais do site.", erro);
    dadosDaPagina = dadosIniciais;
  }
  const site = dadosDaPagina.site;
  const nomesMarca = document.querySelectorAll(".marca__nome");
  nomesMarca.forEach((nomeMarca) => {
    nomeMarca.replaceChildren(
      document.createTextNode(site.nome.toLowerCase()),
      elemento("span", "marca__ponto", ".")
    );
  });
  imagemCapa.src = site.capa.imagem;
  imagemCapa.alt = site.capa.alt;
  document.querySelector("#assinatura-capa").textContent = site.assinatura;
  const imagemHistoria = document.querySelector("#imagem-historia");
  imagemHistoria.src = site.historia.imagem;
  imagemHistoria.alt = site.historia.imagemAlt;
  document.querySelector("#texto-historia").textContent = site.historia.texto;
  document.querySelector("#texto-cuidado").textContent = site.textoHigiene;

  renderizarGaleria(
    document.querySelector("#galeria-espaco"),
    site.espaco
  );
  renderizarGaleria(
    document.querySelector("#galeria-cuidado"),
    site.higiene
  );

  const profissionais = dadosDaPagina.profissionais;
  const listaProfissionais = document.querySelector("#lista-profissionais");
  listaProfissionais.replaceChildren(...profissionais.map(renderizarProfissional));
  document.querySelector("#contato-profissionais").replaceChildren(
    window.contatoDemonstrativo.criar(dadosIniciais.profissionais)
  );
  renderizarServicos(profissionais);
  renderizarDepoimentos(site.depoimentos);
  renderizarContato(site.localizacao);

  document.querySelector(".visualizador__fechar").addEventListener("click", () => {
    visualizador.close();
  });
  visualizador.addEventListener("click", (evento) => {
    if (evento.target === visualizador) visualizador.close();
  });

  ativarAnimacoes();
}

inicializarPagina();
