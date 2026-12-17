# Landing page do Visaopsi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir a home do `lp-psi` por uma landing do programa de parceiros do Visaopsi, com formulário que envia a candidatura a um endpoint configurável.

**Architecture:** Página estática (Server Components) composta por seções em `components/landing/`, mais um formulário cliente. O envio passa por uma rota do próprio site (`/api/parceria`) que valida e repassa ao endpoint de `PARCERIA_API_URL`. Validação e montagem do payload vivem em `lib/` puro, testável com `node --test`.

**Tech Stack:** Next 16, React 19, Tailwind 4, lucide-react, `next/font/google` (Inter). Testes com `node --test` (Node 22 executa `.ts` direto, sem dependência nova).

**Spec:** `docs/superpowers/specs/2026-12-17-landing-visaopsi-design.md`. Textos, ordem e estilos: `docs/superpowers/specs/assets/landing-proposta.dc.html` (ler os textos dali, palavra por palavra).

## Global Constraints

- Branch `feat/landing-visaopsi` a partir de `main`. Commits em português, prefixo `feat:`/`docs:`/`chore:`, terminando com `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Paleta (hex exatos): verde principal `#145C43`, secundário `#2E7D5B`, destaque `#66C58F`, menta `#D7F2E3`, fundo `#F6FBF8`, atenção `#FFE8B3`, texto `#18352B`, texto suave `#4a5f56`, borda `#E2ECE6`. Fonte Inter.
- Nome da marca nos textos: `Visaopsi` (grafia definida pelo Raul; o logo mantém o desenho "VisaOpsi" do kit). Moeda/idioma: pt-BR.
- Login do app: `https://app.visaopsi.com.br/login` (constante única em `lib/site.ts`).
- Não afirmar criptografia de dados como já existente; não citar "Relatórios"; incluir "não é um prontuário eletrônico".
- Prints exibidos no tamanho natural: `<img>`/`next/image` com `width`/`height` reais e `h-auto`, sem `object-fit`, sem `transform` 3D, sem máscara que borre.
- Acessibilidade: todo campo com `<label>`; foco visível; contraste de texto ≥ 4,5:1; `alt` descritivo nos prints.
- Sem dependência nova de produção. `tsconfig` ganha só `allowImportingTsExtensions`.
- `app/api/diagnostico`, `app/api/lead`, `lib/sheets.ts` e as páginas legais não mudam.

## Review Focus

1. Envio sem `PARCERIA_API_URL`: responde 503 com "Inscrições ainda não estão abertas." e o formulário mantém o que foi digitado.
2. Clique duplo em "Quero ser parceiro": só uma requisição sai (botão desabilitado enquanto envia).
3. E-mail, WhatsApp ou CRP em formato inválido: erro ao lado do campo, nenhuma requisição.
4. Endpoint lento, fora do ar ou com resposta não-2xx: mensagem genérica amigável (502), sem vazar o texto do erro.
5. Campo-isca preenchido por robô: a rota responde sucesso sem chamar o endpoint.
6. Tela de 390 px: sem rolagem horizontal; imagens e cartões empilham.

---

### Task 1: Branch, ativos e tokens de marca

**Files:**
- Create: `public/landing/hero.png`, `public/landing/card-agenda.png`, `public/landing/card-pacientes.png`, `public/landing/card-financeiro.png` (copiar, com os mesmos nomes, de `docs/superpowers/specs/assets/landing/`)
- Modify: `app/layout.tsx`, `app/globals.css`

**Interfaces:**
- Produces: classes Tailwind `bg-brand-50|100|700|600|400`, `text-brand-700` etc. (escala `--color-brand-*`); variável de fonte `--font-inter` aplicada em `<html>`.

- [ ] **Step 1: Criar a branch** `git switch -c feat/landing-visaopsi` e copiar os quatro PNGs para `public/landing/`.
- [ ] **Step 2: Em `app/layout.tsx`**, trocar `Geist` por `Inter` de `next/font/google` (`subsets: ['latin']`, `variable: '--font-inter'`, `display: 'swap'`), manter `Geist_Mono`, e aplicar `inter.variable` no `<html>`.
- [ ] **Step 3: Em `app/globals.css`**, dentro do `@theme inline`, mudar `--font-sans` para `var(--font-inter), system-ui, sans-serif` e acrescentar `--color-brand-50: #f6fbf8; -100: #d7f2e3; -200: #b7e5cb; -400: #66c58f; -600: #2e7d5b; -700: #145c43; -800: #104a37; -950: #064632`.
- [ ] **Step 4: Verificar** com `pnpm exec tsc --noEmit` (esperado: sem erros) e `pnpm build` (esperado: build conclui).
- [ ] **Step 5: Commit** `feat: base da landing (ativos, fonte Inter e tokens da marca)`.

### Task 2: Constantes do site e validação da candidatura

**Files:**
- Create: `lib/site.ts`, `lib/parceria.ts`, `lib/parceria.test.ts`
- Modify: `tsconfig.json` (`allowImportingTsExtensions: true`), `package.json` (script `"test": "node --test lib/*.test.ts"`)

**Interfaces:**
- Produces (`lib/site.ts`): `export const APP_URL: string` (`process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.visaopsi.com.br'`); `export const APP_LOGIN_URL: string` (`${APP_URL}/login`).
- Produces (`lib/parceria.ts`, sem imports com alias `@/`):
  - `type TempoAtuacao = 'ate-2' | '2-a-5' | 'mais-de-5'`; `type Formato = 'online-e-presencial' | 'online' | 'presencial'`
  - `type Candidatura = { nome: string; email: string; whatsapp: string; crp: string; tempoAtuacao: TempoAtuacao; formato: Formato; dificuldade: string; website: string }` (`website` é o campo-isca)
  - `type Erros = Partial<Record<keyof Candidatura, string>>`
  - `validarCandidatura(c: Candidatura): Erros` (vazio = válida)
  - `mascararCrp(valor: string): string`
  - `paraPayload(c: Candidatura): Record<string, string>`

- [ ] **Step 1: Escrever os testes** em `lib/parceria.test.ts` (importa `./parceria.ts`), com estes casos exatos:
  - candidatura válida (`nome 'Helena Souza'`, `email 'helena@exemplo.com'`, `whatsapp '(11) 98765-4321'`, `crp '06/123456'`, `tempoAtuacao '2-a-5'`, `formato 'online'`, `dificuldade ''`, `website ''`) → `{}`;
  - `nome: 'Ana'` → sem erro (3 letras bastam); `nome: 'An'` → erro em `nome` ("Informe seu nome completo.");
  - `email: 'helena@'` → erro em `email`; `whatsapp: '(11) 9876-43'` → erro em `whatsapp`; `crp: '6/12'` → erro em `crp`;
  - `dificuldade` com 1001 caracteres → erro em `dificuldade`; com 1000 → sem erro;
  - `mascararCrp('06123456')` → `'06/123456'`; `mascararCrp('0612')` → `'06/12'`; `mascararCrp('abc06/12x3')` → `'06/123'`; `mascararCrp('0612345678')` → `'06/123456'`;
  - `paraPayload` devolve `phone` só com dígitos (`'11987654321'`), `name`, `email`, `crp`, `experience`, `format`, `challenge` e `source: 'landing'`, sem a chave `website`.
- [ ] **Step 2: Rodar** `pnpm test` → esperado: FAIL (módulo não existe).
- [ ] **Step 3: Implementar** `lib/site.ts` e `lib/parceria.ts`. Regras: nome ≥ 3 caracteres úteis (após `trim`); e-mail `^[^\s@]+@[^\s@]+\.[^\s@]+$`; WhatsApp com 10 ou 11 dígitos; CRP `^\d{2}/\d{4,6}$`; `dificuldade` ≤ 1000. Mensagens em pt-BR, curtas. `paraPayload` é o único lugar que conhece o contrato do endpoint (provisório, ver spec).
- [ ] **Step 4: Rodar** `pnpm test` → esperado: PASS.
- [ ] **Step 5: Commit** `feat: validação da candidatura de parceiro`.

### Task 3: Rota de envio da candidatura

**Files:**
- Create: `lib/parceria-server.ts`, `lib/parceria-server.test.ts`, `app/api/parceria/route.ts`

**Interfaces:**
- Consumes: `Candidatura`, `validarCandidatura`, `paraPayload` de `lib/parceria.ts`.
- Produces: `type Resultado = { status: 200 | 400 | 502 | 503; body: { ok: boolean; message?: string } }` e `enviarCandidatura(entrada: unknown, opcoes: { endpoint?: string; fetchImpl?: typeof fetch }): Promise<Resultado>`; a rota `POST /api/parceria`.

- [ ] **Step 1: Escrever os testes** (`node:test`, `fetchImpl` falso), casos exatos:
  - entrada não-objeto ou inválida → `status 400`, `ok false`, `fetchImpl` não chamado;
  - `website: 'http://spam'` com o resto válido → `status 200`, `ok true`, `fetchImpl` não chamado;
  - válida sem `endpoint` → `status 503`, `message 'Inscrições ainda não estão abertas.'`;
  - válida com `endpoint` e `fetchImpl` respondendo `{ ok: true }` → `status 200`; verificar que foi chamado uma vez com `POST`, cabeçalho `content-type: application/json` e corpo igual a `JSON.stringify(paraPayload(...))`;
  - `fetchImpl` respondendo `{ ok: false, status: 500 }` → `status 502`, `message 'Não foi possível enviar agora. Tente novamente em instantes.'`;
  - `fetchImpl` lançando erro → `status 502` com a mesma mensagem (o texto do erro não aparece em `body`).
- [ ] **Step 2: Rodar** `pnpm test` → esperado: FAIL.
- [ ] **Step 3: Implementar** `enviarCandidatura` em `lib/parceria-server.ts` (timeout de 10 s com `AbortSignal.timeout(10_000)`). Em `app/api/parceria/route.ts`: `export async function POST(req: Request)` lê o JSON (JSON inválido → 400), chama `enviarCandidatura(corpo, { endpoint: process.env.PARCERIA_API_URL })` e devolve `Response.json(body, { status })`.
- [ ] **Step 4: Rodar** `pnpm test` → esperado: PASS; `pnpm exec tsc --noEmit` sem erros.
- [ ] **Step 5: Commit** `feat: rota /api/parceria que repassa a candidatura ao endpoint`.

### Task 4: Logo, cabeçalho e rodapé

**Files:**
- Create: `components/brand/visaopsi-logo.tsx` (copiar de `automatiza/apps/web/src/components/brand/visaopsi-logo.tsx`, trocando o import de `cn` para `@/lib/utils` e a fonte para `var(--font-inter)`), `components/landing/header.tsx`, `components/landing/footer.tsx`

**Interfaces:**
- Consumes: `APP_LOGIN_URL` de `lib/site.ts`.
- Produces: `VisaOpsiLogo({ variant?: 'horizontal' | 'symbol'; onDark?: boolean; className?: string })`; `Header()`; `Footer()` (Server Components, sem props).

- [ ] **Step 1: Copiar e adaptar o logo**; garantir `aria-label="Visaopsi"`.
- [ ] **Step 2: `Header`**: logo à esquerda; links `#funcionalidades`, `#programa`, `#seguranca`; botão contorno "Acessar" para `APP_LOGIN_URL`; botão cheio "Seja parceiro" para `#candidatura`. Abaixo de `md`, esconder os três links de âncora e manter os dois botões.
- [ ] **Step 3: `Footer`**: fundo `#E8F5EE`; marca com a frase "Gestão prática de agenda, pacientes e cobranças para o consultório do psicólogo autônomo."; colunas Produto (`#funcionalidades`, `#embreve`, `#seguranca`), Programa de parceiros (`#programa`, `#candidatura`), Acesso (botão "Área do participante" para `APP_LOGIN_URL`); linha final com "© 2026 Visaopsi. Todos os direitos reservados." e link "Política de privacidade" para `/politica-de-privacidade` (e "Termos de uso" para `/termos-de-uso`).
- [ ] **Step 4: Verificar** `pnpm exec tsc --noEmit` sem erros.
- [ ] **Step 5: Commit** `feat: logo, cabeçalho e rodapé da landing`.

### Task 5: Topo, faixa de mensagem e funcionalidades

**Files:**
- Create: `components/landing/hero.tsx`, `components/landing/mensagem.tsx`, `components/landing/funcionalidades.tsx`

**Interfaces:**
- Produces: `Hero()`, `Mensagem()`, `Funcionalidades()` (sem props). `Funcionalidades` tem `id="funcionalidades"`.

- [ ] **Step 1: `Hero`**: fundo em degradê `#F6FBF8 → #EAF6EF`; duas colunas (≥ `lg`): texto com largura fixa de 480 px e imagem ocupando o resto, alinhadas ao centro. Texto e botões exatamente como na proposta (selo "Programa de acesso antecipado", título com "psicólogo autônomo" em `#2E7D5B`, botão "Quero ser parceiro →" para `#candidatura`, link "Ver funcionalidades", três itens com ícone de check). Imagem: `/landing/hero.png` (3400×2600 de arquivo; exibir com `width={3400} height={2600}`, `h-auto`, cantos `rounded-2xl`, borda e sombra, **sem** máscara, 3D ou filtro). Em < `lg` a imagem vai abaixo do texto.
- [ ] **Step 2: `Mensagem` e `Funcionalidades`** com os textos da proposta. Três cartões com os prints `/landing/card-*.png` (dimensões reais de cada arquivo em `width`/`height`).
- [ ] **Step 3: Verificar** `pnpm exec tsc --noEmit`; abrir `pnpm dev` e conferir visualmente o topo em 1440 px (imagem nítida e do tamanho do bloco de texto, sem faixa vazia acima ou abaixo).
- [ ] **Step 4: Commit** `feat: topo, mensagem e funcionalidades da landing`.

### Task 6: Em breve, segurança e cartão do programa

**Files:**
- Create: `components/landing/em-breve.tsx`, `components/landing/seguranca.tsx`, `components/landing/programa.tsx`

**Interfaces:**
- Produces: `EmBreve()` (`id="embreve"`), `Seguranca()` (`id="seguranca"`), `Programa()` (`id="programa"`), sem props.

- [ ] **Step 1: `EmBreve`**: fundo `#E8F5EE`; título "Em breve no Visaopsi" e frase sobre a ordem de entrega; três cartões brancos (Integração com Asaas, Anotações do paciente, Automação com WhatsApp) cada um com ícone (lucide `Wallet`, `ClipboardList`, `MessageCircle`), descrição de uma frase e selo "Em desenvolvimento" (`#FFE8B3` com texto `#7a4b00`), selo alinhado ao fim do cartão; abaixo, caixa com ícone `Info` e "O Visaopsi não é um prontuário eletrônico. Ele organiza agenda, pacientes e cobranças e não substitui o registro clínico do atendimento."
- [ ] **Step 2: `Seguranca`**: título, lista de cinco itens (os da proposta, incluindo "Criptografia nas funcionalidades em desenvolvimento"), escudo (`ShieldCheck`).
- [ ] **Step 3: `Programa`**: cartão verde com selo "Programa de parceiros", título "Faça parte da evolução do Visaopsi.", lista de quatro itens e botão branco "Quero ser parceiro →" para `#candidatura`.
- [ ] **Step 4: Verificar** `pnpm exec tsc --noEmit`.
- [ ] **Step 5: Commit** `feat: seções Em breve, Segurança e Programa de parceiros`.

### Task 7: Formulário "Seja parceiro"

**Files:**
- Create: `components/landing/formulario-parceria.tsx` (`'use client'`)

**Interfaces:**
- Consumes: `Candidatura`, `Erros`, `validarCandidatura`, `mascararCrp` de `lib/parceria.ts`; `maskTelefone` de `lib/masks.ts`; rota `POST /api/parceria`.
- Produces: `FormularioParceria()` com `id="candidatura"` na seção (sem props).

- [ ] **Step 1: Implementar** o formulário com os campos do spec (ids e `<label for>` em todos), máscara de WhatsApp e de CRP, campo-isca `website` fora da tela (`aria-hidden`, `tabIndex={-1}`, `autoComplete="off"`), erro por campo (`aria-invalid`, mensagem ligada por `aria-describedby`).
- [ ] **Step 2: Envio**: validar no cliente; se houver erro, focar o primeiro campo inválido e não enviar. Senão `fetch('/api/parceria', { method: 'POST', ... })` com o objeto `Candidatura`; botão "Quero ser parceiro" desabilitado e com texto "Enviando…" enquanto aguarda. Sucesso: trocar o formulário por "Candidatura recebida. Retornaremos por e-mail ou WhatsApp." Falha (qualquer não-2xx): mostrar `message` da resposta numa região `role="alert"` e manter os dados digitados.
- [ ] **Step 3: Verificar** com `pnpm dev` (sem `PARCERIA_API_URL`): enviar válido → aparece "Inscrições ainda não estão abertas." e os campos continuam preenchidos; enviar com e-mail inválido → erro ao lado do campo, nenhuma chamada em `Network`; clicar duas vezes rápido → uma só requisição.
- [ ] **Step 4: Verificar com endpoint de teste**: subir `node -e "require('http').createServer((q,s)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{console.log(b);s.end('ok')})}).listen(4010)"`, iniciar `PARCERIA_API_URL=http://localhost:4010 pnpm dev`, enviar válido → a tela mostra a confirmação e o terminal imprime o JSON do `paraPayload`.
- [ ] **Step 5: Commit** `feat: formulário Seja parceiro`.

### Task 8: Montagem da página, metadados e verificação final

**Files:**
- Modify: `app/page.tsx`, `app/layout.tsx` (metadados), `app/sitemap.ts` (sem mudança de rotas; conferir)
- Create: `.env.example` linhas `PARCERIA_API_URL=` e `NEXT_PUBLIC_APP_URL=https://app.visaopsi.com.br` (se já existir `.env.example`, acrescentar)

**Interfaces:**
- Consumes: `Header`, `Hero`, `Mensagem`, `Funcionalidades`, `EmBreve`, `Seguranca`, `Programa`, `FormularioParceria`, `Footer`.

- [ ] **Step 1: `app/page.tsx`** compõe, nesta ordem: `Header`, `Hero`, `Mensagem`, `Funcionalidades`, `EmBreve`, `Seguranca`, `Programa`, `FormularioParceria`, `Footer`, dentro de `<main>` (menos header/footer).
- [ ] **Step 2: Metadados** em `layout.tsx`: título "Visaopsi | Gestão de agenda, pacientes e cobranças para psicólogos autônomos"; descrição "Agenda, pacientes e cobrança por sessão em um só lugar. Programa de acesso antecipado para psicólogos parceiros: 30 dias grátis."; trocar o `alt` da imagem de compartilhamento para "Visaopsi: gestão para o consultório do psicólogo autônomo"; manter `verification.google`, `geo.*` e o `<Analytics />`.
- [ ] **Step 3: Verificar o build**: `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build` → todos passam.
- [ ] **Step 4: Conferir visualmente** com `pnpm dev`: capturas em 1440 px e 390 px (qualquer navegador automatizado). Em 390 px, `document.documentElement.scrollWidth <= window.innerWidth`. Comparar com a proposta: ordem das seções, textos, imagens nítidas e sem distorção, sem faixas vazias grandes, links `#...` rolando até a seção certa, "Acessar" e "Área do participante" levando a `https://app.visaopsi.com.br/login`.
- [ ] **Step 5: Revisão de conteúdo**: buscar no código por `criptograf` (só pode aparecer em "funcionalidades em desenvolvimento"), `Relatórios` (nenhuma ocorrência) e `Agenda Psi`/`Visão Psi`/`VisaOpsi` (nenhuma ocorrência nos textos novos).
- [ ] **Step 6: Commit** `feat: landing do VisaOpsi na home` e informar ao Raul as pendências do spec (endpoint e payload, nome da marca).
