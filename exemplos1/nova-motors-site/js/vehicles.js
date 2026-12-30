/* NOVA Motors: catálogo demonstrativo. Todos os dados são fictícios.
   Depois de mudar qualquer dado, rode: node scripts/gerar.mjs

   gesto   nome da animação própria do carro (js/motion.js)
   lado    para onde o carro aponta na foto principal: "esq" ou "dir"
   fotos   "recorte" é o carro sem fundo, "foto" ocupa a tela inteira */
globalThis.NOVA_VEICULOS = [
  {
    id: 'civic', slug: 'honda-civic-touring-2022',
    marca: 'Honda', modelo: 'Civic', versao: 'Touring', ano: 2022, km: 38000,
    motor: '1.5 Turbo', cambio: 'CVT', combustivel: 'Gasolina', preco: 139900, tipo: 'Sedã', artigo: 'o',
    gesto: 'chegada', lado: 'esq',
    descricao: 'Sedã de linha baixa, com motor 1.5 turbo e câmbio CVT. Uma opção para quem passa bastante tempo ao volante, na cidade ou na estrada.',
    fotos: [
      { nome: 'frente', tipo: 'recorte', legenda: 'Frente', alt: 'Honda Civic Touring prata em estúdio escuro, visto de frente em três quartos' },
      { nome: 'traseira', tipo: 'recorte', legenda: 'Traseira', alt: 'Honda Civic Touring escuro em estúdio, visto de trás em três quartos, com as lanternas vermelhas', nota: 'A foto da traseira é de outra unidade, em cor escura.' },
      { nome: 'farol', tipo: 'foto', legenda: 'Detalhe do farol', alt: 'Farol dianteiro do Honda Civic Touring visto de perto' },
      { nome: 'roda', tipo: 'foto', legenda: 'Detalhe da roda', alt: 'Roda dianteira do Honda Civic Touring vista de perto' }
    ]
  },
  {
    id: 'corolla', slug: 'toyota-corolla-xei-2021',
    marca: 'Toyota', modelo: 'Corolla', versao: 'XEi', ano: 2021, km: 45000,
    motor: '2.0', cambio: 'CVT', combustivel: 'Flex', preco: 119900, tipo: 'Sedã', artigo: 'o',
    gesto: 'estudio', lado: 'esq',
    descricao: 'O Corolla XEi combina motor 2.0 flex e câmbio CVT em um sedã espaçoso. Serve bem à rotina da família e às viagens longas.',
    fotos: [
      { nome: 'frente', tipo: 'recorte', legenda: 'Frente', alt: 'Toyota Corolla XEi prata em estúdio escuro, visto de frente em três quartos' },
      { nome: 'lateral', tipo: 'recorte', legenda: 'Lateral', alt: 'Toyota Corolla XEi branco em estúdio escuro, visto de lado', nota: 'A foto lateral é de outra unidade, em branco.' },
      { nome: 'traseira', tipo: 'recorte', legenda: 'Traseira', alt: 'Toyota Corolla visto de trás em três quartos, com as lanternas vermelhas', nota: 'A foto da traseira é da versão Altis, da mesma geração.' },
      { nome: 'farol', tipo: 'foto', legenda: 'Detalhe do farol', alt: 'Farol dianteiro do Toyota Corolla XEi visto de perto' }
    ]
  },
  {
    id: 'golf', slug: 'volkswagen-golf-highline-2019',
    marca: 'Volkswagen', modelo: 'Golf', versao: 'Highline', ano: 2019, km: 52000,
    motor: '1.4 TSI', cambio: 'Automático', combustivel: 'Flex', preco: 109900, tipo: 'Hatch', artigo: 'o',
    gesto: 'assinatura', lado: 'esq',
    descricao: 'Hatch médio com motor 1.4 TSI e câmbio automático. Cabe na rotina da cidade e tem fôlego para a estrada.',
    fotos: [
      { nome: 'frente', tipo: 'recorte', legenda: 'Frente', alt: 'Volkswagen Golf Highline prata em estúdio escuro, visto de frente em três quartos', nota: 'As fotos são de carros com volante à direita.' },
      { nome: 'traseira', tipo: 'recorte', legenda: 'Traseira', alt: 'Volkswagen Golf Highline branco em estúdio, visto de trás em três quartos, com as lanternas vermelhas', nota: 'A foto da traseira é de outra unidade, em branco.' },
      { nome: 'farol', tipo: 'foto', legenda: 'Detalhe do farol', alt: 'Farol dianteiro do Volkswagen Golf Highline visto de perto' },
      { nome: 'lanterna', tipo: 'foto', legenda: 'Detalhe da lanterna', alt: 'Lanterna traseira do Volkswagen Golf Highline vista de perto' }
    ]
  },
  {
    id: 'onix', slug: 'chevrolet-onix-premier-2023',
    marca: 'Chevrolet', modelo: 'Onix', versao: 'Premier', ano: 2023, km: 25000,
    motor: '1.0 Turbo', cambio: 'Automático', combustivel: 'Flex', preco: 94900, tipo: 'Hatch', artigo: 'o',
    gesto: 'arrancada', lado: 'dir',
    descricao: 'Hatch compacto com motor 1.0 turbo flex e câmbio automático. Fácil de manobrar e de estacionar no dia a dia.',
    fotos: [
      { nome: 'lateral', tipo: 'recorte', legenda: 'Lateral', alt: 'Chevrolet Onix Premier branco em estúdio escuro, visto de lado' },
      { nome: 'farol', tipo: 'foto', legenda: 'Detalhe do farol', alt: 'Farol dianteiro do Chevrolet Onix Premier visto de perto' },
      { nome: 'roda', tipo: 'foto', legenda: 'Detalhe da roda', alt: 'Roda dianteira do Chevrolet Onix Premier vista de perto' },
      { nome: 'lanterna', tipo: 'foto', legenda: 'Detalhe da lanterna', alt: 'Lanterna traseira do Chevrolet Onix Premier vista de perto' }
    ]
  },
  {
    id: 'compass', slug: 'jeep-compass-limited-2022',
    marca: 'Jeep', modelo: 'Compass', versao: 'Limited', ano: 2022, km: 41000,
    motor: '1.3 Turbo', cambio: 'Automático', combustivel: 'Flex', preco: 139900, tipo: 'SUV', artigo: 'o',
    gesto: 'farois', lado: 'esq',
    descricao: 'SUV com motor 1.3 turbo flex e câmbio automático. Posição de dirigir mais alta e espaço para a família e a bagagem.',
    fotos: [
      { nome: 'frente', tipo: 'recorte', legenda: 'Frente', alt: 'Jeep Compass prata em estúdio escuro, visto de frente em três quartos', nota: 'As fotos são de um Compass europeu, com a mesma carroceria reestilizada de 2022 e acabamento S.' },
      { nome: 'traseira', tipo: 'recorte', legenda: 'Traseira', alt: 'Jeep Compass prata em estúdio escuro, visto de trás em três quartos' },
      { nome: 'interior', tipo: 'foto', legenda: 'Interior', alt: 'Interior do Jeep Compass, com volante, painel e central multimídia', nota: 'O interior é de outra unidade, vendida nos Estados Unidos.' },
      { nome: 'farol', tipo: 'foto', legenda: 'Detalhe do farol', alt: 'Farol dianteiro do Jeep Compass visto de perto' }
    ]
  },
  {
    id: 'hb20', slug: 'hyundai-hb20-platinum-2023',
    marca: 'Hyundai', modelo: 'HB20', versao: 'Platinum', ano: 2023, km: 19000,
    motor: '1.0 Turbo', cambio: 'Automático', combustivel: 'Flex', preco: 89900, tipo: 'Hatch', artigo: 'o',
    gesto: 'traco', lado: 'esq',
    descricao: 'O HB20 Platinum junta motor turbo e câmbio automático em um hatch fácil de estacionar. É uma opção para quem roda bastante na cidade e também pega estrada.',
    fotos: [
      { nome: 'frente', tipo: 'recorte', legenda: 'Frente', alt: 'Hyundai HB20 Platinum cinza em estúdio escuro, visto de frente em três quartos', nota: 'As fotos são da versão Platinum Plus.' },
      { nome: 'traseira', tipo: 'recorte', legenda: 'Traseira', alt: 'Hyundai HB20 Platinum cinza em estúdio, visto de trás em três quartos, com a lanterna vermelha de ponta a ponta' },
      { nome: 'interior', tipo: 'foto', legenda: 'Interior', alt: 'Interior do Hyundai HB20 Platinum, com volante, painel digital e central multimídia' },
      { nome: 'farol', tipo: 'foto', legenda: 'Detalhe da frente', alt: 'Farol e grade do Hyundai HB20 Platinum vistos de perto' }
    ]
  }
];
