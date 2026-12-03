# Configuração da busca alternativa

O Pegasus Hub continua consultando primeiro a fonte atual. Se ela falhar ou não encontrar empresas, o site tenta o fallback CNPJá pelo Netlify. A chave da API fica somente no servidor.

## Variáveis no Netlify

Abra **Site configuration → Environment variables** e configure:

- `CNPJA_API_KEY`: chave da API CNPJá.
- `FIREBASE_API_KEY`: chave Web do Firebase deste projeto, usada para validar a sessão.
- `PEGASUS_AUTHORIZED_UIDS`: UIDs Firebase autorizados, separados por vírgula.
- `PEGASUS_APP_ORIGIN`: origem exata do site, por exemplo `https://pegasushub.netlify.app`. Se usar mais de um domínio, use `PEGASUS_ALLOWED_ORIGINS` com as origens separadas por vírgula.

Salve as variáveis e publique um novo deploy no Netlify. O site estático sozinho não executa a função; esse fallback depende de hospedagem no Netlify.

## Publicar as regras do Firestore

O arquivo `firestore.rules` foi atualizado para aceitar os campos do funil e as reuniões. No Firebase Console, abra **Firestore Database → Rules**, cole o conteúdo desse arquivo e clique em **Publish**. Sem essa atualização, salvar resultados do funil ou reuniões pode retornar “Missing or insufficient permissions”.

## Cuidado com a credencial

Não coloque a chave CNPJá em `js/prospecting-config.js`, em HTML ou em repositório. Cadastre a chave nas variáveis privadas do Netlify. Os termos atuais do fornecedor limitam a plataforma a pessoas maiores de 18 anos; peça ao responsável adulto pela conta/empresa para obter e configurar a credencial. O uso de dados de contato deve respeitar a base legal e as regras aplicáveis.

## Fonte de dados

O fallback consulta empresas ativas por município do IBGE, limita a resposta a 40 registros por chamada e aplica CNAE quando há um mapeamento direto para o segmento escolhido. Segmentos genéricos podem retornar empresas de atividades variadas. O provedor não fornece coordenadas nesta integração; o botão de mapa pesquisa o nome e o endereço no Google Maps. Consulte a [documentação oficial da pesquisa](https://cnpja.com/docs/api/cnpj-search) e os [termos de uso do CNPJá](https://cnpja.com/legal/terms).
