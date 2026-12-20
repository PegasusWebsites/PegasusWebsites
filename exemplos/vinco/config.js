/* VINCO Estética Automotiva — configuração pública do site.
   Tudo o que depende de uma empresa real fica aqui. */
window.VINCO_CONFIG = {
  /* true  = demonstração: "Pedir avaliação" abre uma prévia local, sem envio.
     false = produção: a prévia ganha o botão "Abrir no WhatsApp" (exige número válido abaixo). */
  demo: true,

  /* Número do WhatsApp com código do país e DDD, só dígitos (ex.: "5544999999999").
     Deixe vazio enquanto não houver número confirmado. */
  whatsapp: { number: "" },

  /* Mensagens preparadas. O assunto só é vinculado quando a pessoa escolhe um serviço. */
  messages: {
    geral: {
      label: "Geral (sem assunto definido)",
      text: "Olá, VINCO! Quero avaliar meu carro. Posso enviar algumas fotos e explicar o que está me incomodando?"
    },
    lavagem: {
      label: "Lavagem detalhada",
      text: "Olá, VINCO! Queria uma lavagem mais cuidadosa nas rodas e nas frestas. Posso mandar fotos para pedir uma avaliação?"
    },
    polimento: {
      label: "Polimento técnico",
      text: "Olá, VINCO! Percebi marcas na pintura quando o carro fica no sol. Posso mandar fotos para vocês avaliarem se o polimento é indicado?"
    },
    vitrificacao: {
      label: "Vitrificação",
      text: "Olá, VINCO! Quero proteger a pintura do meu carro. Como vocês avaliam se ele precisa de algum preparo antes da vitrificação?"
    },
    higienizacao: {
      label: "Higienização interna",
      text: "Olá, VINCO! Quero avaliar a limpeza do interior do meu carro. Posso enviar fotos das áreas que precisam de cuidado?"
    }
  }
};
