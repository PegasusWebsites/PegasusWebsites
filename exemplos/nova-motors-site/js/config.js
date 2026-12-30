/* NOVA Motors: configuração do site.
   Depois de mudar "endereco" ou "indexar", rode: node scripts/gerar.mjs
   As outras opções valem assim que o arquivo é salvo. */
globalThis.NOVA_CONFIG = {
  // Endereço público do site, sem barra no final. O final .example é reservado e não existe na internet.
  endereco: 'https://novamotors.example',

  // false = os buscadores são orientados a não listar o site. Mantenha assim enquanto ele for demonstrativo.
  indexar: false,

  // WhatsApp só com números, com país e DDD. Exemplo de formato: 5543999999999
  // Vazio = o site mostra "WhatsApp: configuração pendente" e não cria link nenhum.
  whatsapp: '',
  whatsappMensagem: 'Olá! Quero falar com um consultor da NOVA Motors.',

  // Endereço do serviço que recebe o formulário (POST com JSON; sucesso = resposta 2xx).
  // Vazio = o site valida os campos e avisa que nada foi enviado.
  envioFormulario: ''
};
