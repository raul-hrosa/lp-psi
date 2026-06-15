# Documentacao do site ConsultorioPleno

## Visao geral

O projeto e uma landing page em Next.js para o produto **ConsultorioPleno**, voltado a psicologos em inicio de carreira que desejam entender o quanto falta para viver da psicologia.

A proposta principal do site e oferecer um **diagnostico gratuito do consultorio**, feito por meio de um modal com perguntas. Ao final, o usuario recebe uma nota, gargalos principais, estimativa financeira e uma chamada para receber o relatorio completo.

## Dados gerais do projeto

- **Nome exibido da marca:** ConsultorioPleno
- **Titulo da pagina:** Diagnostico do Consultorio | Para psicologos em inicio de carreira
- **Descricao SEO:** Receba gratuitamente um diagnostico do seu consultorio e descubra os principais obstaculos para atingir sua meta financeira na psicologia.
- **Idioma:** pt-BR
- **Tema:** claro
- **Pagina existente:** pagina unica, renderizada em `/`
- **Framework:** Next.js
- **Analytics:** Vercel Analytics somente em producao

## Pagina: Home

A home e composta pelas seguintes secoes, nesta ordem:

1. Header
2. Hero
3. Como funciona
4. Dores
5. CTA final
6. Footer
7. Modal de diagnostico

### Header

O header fica fixo no topo da pagina.

Textos exibidos:

- Marca: **ConsultorioPleno**
- Botao: **Calcular gratis**

Comportamento:

- O botao abre o modal de diagnostico.
- Em telas pequenas, o botao do header fica oculto.

### Hero

Secao principal da landing page.

Textos exibidos:

- Selo: **Diagnostico gratuito para psicologos**
- Titulo: **Descubra quanto falta para voce viver da psicologia**
- Texto de apoio: **Receba gratuitamente um diagnostico do seu consultorio e descubra os principais obstaculos para atingir sua meta financeira.**
- Botao principal: **Quero calcular gratuitamente**
- Selo de tempo: **Leva menos de 2 minutos**
- Indicador 1: **Gratuito diagnostico inicial**
- Indicador 2: **Resultado imediato**

Imagem:

- `/images/psicologa-consultorio.png`
- Texto alternativo: **Psicologa sorrindo em seu consultorio moderno e acolhedor**

Card visual sobreposto:

- Rotulo: **Nota do consultorio**
- Valor fixo visual: **58/100**

Comportamento:

- O botao **Quero calcular gratuitamente** abre o modal de diagnostico.

### Secao: Como funciona

Textos exibidos:

- Titulo: **Um raio-x do seu consultorio em minutos**
- Texto de apoio: **Pensado para psicologos recem-formados e profissionais com ate 3 anos de carreira que querem viver da clinica.**

Cards:

1. **Passo 1**
   - Titulo: **Responda 8 perguntas**
   - Texto: **Conte sobre sua meta, pacientes e rotina. Sem cadastro para comecar.**

2. **Passo 2**
   - Titulo: **Receba seu diagnostico**
   - Texto: **Veja a nota do seu consultorio e onde esta o principal gargalo.**

3. **Passo 3**
   - Titulo: **Saiba o que fazer**
   - Texto: **Descubra quantos pacientes faltam para voce atingir sua meta financeira.**

### Secao: Dores

Textos exibidos:

- Titulo: **Voce se identifica com alguma dessas situacoes?**
- Texto de apoio: **Se sim, seu diagnostico vai mostrar exatamente por onde comecar.**

Cards de dores:

- **Agenda com poucos pacientes ativos**
- **Renda instavel e dificil de prever**
- **Sessao cobrada abaixo do que vale**
- **Instagram parado, sem atrair pacientes**
- **Falta de clareza sobre o proximo passo**
- **Financas do consultorio desorganizadas**

### Secao: CTA final

Textos exibidos:

- Titulo: **Descubra hoje o que separa voce do consultorio dos seus sonhos**
- Texto de apoio: **E gratuito, leva menos de 2 minutos e o resultado aparece na hora.**
- Botao: **Quero calcular gratuitamente**

Comportamento:

- O botao abre o modal de diagnostico.

### Footer

Textos exibidos:

- Marca: **ConsultorioPleno**
- Texto legal: **© [ano atual] ConsultorioPleno. Diagnostico em fase de validacao.**

O ano e gerado dinamicamente com base no ano atual.

## Modal de diagnostico

O modal e aberto pelos botoes da landing page. Ele possui fluxo em etapas:

1. Questionario
2. Processando
3. Diagnostico
4. Captura de lead
5. Pesquisa final
6. Confirmacao final

Ao fechar o modal, o estado e resetado apos 300ms. Isso limpa etapa atual, indice da pergunta, respostas, diagnostico, progresso de processamento, lead e pesquisa final.

Durante a etapa de processamento, o botao de fechar nao aparece.

### Etapa 1: Questionario

O questionario tem 8 perguntas. O modal mostra:

- Contador: **Pergunta X de 8**
- Percentual de progresso
- Barra de progresso
- Botao **Voltar**
- Botao **Continuar** ou **Ver diagnostico** na ultima pergunta

Regras gerais:

- O botao de avancar fica desabilitado ate existir resposta na pergunta atual.
- Em campos numericos, pressionar Enter avanca se houver resposta preenchida.
- Perguntas de escolha unica usam indicador circular.
- Perguntas de multipla escolha usam indicador quadrado.
- Respostas multiplas sao armazenadas como valores separados por virgula.

#### Pergunta 1

- **ID:** `meta`
- **Titulo:** Qual sua meta de renda mensal?
- **Descricao:** Quanto voce gostaria de faturar por mes com a psicologia.
- **Tipo:** numero
- **Formato:** moeda
- **Prefixo:** R$
- **Placeholder:** 8.000,00

Regra:

- O valor digitado recebe mascara de moeda brasileira.
- Os digitos digitados sao tratados como centavos.

#### Pergunta 2

- **ID:** `pacientes`
- **Titulo:** Quantos pacientes ativos voce possui?
- **Descricao:** Considere apenas pacientes em atendimento recorrente.
- **Tipo:** numero
- **Placeholder:** 4

Regra:

- Aceita apenas digitos.

#### Pergunta 3

- **ID:** `valorSessao`
- **Titulo:** Qual o valor medio da sua sessao?
- **Descricao:** O valor que voce cobra por atendimento individual.
- **Tipo:** numero
- **Formato:** moeda
- **Prefixo:** R$
- **Placeholder:** 120,00

Regra:

- O valor digitado recebe mascara de moeda brasileira.
- Os digitos digitados sao tratados como centavos.

#### Pergunta 4

- **ID:** `exclusividade`
- **Titulo:** Voce vive exclusivamente da psicologia?
- **Tipo:** escolha unica

Opcoes:

- `sim`: Sim, e minha unica fonte de renda
- `parcial`: Parcialmente, tenho outra renda
- `nao`: Nao, ainda e uma renda complementar

#### Pergunta 5

- **ID:** `captacao`
- **Titulo:** Como a maioria dos pacientes chega ate voce?
- **Descricao:** Selecione todas as opcoes que se aplicam.
- **Tipo:** multipla escolha

Opcoes:

- `indicacao`: Indicacao de outros pacientes
- `instagram`: Instagram ou redes sociais
- `plataformas`: Plataformas (Doctoralia, Zenklub...)
- `convenio`: Convenios ou clinicas
- `nenhum`: Quase nao chegam novos pacientes

#### Pergunta 6

- **ID:** `dificuldade`
- **Titulo:** Quais suas maiores dificuldades hoje?
- **Descricao:** Selecione todas as opcoes que se aplicam.
- **Tipo:** multipla escolha

Opcoes:

- `captacao`: Conseguir novos pacientes
- `preco`: Definir o preco da sessao
- `financas`: Organizar as financas
- `marketing`: Fazer marketing / aparecer
- `constancia`: Manter constancia nos atendimentos

#### Pergunta 7

- **ID:** `instagram`
- **Titulo:** Voce possui perfil profissional no Instagram?
- **Tipo:** escolha unica

Opcoes:

- `ativo`: Sim, e posto com frequencia
- `parado`: Sim, mas esta parado
- `nao`: Nao tenho perfil profissional

#### Pergunta 8

- **ID:** `objetivo`
- **Titulo:** Qual seu principal objetivo para os proximos 12 meses?
- **Tipo:** escolha unica

Opcoes:

- `lotar`: Lotar minha agenda de atendimentos
- `viver`: Viver exclusivamente da psicologia
- `aumentar`: Aumentar o valor da sessao
- `autoridade`: Construir autoridade na minha area
- `organizar`: Organizar e profissionalizar o consultorio

Na ultima pergunta, o botao muda de **Continuar** para **Ver diagnostico**.

### Etapa 2: Processando

Apos a oitava pergunta, o modal entra em processamento.

Textos exibidos em sequencia:

1. **Analisando seu consultorio...**
2. **Comparando com profissionais do mesmo perfil...**
3. **Gerando diagnostico personalizado...**

Regras:

- A etapa dura aproximadamente 4 segundos.
- O passo ativo muda a cada 1,3 segundo.
- Ao final, o sistema calcula o diagnostico e avanca para a etapa de resultado.
- O botao de fechar fica oculto durante essa etapa.

### Etapa 3: Diagnostico

Textos exibidos:

- Selo: **Diagnostico personalizado**
- Titulo: **Seu diagnostico esta pronto**
- Card principal:
  - **Maturidade do consultorio**
  - Texto: **Esta nota representa o estagio atual do seu consultorio em relacao a meta desejada.**
- Botao: **Receber relatorio completo**

Cards de resultado:

- **Principal gargalo:** valor calculado
- **Pacientes para a meta:** `Faltam [numero calculado] pacientes` ou `Meta de pacientes atingida`
- **Situacao atual:** valor atual formatado em reais
- **Sua meta:** meta formatada em reais

Blocos adicionais:

- **Interpretacao do diagnostico:** resumo textual dinamico gerado a partir de nota, gargalo, meta, situacao atual e pacientes necessarios.
- O resumo e quebrado em quatro paragrafos: situacao atual do consultorio, principal desafio, distancia ate a meta e recomendacao geral.
- Valores importantes recebem destaque visual: nota, meta financeira, receita atual e pacientes necessarios.
- A mensagem de maturidade varia por nota:
  - 0 a 39: **Seu consultorio esta dando os primeiros passos.**
  - 40 a 69: **Voce esta construindo as bases do seu consultorio.**
  - 70 a 100: **Seu consultorio ja tem uma boa base e pode ganhar mais previsibilidade.**
- **Proximas acoes recomendadas:** lista de recomendacoes praticas com icones de check.
- **O que voce recebera no relatorio completo:** card com beneficios antes do CTA.

Beneficios exibidos:

- Plano personalizado para os proximos 90 dias
- Recomendacoes especificas para seu principal gargalo
- Comparacao com profissionais no mesmo estagio
- Convite para participar dos proximos testes

As recomendacoes variam conforme o gargalo:

- Captacao de pacientes
- Precificacao da sessao
- Organizacao financeira
- Presenca e marketing
- Constancia nos atendimentos

Comportamento:

- O botao **Receber relatorio completo** leva para a etapa de captura de lead.

### Etapa 4: Captura de lead

Textos exibidos:

- Selo: **Quase la**
- Titulo: **Deixe seu contato para participar dos proximos testes**
- Texto de apoio: **Vamos usar suas respostas para validar a plataforma e entrar em contato com novidades sobre o diagnostico.**
- Botao: **Continuar**

Campos:

- **Nome**
  - Placeholder: **Seu nome completo**
- **Email**
  - Placeholder: **voce@email.com**
- **WhatsApp**
  - Placeholder: **(11) 90000-0000**

Regras de validacao:

- Nome precisa ter mais de 1 caractere apos remover espacos nas pontas.
- Email precisa seguir o padrao basico `texto@texto.texto`.
- WhatsApp precisa ter pelo menos 10 digitos.
- O checkbox de consentimento LGPD e obrigatorio.
- Texto do consentimento: **Concordo em receber meu diagnostico e comunicacoes sobre a plataforma.**
- WhatsApp recebe mascara brasileira:
  - Ate 10 digitos: `(11) 9000-0000`
  - Com 11 digitos: `(11) 90000-0000`
- O botao **Continuar** fica desabilitado ate os tres campos e o consentimento serem validos.

Comportamento:

- Ao enviar, avanca para a pesquisa final.
- O evento **Lead Capturado** e enviado ao Vercel Analytics.

### Etapa 5: Pesquisa final

Textos exibidos:

- Titulo: **Antes de finalizar, queremos te ouvir**
- Texto de apoio: **Duas perguntas rapidas para construirmos a solucao ideal para voce.**
- Botao: **Enviar respostas**

#### Pergunta: funcionalidade

- **Titulo:** Qual funcionalidade mais ajudaria voce hoje?
- **Tipo:** multipla escolha

Opcoes:

- `pacientes`: Conseguir pacientes
- `financas`: Organizar financas
- `preco`: Definir preco da sessao
- `marketing`: Marketing para Instagram
- `indicacoes`: Receber indicacoes
- `carreira`: Planejamento de carreira

Regra:

- O usuario pode selecionar uma ou mais funcionalidades.
- Clicar em uma opcao ja selecionada remove a selecao.

#### Pergunta aberta opcional

- **Titulo:** Se voce pudesse resolver apenas um problema do seu consultorio hoje, qual seria?
- **Tipo:** texto livre
- **Obrigatoriedade:** opcional
- **Placeholder:** Ex.: Tenho dificuldade em conseguir pacientes, nao sei quanto cobrar ou nao consigo manter uma agenda cheia.
- **Limite:** 500 caracteres

Regra:

- A resposta e enviada integralmente no payload para analise qualitativa posterior.

#### Pergunta: preco

- **Titulo:** Quanto voce pagaria por uma solucao que resolvesse esse problema?
- **Tipo:** escolha unica

Opcoes:

- `0`: Nao pagaria
- `19`: Ate R$19
- `49`: Ate R$49
- `99`: Ate R$99
- `100+`: Mais de R$99

Regra:

- O usuario escolhe apenas uma faixa de preco.
- O botao **Enviar respostas** fica desabilitado ate haver pelo menos uma funcionalidade selecionada e uma faixa de preco escolhida.

### Etapa 6: Confirmacao final

Textos exibidos:

- Titulo: **Tudo pronto! Obrigado.**
- Texto de apoio: **Obrigado! Estamos analisando as respostas dos primeiros participantes e entraremos em contato em breve para compartilhar novidades e os proximos testes.**
- Botao: **Concluir**

Bloco adicional:

- Titulo: **Quer ajudar a construir a plataforma?**
- Botao: **Agendar conversa de 15 minutos**
- O botao abre a URL configurada em `NEXT_PUBLIC_AGENDAMENTO_URL`.

Comportamento:

- O botao **Concluir** fecha o modal.
- Ao fechar, o modal e resetado para o inicio do questionario.

## Regras de negocio do diagnostico

O diagnostico e calculado a partir das respostas do questionario.

### Conversao de valores

Campos monetarios usam a funcao de parse de moeda:

- Remove tudo que nao for digito.
- Divide o resultado por 100.
- Exemplo: `8.000,00` vira `8000`.

### Calculo de faturamento atual

O sistema estima que cada paciente realiza **4 sessoes por mes**.

Formula:

```text
faturamento atual = pacientes ativos * valor medio da sessao * 4
```

### Calculo de pacientes necessarios

Formula:

```text
faturamento por paciente = valor medio da sessao * 4
pacientes necessarios = teto(meta / faturamento por paciente) - pacientes atuais
```

Regras:

- Se o faturamento por paciente for maior que zero, o resultado nunca fica abaixo de zero.
- Se o valor medio da sessao for zero ou invalido, pacientes necessarios fica zero.

### Calculo da nota

A nota vai de **12 a 96**.

Base:

```text
nota inicial = proporcao da meta atingida * 60
```

Regras da base:

- Se a meta for maior que zero, calcula `(atual / meta) * 60`.
- A base maxima e 60.
- Se a meta for zero ou invalida, a nota inicial e 30.

Bonus por Instagram:

- Instagram ativo: `+12`
- Instagram parado: `+5`
- Sem perfil profissional: `+0`

Bonus por exclusividade na psicologia:

- Vive exclusivamente da psicologia: `+10`
- Vive parcialmente da psicologia: `+5`
- Psicologia ainda e renda complementar: `+0`

Bonus ou penalidade por captacao:

- Indicacao de outros pacientes: ate `+8`
- Instagram ou redes sociais: ate `+6`
- Plataformas: ate `+4`
- Se a unica fonte selecionada for "Quase nao chegam novos pacientes": `-5`

Quando ha mais de uma fonte positiva, o sistema usa o maior bonus entre elas, nao a soma.

Limite final:

- Nota minima: `12`
- Nota maxima: `96`

### Calculo do gargalo principal

O gargalo e baseado na primeira dificuldade selecionada na pergunta **Quais suas maiores dificuldades hoje?**.

Mapeamento:

- `captacao`: Captacao de pacientes
- `preco`: Precificacao da sessao
- `financas`: Organizacao financeira
- `marketing`: Presenca e marketing
- `constancia`: Constancia nos atendimentos

Regra de fallback:

- Se nenhuma dificuldade valida for encontrada, o gargalo exibido e **Captacao de pacientes**.

## Observacoes tecnicas

- A landing page e uma pagina unica.
- O modal concentra todo o fluxo de diagnostico.
- A persistencia externa e feita pelo endpoint `POST /api/diagnostico`, que repassa o payload para `DIAGNOSTICO_WEBHOOK_URL`.
- O payload salvo inclui respostas, diagnostico, lead, pesquisa final, data/hora e origem do trafego.
- A origem do trafego inclui `utm_source`, `utm_medium`, `utm_campaign` e `referrer`, capturados em `sessionStorage`.
- O agendamento final usa a variavel `NEXT_PUBLIC_AGENDAMENTO_URL`.
- Eventos monitorados: visita da landing page, clique em CTA, diagnostico iniciado, pergunta visualizada, pergunta respondida, abandono por pergunta, diagnostico concluido, lead capturado, pesquisa final enviada e clique no agendamento.
- O questionario, opcoes, calculo do diagnostico e opcoes da pesquisa final ficam em `lib/diagnostico.ts`.
- A interface do modal fica em `components/quiz-modal.tsx`.
- Textos do header, CTA e footer ficam em `components/site-chrome.tsx`.
- Textos da hero ficam em `components/hero.tsx`.
- Textos das secoes "Como funciona" e "Dores" ficam em `components/secoes.tsx`.
- Links de LGPD no rodape apontam para `/politica-de-privacidade` e `/termos-de-uso`.
