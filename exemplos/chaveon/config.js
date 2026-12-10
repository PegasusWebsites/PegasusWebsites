/* ==========================================================================
   CONFIGURAÇÃO COMERCIAL — edite este arquivo para adaptar o site.
   Tudo o que muda de um chaveiro para outro fica aqui.
   Campo vazio ("" ou []) = o site mostra o aviso de demonstração
   ou esconde o item, sem quebrar o layout.

   Marcadores aceitos nos textos: {empresa}  {cidade}  {servico}
   ========================================================================== */
window.SITE_CONFIG = {

  /* Mostra os avisos "projeto demonstrativo". Use false no site real. */
  demonstracao: true,

  empresa: {
    nome: "ChaveON",
    nomeDestaque: "ON",                       // final do nome que fica em âmbar no logotipo
    descritor: "Soluções em Chaves e Segurança",
    slogan: "A chave certa, na hora certa.",
    descricao: "Soluções residenciais, automotivas e comerciais em chaves, fechaduras e controle de acesso."
  },

  contato: {
    whatsapp: "",   // só números, com DDI e DDD. Ex.: "55" + DDD + número
    telefone: "",   // como deve aparecer. Ex.: "(00) 00000-0000"
    email: ""
  },

  atendimento24h: true,   // controla o mostrador 24h e o aviso de horário no topo

  local: {
    cidade: "",                  // Ex.: "Londrina"
    uf: "",                      // Ex.: "PR"
    bairros: [],                 // Ex.: ["Centro", "Zona Sul"]
    municipios: [],              // municípios próximos atendidos
    horario: "24 horas, todos os dias",
    endereco: "",                // endereço comercial completo
    cep: "",
    mapsUrl: ""                  // link do Google Maps ("Compartilhar" > copiar link)
  },

  redes: {
    instagram: "",
    facebook: "",
    google: ""      // link do perfil da empresa no Google
  },

  /* ---------- Mensagens enviadas pelo WhatsApp ---------- */
  mensagens: {
    servico: "Olá! Conheci a {empresa} pelo site e gostaria de solicitar informações sobre o serviço de {servico}.",
    geral: "Olá! Conheci a {empresa} pelo site e gostaria de solicitar atendimento.",
    emergencia: "Olá! Preciso de um chaveiro agora. Encontrei a {empresa} pelo site.",
    orcamento: "Olá! Conheci a {empresa} pelo site e gostaria de um orçamento."
  },

  /* ---------- Serviços ----------
     "id" liga o item ao bloco do mosaico. Remova um item para escondê-lo.
     Um id novo gera um bloco extra automaticamente.
     "assunto" é o texto que entra em {servico} na mensagem do WhatsApp.      */
  servicos: [
    { id: "residencial", titulo: "Chaveiro residencial", assunto: "chaveiro residencial",
      descricao: "Serviços especializados para residências, apartamentos e condomínios.",
      imagem: "assets/images/servico-residencial.webp",
      alt: "Chave dourada com molho inserida no cilindro de uma porta residencial escura" },
    { id: "automotivo", titulo: "Chaveiro automotivo", assunto: "chaveiro automotivo",
      descricao: "Atendimento especializado para chaves e sistemas de acesso automotivo.",
      imagem: "assets/images/chave-automotiva.webp",
      alt: "Chave automotiva com controle remoto e lâmina aberta" },
    { id: "codificadas", titulo: "Chaves codificadas", assunto: "chaves codificadas",
      descricao: "Soluções para chaves automotivas eletrônicas e codificadas.",
      imagem: "assets/images/servico-chave-codificada.webp",
      alt: "Chave eletrônica de carro cercada por anéis de luz que representam o sinal" },
    { id: "digitais", titulo: "Fechaduras digitais", assunto: "fechaduras digitais",
      descricao: "Instalação e manutenção profissional de sistemas modernos de acesso.",
      imagem: "assets/images/servico-fechadura-digital.webp",
      alt: "Fechadura digital com teclado iluminado instalada em porta de madeira" },
    { id: "comercial", titulo: "Chaveiro comercial", assunto: "chaveiro comercial",
      descricao: "Soluções de acesso e segurança para estabelecimentos comerciais.",
      imagem: "assets/images/servico-comercial.webp",
      alt: "Molho de chaves pendurado na fechadura de uma porta de enrolar de loja" },
    { id: "emergencia", titulo: "Emergência 24 horas", assunto: "atendimento emergencial",
      descricao: "Atendimento para situações que exigem assistência profissional.",
      imagem: "assets/images/servico-emergencia.webp",
      alt: "Maçaneta e fechadura de uma porta iluminadas à noite" }
  ],

  /* ---------- Diferenciais (6 itens; o ícone segue a ordem) ---------- */
  diferenciais: [
    { titulo: "Atendimento especializado", texto: "Cada tipo de fechadura e de chave pede um procedimento próprio. Você explica o caso e recebe a orientação adequada a ele." },
    { titulo: "Disponibilidade 24 horas", texto: "Porta trancada não escolhe horário. O canal de contato continua aberto de noite, nos fins de semana e nos feriados." },
    { titulo: "Soluções modernas", texto: "Do cilindro tradicional à fechadura com senha e à chave automotiva codificada." },
    { titulo: "Residencial e automotivo", texto: "Casa, apartamento, condomínio ou carro: um único contato para resolver." },
    { titulo: "Compromisso com a segurança", texto: "Antes de qualquer abertura, pode ser solicitada a comprovação de que o imóvel ou o veículo é seu." },
    { titulo: "Transparência no atendimento", texto: "Você sabe o que será feito e combina as condições antes de o serviço começar." }
  ],

  /* ---------- Avaliações ----------
     Cadastre somente avaliações REAIS, copiadas do Google.
     Enquanto a lista estiver vazia, o site mostra exemplos de layout
     claramente identificados.
     Formato:
     { nome: "Nome do cliente", nota: 5, texto: "…", data: "março de 2026", link: "https://…" }
  */
  avaliacoes: [],

  /* ---------- Perguntas frequentes ---------- */
  faq: [
    { p: "Vocês atendem 24 horas?",
      r: "Sim. O atendimento funciona 24 horas por dia. Envie uma mensagem informando o local e o que aconteceu para combinar o deslocamento." },
    { p: "Realizam atendimento automotivo?",
      r: "Sim. Atendemos chaves e sistemas de acesso automotivo. Informe marca, modelo e ano do veículo para confirmarmos a solução disponível." },
    { p: "Trabalham com chaves codificadas?",
      r: "Sim. A possibilidade depende do veículo e do tipo de chave, por isso pedimos marca, modelo e ano antes de confirmar." },
    { p: "Instalam fechaduras digitais?",
      r: "Sim, com instalação e manutenção. Uma foto da porta e da fechadura atual ajuda a indicar um modelo compatível." },
    { p: "Como solicito um orçamento?",
      r: "Toque em qualquer botão de WhatsApp do site, descreva o serviço e, se puder, envie fotos. As condições são combinadas antes do atendimento." },
    { p: "Quais regiões são atendidas?",
      r: "As cidades e os bairros atendidos aparecem na seção Região de atendimento. Se o seu endereço não estiver na lista, pergunte pelo WhatsApp." },
    { p: "Quais informações preciso fornecer para solicitar atendimento?",
      r: "Seu nome, o endereço do atendimento, o tipo de serviço e uma descrição do problema. Para veículos, inclua marca, modelo e ano. Um comprovante de propriedade ou de moradia pode ser solicitado no local." }
  ],

  /* ---------- SEO ----------
     Atenção: robôs de redes sociais não executam JavaScript. Ao publicar,
     repita título, descrição, canonical e imagem também no <head> do
     index.html (veja o README).                                          */
  seo: {
    titulo: "Chaveiro 24 horas em {cidade} | {empresa}",
    tituloSemCidade: "ChaveON | Chaveiro 24 horas residencial, automotivo e comercial",
    descricao: "Chaveiro 24 horas: residencial, automotivo, chaves codificadas, comercial e fechaduras digitais. Peça atendimento pelo WhatsApp.",
    urlCanonica: "",          // Ex.: "https://www.suaempresa.com.br/"
    imagemOg: "assets/images/og-chaveon.jpg",
    indexar: false,           // true somente com dados reais (e ajuste o <head>)
    dadosEstruturados: false, // true publica o Schema.org "Locksmith" com os dados acima
    geo: { latitude: "", longitude: "" }
  },

  /* ---------- Política de privacidade (revise com apoio jurídico) ---------- */
  privacidade: [
    "Este site não possui formulários nem cadastro. A preferência de tema fica salva no seu navegador (localStorage) e a exibição da animação de abertura é lembrada apenas durante a sessão.",
    "Ao tocar em um botão de WhatsApp, você sai do site e passa a conversar pelo aplicativo, sujeito à política de privacidade do próprio WhatsApp.",
    "Os dados enviados na conversa são usados para responder ao pedido e realizar o atendimento. Para solicitar correção ou exclusão, fale com a empresa pelos canais informados no rodapé."
  ]
};
