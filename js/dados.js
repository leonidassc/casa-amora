window.dadosIniciais = {
  versao: 1,
  configuracao: {
    intervaloMinutos: 15,
    permitirEdicaoServicosPelasFuncionarias: false
  },
  site: {
    nome: "Casa Amora",
    assinatura: "Beleza que floresce no seu tempo.",
    capa: {
      imagem: "./assets/img/capa-atendimento.jpg",
      alt: "Atendimento de manicure em um estúdio de beleza",
      credito: "Anna Keibalo / Unsplash"
    },
    historia: {
      titulo: "Um lugar para desacelerar.",
      imagem: "./assets/img/espaco-estudio.jpg",
      imagemAlt: "Bancada com esmaltes em um estúdio de manicure",
      creditoImagem: "Or Hakim / Unsplash",
      texto:
        "A Casa Amora nasceu do desejo de transformar o cuidado com as mãos em uma pausa gostosa no meio da rotina. Começamos com uma mesa, esmaltes escolhidos a dedo e a vontade de receber cada pessoa com carinho. Hoje, seguimos crescendo sem perder esse jeito de casa: tempo, conversa e cuidado em cada detalhe."
    },
    espaco: [
      {
        imagem: "./assets/img/espaco-estudio.jpg",
        alt: "Bancada de um estúdio de manicure com esmaltes",
        legenda: "Um cantinho feito para você se sentir à vontade.",
        credito: "Or Hakim / Unsplash"
      },
      {
        imagem: "./assets/img/capa-atendimento.jpg",
        alt: "Momento de cuidado durante um atendimento de manicure",
        legenda: "Cuidado tranquilo, do começo ao fim.",
        credito: "Anna Keibalo / Unsplash"
      },
      {
        imagem: "./assets/img/trabalho-unhas.jpg",
        alt: "Mãos com unhas coloridas em destaque",
        legenda: "Pequenos detalhes que fazem o dia florescer.",
        credito: "Madeline Liu / Unsplash"
      }
    ],
    higiene: [
      {
        imagem: "./assets/img/higiene-luvas.jpg",
        alt: "Profissional usando máscara e luvas durante o atendimento",
        legenda: "Proteção individual durante o atendimento.",
        credito: "Gabriela / Unsplash"
      },
      {
        imagem: "./assets/img/higiene-atendimento.jpg",
        alt: "Atendimento de manicure com luvas",
        legenda: "Equipamentos e instrumentos de manicure.",
        credito: "Anna Keibalo / Unsplash"
      }
    ],
    textoHigiene:
      "Um cuidado que começa antes do atendimento. Esta área apresenta os equipamentos e a rotina de higienização e esterilização do espaço. Conteúdo demonstrativo: substitua pelos procedimentos reais antes de publicar.",
    depoimentos: [
      {
        texto: "Um momento só meu. Saí leve e amei o resultado.",
        autora: "Marina",
        observacao: "Exemplo demonstrativo"
      },
      {
        texto: "Adorei o carinho em cada detalhe e já quero voltar.",
        autora: "Luiza",
        observacao: "Exemplo demonstrativo"
      },
      {
        texto: "Ambiente acolhedor, atendimento cuidadoso e unhas lindas.",
        autora: "Clara",
        observacao: "Exemplo demonstrativo"
      }
    ],
    localizacao: {
      endereco: "Endereço a definir",
      cidade: "Cidade a definir",
      whatsappUrl: "",
      whatsappTexto: "WhatsApp será configurado",
      horarios: [
        "Segunda a sexta · 9h às 19h",
        "Sábado · 9h às 14h",
        "Domingo · fechado"
      ]
    }
  },
  profissionais: [
    {
      id: "prof-lia",
      nome: "Lia Martins",
      whatsapp: "5500900000001",
      papel: "Proprietária · manicure",
      proprietaria: true,
      podeEditarAgenda: true,
      foto: "./assets/img/perfil-lia.jpg",
      fotoAlt: "Retrato ilustrativo de Lia",
      apresentacao:
        "Acredita que um cuidado delicado pode mudar o ritmo do dia. Recebe cada cliente com calma e atenção.",
      especialidade: "Esmaltação em gel",
      instagram: "",
      horarios: {
        1: [{ inicio: "09:00", fim: "18:00" }],
        2: [{ inicio: "09:00", fim: "18:00" }],
        3: [{ inicio: "09:00", fim: "18:00" }],
        4: [{ inicio: "09:00", fim: "18:00" }],
        5: [{ inicio: "09:00", fim: "18:00" }],
        6: [{ inicio: "09:00", fim: "13:00" }]
      },
      servicos: [
        { id: "lia-maos", nome: "Manicure", preco: 45, duracaoMinutos: 60 },
        { id: "lia-gel", nome: "Esmaltação em gel", preco: 90, duracaoMinutos: 90 }
      ],
      galeria: [
        {
          imagem: "./assets/img/trabalho-bia.jpg",
          alt: "Exemplo ilustrativo de nail art colorida em unhas longas",
          credito: "Unsplash"
        }
      ]
    },
    {
      id: "prof-bia",
      nome: "Bia Nogueira",
      whatsapp: "5500900000002",
      papel: "Manicure",
      proprietaria: false,
      podeEditarAgenda: true,
      foto: "./assets/img/perfil-bia.jpg",
      fotoAlt: "Retrato ilustrativo de Bia",
      apresentacao:
        "Ama explorar cores e combinações. Seu atendimento tem conversa leve e um olhar atento aos detalhes.",
      especialidade: "Nail art",
      instagram: "",
      horarios: {
        1: [{ inicio: "10:00", fim: "19:00" }],
        2: [{ inicio: "10:00", fim: "19:00" }],
        3: [{ inicio: "10:00", fim: "19:00" }],
        4: [{ inicio: "10:00", fim: "19:00" }],
        5: [{ inicio: "10:00", fim: "19:00" }],
        6: [{ inicio: "09:00", fim: "14:00" }]
      },
      servicos: [
        { id: "bia-maos", nome: "Manicure", preco: 40, duracaoMinutos: 60 },
        { id: "bia-pes", nome: "Pedicure", preco: 50, duracaoMinutos: 75 }
      ],
      galeria: [
        {
          imagem: "./assets/img/trabalho-isa.jpg",
          alt: "Exemplo ilustrativo de unhas decoradas com acabamento metálico",
          credito: "Unsplash"
        }
      ]
    },
    {
      id: "prof-isa",
      nome: "Isa Carvalho",
      whatsapp: "5500900000003",
      papel: "Manicure",
      proprietaria: false,
      podeEditarAgenda: true,
      foto: "./assets/img/perfil-isa.jpg",
      fotoAlt: "Retrato ilustrativo de Isa",
      apresentacao:
        "Gosta de um acabamento cuidadoso e de encontrar o tom que combina com cada momento.",
      especialidade: "Manicure clássica",
      instagram: "",
      horarios: {
        1: [{ inicio: "09:00", fim: "17:00" }],
        2: [{ inicio: "09:00", fim: "17:00" }],
        3: [{ inicio: "09:00", fim: "17:00" }],
        4: [{ inicio: "09:00", fim: "17:00" }],
        5: [{ inicio: "09:00", fim: "17:00" }]
      },
      servicos: [
        { id: "isa-maos", nome: "Manicure", preco: 42, duracaoMinutos: 60 },
        { id: "isa-decorada", nome: "Unha decorada", preco: 65, duracaoMinutos: 90 }
      ],
      galeria: [
        {
          imagem: "./assets/img/trabalho-unhas.jpg",
          alt: "Exemplo ilustrativo de unhas decoradas",
          credito: "Madeline Liu / Unsplash"
        }
      ]
    }
  ],
  agendamentos: [],
  bloqueios: []
};
