# PRD: site da autoescola

PW-DEV-DRIVING-001 · versão 1.0 · 25/12/2026 · **aprovado**

Aprovado para uma versão de demonstração com marca fictícia. Para um cliente real, as informações necessárias estão no BRIEFING.md.

## 1. O que muda neste projeto: a autoescola deixou de ser obrigatória

A Resolução Contran 1.020/2025, em vigor desde dezembro de 2025, tornou opcional o curso em autoescola na primeira habilitação. O curso teórico não tem mais carga mínima e pode ser feito de graça no app CNH do Brasil. As aulas práticas têm mínimo de 2 horas e também podem ser dadas por instrutores autônomos autorizados.

Nas categorias C, D e E a situação é outra: o curso prático de 10 horas não pode ser feito com instrutor autônomo. Se o cliente atender essas categorias, isso merece destaque próprio.

O visitante de hoje chega com uma pergunta nova: **"se não é obrigatório, por que eu pagaria uma autoescola?"** O site precisa respondê-la logo no início, com argumentos confirmados pelo cliente: carro preparado, instrutor que acompanha o aluno do começo ao fim, ajuda com o processo no Detran, prática além do mínimo.

Consequências no site:

- "Como funciona" separa o que a regra exige do que a autoescola oferece.
- O FAQ ganha a pergunta "Ainda preciso de autoescola?", respondida com honestidade.
- Nenhum texto dirá que a autoescola é obrigatória.

## 2. Objetivo e público

**Objetivo:** levar o visitante a iniciar uma conversa no WhatsApp já informando a categoria de interesse.

| Público | O que procura | O que o site entrega |
|---|---|---|
| Jovem na primeira habilitação | Entender o processo e o custo | Etapas claras e contato rápido |
| Pai, mãe ou responsável | Segurança e seriedade | Equipe, veículos, endereço, credenciamento |
| Habilitado que não dirige | Perder o medo | Aulas para habilitados, se oferecidas |
| Quem quer moto, ou categoria C, D ou E | Saber se a autoescola atende | Lista de categorias direta |

**Medição:** cliques no WhatsApp, envios do formulário, cliques em rota e telefone. As metas numéricas serão definidas após 30 dias de dados reais.

## 3. Escopo

**Entra:** página única, política de privacidade, página 404, SEO local, animação de abertura, formulário que abre o WhatsApp e documentação.

**Não entra nesta versão:** matrícula online, pagamento, área do aluno, agendamento, blog e painel de edição.

**Depois do lançamento:** uma página para cada serviço, quando houver conteúdo próprio suficiente.

## 4. Seções

| # | Seção | Conteúdo | Depende de |
|---|---|---|---|
| 1 | Cabeçalho | Logo, 5 links, botão WhatsApp | Logo, WhatsApp |
| 2 | Hero | "Sua jornada para dirigir começa aqui.", texto curto com cidade e categorias, dois botões, foto | Foto, cidade |
| 3 | Por que uma autoescola hoje | Resposta à pergunta da seção 1 | Diferenciais confirmados |
| 4 | Categorias e serviços | Só os confirmados | Briefing B |
| 5 | Como funciona | Trajeto com as etapas, regra e apoio da autoescola separados | Validação legal |
| 6 | Sobre e equipe | História, instrutores | Textos, fotos, autorizações |
| 7 | Veículos e estrutura | Fotos reais com modelo e categoria | Fotos |
| 8 | Avaliações | Só reais e autorizadas; sem elas, a seção não existe | Autorizações |
| 9 | FAQ | 9 perguntas | Briefing B |
| 10 | Onde estamos | Endereço, horários, rota | Briefing A |
| 11 | Contato | Formulário e WhatsApp | WhatsApp |
| 12 | Rodapé | CNPJ, credenciamento, redes, privacidade | Briefing D |

## 5. Direção de arte: "A Faixa"

**Ideia central.** Todo carro de autoescola brasileiro é reconhecido pela faixa amarela na lateral, que a própria norma exige (art. 128). O site adota essa faixa como assinatura: uma única linha amarela contínua, que nasce na abertura como marcação da estrada e percorre a página. Ela sublinha, conecta, conduz o trajeto das etapas e termina no botão de contato. É um símbolo que já pertence a este negócio.

**Regra de uso:** o amarelo é só da faixa e do ponto de ação ligado a ela. Se aparecer em ícones, fundos ou enfeites, perde a força.

### Cores

| Nome | Hex | Uso | Contraste |
|---|---|---|---|
| Noite | `#0B1B33` | Abertura, hero, rodapé | 15,9:1 com Refletivo |
| Azul placa | `#0B57C2` | Links, botões, painéis | 6,1:1 com Refletivo |
| Refletivo | `#F4F6F8` | Fundo claro, texto sobre escuro | |
| Asfalto | `#2B3038` | Texto sobre claro | 12,3:1 com Refletivo |
| Faixa | `#F2B705` | A linha; botão principal com texto Noite | 9,5:1 com Noite |

O amarelo sobre fundo claro tem só 1,7:1, então nunca carrega texto nem informação ali. Se o logotipo do cliente tiver outras cores, a paleta se ajusta a ele e a faixa permanece.

### Tipografia

- **Títulos:** Archivo variável. A largura muda de condensada para expandida, o que permite imitar as letras alongadas pintadas no asfalto.
- **Textos:** Overpass, desenhada a partir do alfabeto usado em placas rodoviárias.

As duas têm licença aberta (OFL) e ficarão hospedadas no próprio site.

### Composição

- **Categorias** como uma placa de orientação de rodovia: linhas largas com letra grande, destino e seta, no lugar de cards iguais.
- **Como funciona** como um trajeto visto de cima, que faz uma baliza na etapa de prática.
- **Fotos** em cortes largos e baixos, na proporção de um para-brisa, alternando os lados.

## 6. Abertura: "O nome na pista"

Duração de 1,4 segundo, em SVG, CSS e Web Animations API.

| Tempo | O que acontece |
|---|---|
| 0,00 s | Tela Noite. Duas linhas paralelas se desenham até o horizonte |
| 0,25 s | A pista corre. A faixa amarela central passa em perspectiva |
| 0,45 s | A silhueta de um carro cruza em baixa luz, com o rastro das lanternas |
| 0,70 s | O nome da autoescola surge pintado no asfalto, alongado como "PARE" |
| 1,00 s | A câmera sobe, e o nome se endireita até a proporção normal |
| 1,20 s | As linhas se abrem e viram a composição do hero |

**Regras:**

- Uma vez por sessão, com botão "Pular" visível desde o início. Toque, rolagem ou tecla também pulam.
- O hero já está carregado por baixo. Sem JavaScript, a abertura não existe e o site aparece normalmente.
- Com `prefers-reduced-motion`, a abertura não roda.
- Só `transform` e `opacity` são animados nos elementos grandes.

## 7. Movimento no restante da página

| Onde | Movimento | Função |
|---|---|---|
| Página toda | A faixa avança com a rolagem | Mostrar progresso |
| Hero | Título por linha, parallax de até 24 px na foto | Dar profundidade |
| Categorias | Linhas entram em sequência; a seta avança no foco e no hover | Indicar que é clicável |
| Como funciona | O trajeto se desenha e um marcador para em cada etapa | Explicar a ordem |
| Fotos | Máscara lateral, como um carro saindo da frente | Revelar |
| Botões | Resposta em até 150 ms | Confirmar a ação |

Cada seção terá no máximo um movimento principal. Com movimento reduzido, tudo aparece no estado final.

## 8. Regras da CNH que afetam os textos

Conferidas em 25/12/2026 no texto da Resolução Contran 1.020/2025 publicado no Diário Oficial. Não encontrei alteração posterior, mas a busca não garante que ela não exista.

### Confirmado na norma

| Tema | Regra | Artigo |
|---|---|---|
| Etapas da primeira habilitação | Requerimento, curso teórico, Renach e biometria, avaliação psicológica, exame físico e mental, exame teórico, aulas práticas, exame de direção, Permissão, CNH | 12 |
| Requisitos do candidato | Ser penalmente imputável, saber ler e escrever, ter documento de identificação e CPF | 17 |
| Prazo do processo | Fica aberto por tempo indeterminado | 13, § 1º |
| Curso teórico | Sem carga mínima; o candidato escolhe onde fazer | 20 e 21 |
| Exame teórico | 30 questões, mínimo de 20 acertos | 33 e 34 |
| Reprovação no exame teórico ou no de direção | Sem limite de tentativas; a segunda pode ser feita sem taxa adicional | 34 e 47 |
| Aulas práticas, A ou B | Obrigatórias, mínimo de 2 h; para A e B juntas, 2 h em cada | 35, 36 e 38 |
| Adição de categoria (A ou B) | Segue as regras das aulas práticas da primeira habilitação | 62 a 64 |
| Mudança para C, D ou E | Exame toxicológico e curso prático de no mínimo 10 h, em autoescola, Senat, escola pública de trânsito ou órgão do sistema | 52 e 57 |
| Reciclagem | Autoescolas podem oferecer, presencial ou online ao vivo | 89 |
| Aulas para habilitados | Previstas como atividade complementar | 135 |
| Faixa amarela com "AUTOESCOLA" | Obrigatória nos veículos de formação | 128 |

### Falta confirmar antes de publicar

| Tema | Por quê |
|---|---|
| Exame toxicológico para A e B | Exigido pela Lei 15.153/2025, mas a data de início e o momento variam por estado |
| Documentos e taxas | Variam por estado; checar no Detran local |
| STF, ADI 7.978 | Segundo a imprensa, o pedido de liminar foi levado ao plenário e não há data de julgamento. As regras podem mudar |

O site mostrará a data da última revisão junto das informações legais. A redação final precisa do aval da autoescola.

Fontes:
[Resolução 1.020/2025](https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10202025.pdf/@@display-file/file) ·
[Detran-RJ, toxicológico](https://www.detran.rj.gov.br/noticias/detran-rj-informa-candidatos-a-primeira-habilitacao-terao-de-fazer-exame-toxicologico-a-partir-de-29-6.html) ·
[Sindautoescola-SP, ADI 7.978](https://www.sp.sindautoescola.org.br/noticias/item/sindautoescolasp/5558/stf-da-andamento-a-adi-que-questiona-resolucao-do-contran-sobre-a-formacao-de-condutores) ·
[TV Sim Brasil, 24/12/2026](https://tvsimbrasil.com.br/brasil/politica/noticia/2026/12/24/cnh-mais-barata-reforma-vai-ao-stf)

## 9. Contato e LGPD

O formulário pede **nome e categoria de interesse**, monta a mensagem e abre o WhatsApp. O visitante confere e envia. Nada é gravado no site, e o telefone não é pedido porque o WhatsApp já o informa.

- O botão diz "Continuar no WhatsApp". O site nunca dirá que a matrícula ou o atendimento foi confirmado.
- No celular, uma barra fixa de contato aparece depois do hero e some na seção de contato.
- Se o cliente quiser receber os dados por e-mail ou CRM, será preciso um serviço externo, consentimento e nova aprovação.
- Sem ferramentas de medição que usem cookies, não há banner de cookies.

## 10. Técnica

HTML semântico, CSS e JavaScript puros, sem framework nem etapa de build.

```
autoescola/
├── index.html
├── privacidade.html
├── 404.html
├── assets/
│   ├── css/    tokens, base, seções, movimento
│   ├── js/     abertura, navegação, movimento, contato
│   ├── fonts/  Archivo e Overpass (WOFF2)
│   ├── img/    AVIF e WebP em vários tamanhos
│   └── svg/
├── robots.txt, sitemap.xml, site.webmanifest
└── README.md, PRD.md, PROJECT_STATUS.md
```

**SEO:** título e descrição com cidade, um H1, Open Graph, sitemap e canonical. Palavras-chave: autoescola em [cidade], primeira habilitação, CNH categoria A e B, aulas de direção, adição e mudança de categoria, conforme os serviços confirmados.

**Dados estruturados:** `LocalBusiness`. O tipo `DrivingSchool`, sugerido no prompt, não existe no vocabulário do schema.org consultado (versão 29.0), e usá-lo geraria marcação inválida.

**Segurança:** HTTPS, política de conteúdo (CSP), cabeçalhos conforme a hospedagem, nenhuma chave ou dado sensível no código.

## 11. Critérios de aceite

| Área | Critério |
|---|---|
| Velocidade em celular simulado | LCP até 2,5 s, CLS até 0,1, JavaScript até 30 KB comprimido |
| Acessibilidade | WCAG 2.2 AA; uso completo por teclado; alvos de toque de 44 px |
| Responsivo | Sem rolagem horizontal de 320 a 1920 px |
| Abertura | Até 1,5 s, pulável, uma vez por sessão, ausente com movimento reduzido |
| Contato | Número e mensagem corretos no celular e no desktop |
| Conteúdo | Nenhum dado sem confirmação; nenhum marcador provisório visível |

Os testes automáticos serão feitos em Chromium. Safari e Firefox precisam de conferência em aparelhos reais antes da publicação.

## 12. Riscos

| Risco | Resposta |
|---|---|
| Faltam fotos reais | Banco de imagens só no hero e em caráter provisório, nunca apresentado como frota ou equipe |
| A regra da CNH muda | Textos legais reunidos em um só bloco, com data de revisão |
| O "Prompt Base Pegasus original" não foi recebido | Este PRD usa os padrões da seção 11; diferenças serão ajustadas quando o documento chegar |

## 13. O que a aprovação cobre

1. Posicionamento da seção 1.
2. Estrutura da seção 4.
3. Direção de arte "A Faixa" e abertura "O nome na pista".
4. Contato pelo WhatsApp, sem gravar dados.
5. Página única em HTML, CSS e JavaScript puros.

- [x] Aprovado em 25/12/2026, para a demonstração.

## 14. Ajustes feitos na demonstração

| Previsto | Como ficou | Motivo |
|---|---|---|
| Banco de imagens só no hero | Também nas categorias e em "A escola" | A marca é fictícia e não há fotos reais. A legenda e o rodapé avisam que são ilustrativas |
| Instrutores apresentados na página | A seção explica como são as aulas, sem nomes nem retratos | Pessoas de banco de imagens não podem passar por equipe |
| Fotos dos veículos | Desenho próprio do carro, com a faixa | Mesma razão |
| CNPJ e credenciamento no rodapé | Fora da demonstração | Dados que só um cliente real tem |
| Avaliações | Seção não existe | Não há avaliações reais |
