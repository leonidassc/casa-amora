# Casa Amora — demonstração local

## Acesso à área da equipe

Abra `equipe.html` ou use o link discreto **Área da equipe** no rodapé do site.
Preencha os campos de usuário e senha com quaisquer valores não vazios. Todas
as combinações entram como Lia Martins, com acesso de proprietária. Este modo
é apenas para demonstração e não valida nem armazena os valores digitados.

Use o site e o painel na mesma origem para compartilhar o `localStorage`. Por
exemplo, abra o site em `http://127.0.0.1:8765/` e o painel em
`http://127.0.0.1:8765/equipe.html`. Não misture `file://`, `localhost`,
`127.0.0.1` ou portas diferentes: cada origem tem dados separados. O painel
aberto em outra aba atualiza a agenda quando uma cliente salva um agendamento
na mesma origem.

## Limites importantes

Este projeto é um protótipo estático: não há servidor, banco de dados ou
autenticação real. O formulário aceita qualquer usuário e senha e sempre abre
o painel como proprietária; esconder a interface antes do login não impede
alguém de inspecionar ou alterar os dados pelo navegador. `localStorage` não é
criptografado, compartilhado nem protegido por permissões de servidor.

Use somente dados fictícios. Não publique o painel com dados pessoais reais.
Para uso real, será necessário implementar autenticação no servidor,
autorização por função e persistência protegida. Os contatos de WhatsApp são
apenas ilustrativos e nenhum link é aberto.

## O que o protótipo permite testar

- Manicures: consultar todas as agendas como livre/ocupado e editar somente a
  própria agenda, horários de atendimento, bloqueios e agendamentos.
- Proprietária: consultar e editar as três agendas, serviços e preços, dados
  básicos do espaço e permissão para edição dos serviços das manicures.
- Cancelamentos liberam o horário; remarcações e lançamentos verificam conflitos
  usando a mesma função central da agenda pública.
- Telefones são digitados com máscara `(00) 00000-0000` e precisam ter 11
  dígitos, incluindo DDD.
- A opção de restauração fica na área da equipe e retorna os dados demonstrativos
  iniciais, apagando agendamentos, bloqueios e alterações locais.
