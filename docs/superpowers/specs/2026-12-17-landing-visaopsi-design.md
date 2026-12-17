# Landing page do Visaopsi (programa de parceiros) — desenho

Aprovado pelo Raul em 2026-12-17, depois de várias rodadas sobre uma proposta visual (ver "Referências").

## Intenção

O produto (agenda para psicólogos autônomos, repositório `automatiza`, no ar em `app.visaopsi.com.br`) está pronto, mas
ainda sem clientes pagantes. Antes de abrir ao público, o Raul quer um grupo pequeno de psicólogos usando no dia a dia
e dando feedback para orientar as próximas funcionalidades. A landing explica o produto, deixa claro que ele **já
funciona** e recruta esses **parceiros**: 30 dias grátis, prorrogáveis, em troca de feedback.

A landing atual do `lp-psi` (quiz de diagnóstico financeiro) está desatualizada e não fala do produto. Ela é substituída.

## Objetivos

- Uma página em `/` do `lp-psi` (site `visaopsi.com.br`) com a estrutura da proposta visual.
- Formulário "Seja parceiro" que envia a candidatura a um endpoint que o Raul informará depois.
- Marca Visaopsi aplicada (logo vetorial, verde do kit, fonte Inter).
- Prints reais do sistema, nunca mockups com dados inventados.

## Não-objetivos

- Não construir o endpoint, a tabela nem a tela de seleção de candidatos (é do backend, outro trabalho).
- Não mexer no app (`automatiza`) nem nas páginas de privacidade e termos que já existem no `lp-psi`.
- Não manter o quiz na home. Rotas `/api/diagnostico`, `/api/lead` e `lib/sheets.ts` ficam intocadas (sem uso na home).
- Sem página de "demonstração", sem blog, sem preços.

## Anti-objetivos (a página falha mesmo que "funcione" se...)

- Prometer algo que o produto não faz hoje. Em especial: **não afirmar que os dados estão criptografados** (só as
  funcionalidades futuras serão), não citar "Relatórios" (não existe), e não chamar o sistema de prontuário.
- Exibir dados de paciente que pareçam reais (telefones foram mascarados nos prints).
- Parecer uma página de revenda/afiliados: o parceiro **usa** o produto e dá feedback.

## Restrições

- Next 16 + Tailwind 4 + React 19, como o `lp-psi` já usa. Deploy do `lp-psi` fica como está (Vercel, `NEXT_PUBLIC_SITE_URL`).
- Textos em pt-BR, tom institucional (revisado com o Raul: sem coloquialismo).
- "Área do participante" aponta para `https://app.visaopsi.com.br/login`.
- Nome da marca nos textos: **Visaopsi** (grafia definida pelo Raul; o logo mantém o desenho "VisaOpsi" do kit). O app e o e-mail ainda dizem "Visão Psi"; alinhar é decisão do Raul.

## Abordagens consideradas

**Onde fica a página.**
1. `lp-psi` (site separado, `visaopsi.com.br`). **Escolhida.** Já é o site público (domínio, sitemap, Search Console,
   páginas legais) e o link do login é absoluto para o subdomínio do app.
2. `apps/web` do `automatiza`, rota `/`. Descartada: ficaria no mesmo host do painel e o login seria só `/login`.

**Para onde vai a candidatura.**
1. Rota do próprio `lp-psi` (`/api/parceria`) que repassa ao endpoint do Raul, lido de `PARCERIA_API_URL`. **Escolhida.**
   Sem CORS, o endereço não vai ao navegador, e o formato do payload fica num só arquivo, fácil de ajustar quando o
   endpoint existir.
2. Navegador chamando a API do app direto. Descartada: exige CORS na API e expõe o endereço.
3. Link de e-mail/WhatsApp. Descartada: perde o controle da seleção.

## Decisões

- **Estrutura e textos:** os da proposta (`assets/landing-proposta.dc.html`). Seções, na ordem: cabeçalho, topo, faixa
  "Mais organização na rotina…", Funcionalidades (3 cartões), Em breve (3 cartões + aviso de que não é prontuário),
  Segurança, cartão verde do programa, formulário, rodapé.
- **Prints:** `assets/landing/*.png` (topo e três cartões), gerados do app com a conta de demonstração, telefones mascarados.
  Devem ser exibidos no tamanho natural, sem inclinação, filtro ou recorte por CSS (já houve distorção e desfoque).
- **Logo:** componente vetorial já usado no app (`apps/web/src/components/brand/visaopsi-logo.tsx`), copiado para o `lp-psi`.
  Os PNGs do kit têm fundo embutido e não servem.
- **Formulário** (campos, todos obrigatórios exceto o último): nome completo, e-mail, WhatsApp (máscara), CRP (`06/123456`),
  tempo de atuação (`até 2 anos`, `2 a 5 anos`, `mais de 5 anos`), como atende (`online e presencial`, `só online`,
  `só presencial`), principal dificuldade na gestão do consultório (texto livre, opcional, até 1000 caracteres).
  Campo-isca invisível anti-spam: se preenchido, a candidatura é descartada em silêncio.
- **Sem endpoint configurado** (`PARCERIA_API_URL` vazio): o envio responde "Inscrições ainda não estão abertas" e os dados
  digitados permanecem no formulário.
- **Condição do programa** (texto fixo): acesso gratuito por 30 dias, prorrogável; em contrapartida, feedback.
- O rodapé aponta para `/politica-de-privacidade` e `/termos-de-uso` (já existem no `lp-psi`).

## Fica por conta de quem constrói

Nomes de componentes e classes Tailwind, estados de foco e de erro do formulário, detalhes de espaçamento responsivo,
imagem de compartilhamento (Open Graph), ícones (lucide-react serve). O payload exato enviado ao endpoint é provisório
(nomes em inglês, telefone só dígitos) e será ajustado quando o Raul informar o contrato.

## Pendências do Raul

- Endpoint e formato do payload da candidatura.
- Alinhar "Visão Psi" (app e e-mails) com "Visaopsi".
- Revisão jurídica dos textos de privacidade e termos (já existente, fora do escopo).

## Referências

- Proposta visual (artefato privado do Raul): https://claude.ai/artifact/28VRDRPCUs624dpLYGS7Fi
- Cópia dos textos e do layout: `docs/superpowers/specs/assets/landing-proposta.dc.html`. É um arquivo do editor de design;
  as imagens apontam para endereços que só existem no artefato. Serve para ler texto, ordem e estilos, não para abrir.
- Imagem de referência do layout enviada pelo Raul: `d:\Jogos\Landing Page VisaOpsi em Verde.png`.
