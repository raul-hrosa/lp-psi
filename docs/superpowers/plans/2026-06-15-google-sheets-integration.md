# Google Sheets Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir o envio de dados para webhook externo por gravação direta no Google Sheets via Service Account, e atualizar a tela de confirmação final do modal.

**Architecture:** A API Route `/api/diagnostico` deixa de encaminhar dados para um webhook externo e passa a chamar `lib/sheets.ts`, que autentica via GoogleAuth com Service Account e faz append de uma linha na planilha. Todo o processamento ocorre no servidor — nenhuma credencial toca o frontend.

**Tech Stack:** Next.js 16 App Router, `googleapis` npm package, Google Sheets API v4, TypeScript, pnpm.

---

## Arquivo modificados / criados

| Arquivo | Tipo | Responsabilidade |
|---------|------|-----------------|
| `lib/sheets.ts` | Novo | Auth Google + função `appendLead` |
| `app/api/diagnostico/route.ts` | Modificar | Remover webhook, chamar `appendLead` |
| `components/quiz-modal.tsx` | Modificar | Atualizar tela final (texto + CTA) |
| `.env.example` | Modificar | Remover `DIAGNOSTICO_WEBHOOK_URL`, adicionar 3 vars Google |

---

## Pré-requisito: estrutura da planilha

Antes de executar este plano, crie a planilha manualmente no Google Sheets com esta linha de cabeçalho na linha 1, colunas A a W:

```
createdAt | nome | email | whatsapp | metaFinanceira | pacientesAtivos | valorSessao | exclusividade | captacao | dificuldade | instagram | objetivo | nota | gargalo | faturamentoAtual | pacientesNecessarios | funcionalidadesDesejadas | precoAceitavel | textoLivre | utm_source | utm_medium | utm_campaign | referrer
```

O código faz append a partir da linha 2. Não é necessário nenhuma configuração adicional na planilha.

---

## Task 1: Instalar `googleapis`

**Files:**
- Modify: `package.json` (via pnpm)

- [ ] **Step 1: Instalar a dependência**

```bash
pnpm add googleapis
```

- [ ] **Step 2: Verificar instalação**

```bash
pnpm list googleapis
```

Esperado: linha com `googleapis X.X.X`

- [ ] **Step 3: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "feat: add googleapis dependency"
```

---

## Task 2: Criar `lib/sheets.ts`

**Files:**
- Create: `lib/sheets.ts`

- [ ] **Step 1: Criar o arquivo**

Criar `lib/sheets.ts` com o seguinte conteúdo:

```typescript
import { google } from 'googleapis'
import type { Diagnostico, Respostas } from '@/lib/diagnostico'
import type { OrigemTrafego } from '@/lib/trafego'

type Pesquisa = {
  funcionalidade: string[]
  preco: string
  problema: string
}

export type LeadPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: Pesquisa
  origem: OrigemTrafego
}

export async function appendLead(payload: LeadPayload): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEETS_ID
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const privateKey = process.env.GOOGLE_PRIVATE_KEY

  if (!sheetId || !email || !privateKey) {
    throw new Error(
      'Variáveis de ambiente ausentes: GOOGLE_SHEETS_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY',
    )
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: email,
      private_key: privateKey.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const { lead, respostas, diagnostico, pesquisa, origem } = payload

  const row = [
    new Date().toISOString(),           // createdAt
    lead.nome,                          // nome
    lead.email,                         // email
    lead.whatsapp,                      // whatsapp
    respostas.meta ?? '',               // metaFinanceira
    respostas.pacientes ?? '',          // pacientesAtivos
    respostas.valorSessao ?? '',        // valorSessao
    respostas.exclusividade ?? '',      // exclusividade
    respostas.captacao ?? '',           // captacao
    respostas.dificuldade ?? '',        // dificuldade
    respostas.instagram ?? '',          // instagram
    respostas.objetivo ?? '',           // objetivo
    diagnostico.nota,                   // nota
    diagnostico.gargalo,                // gargalo
    diagnostico.atual,                  // faturamentoAtual
    diagnostico.pacientesNecessarios,   // pacientesNecessarios
    pesquisa.funcionalidade.join(', '), // funcionalidadesDesejadas
    pesquisa.preco,                     // precoAceitavel
    pesquisa.problema,                  // textoLivre
    origem.utm_source,                  // utm_source
    origem.utm_medium,                  // utm_medium
    origem.utm_campaign,                // utm_campaign
    origem.referrer,                    // referrer
  ]

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'A:W',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}
```

- [ ] **Step 2: Verificar tipos com TypeScript**

```bash
npx tsc --noEmit
```

Esperado: sem erros (pode haver avisos sobre `ignoreBuildErrors` no next.config — normal).

- [ ] **Step 3: Commit**

```bash
git add lib/sheets.ts
git commit -m "feat: add Google Sheets appendLead integration"
```

---

## Task 3: Atualizar `app/api/diagnostico/route.ts`

**Files:**
- Modify: `app/api/diagnostico/route.ts`

A lógica atual lê `DIAGNOSTICO_WEBHOOK_URL` e faz fetch externo. Substituir pelo handler abaixo.

- [ ] **Step 1: Substituir o conteúdo do arquivo**

Reescrever `app/api/diagnostico/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { appendLead } from '@/lib/sheets'

export async function POST(request: Request) {
  const payload = await request.json()

  try {
    await appendLead(payload)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[api/diagnostico] erro ao salvar no Sheets:', error)
    return NextResponse.json(
      { ok: false, error: 'Não foi possível salvar o diagnóstico.' },
      { status: 502 },
    )
  }
}
```

- [ ] **Step 2: Verificar tipos**

```bash
npx tsc --noEmit
```

Esperado: sem erros.

- [ ] **Step 3: Commit**

```bash
git add app/api/diagnostico/route.ts
git commit -m "feat: replace webhook with Google Sheets in diagnostico route"
```

---

## Task 4: Atualizar tela final em `components/quiz-modal.tsx`

**Files:**
- Modify: `components/quiz-modal.tsx`

A tela `enviado === true` está no bloco `if (enviado) { return ... }` dentro de `PesquisaView` (aproximadamente linha 675). Substituir todo o bloco de retorno pelo novo conteúdo.

- [ ] **Step 1: Localizar o bloco `if (enviado)`**

Está dentro da função `PesquisaView`, antes do `return` principal. Começa com:

```tsx
if (enviado) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
```

- [ ] **Step 2: Substituir o bloco completo**

Substituir desde `if (enviado) {` até o `}` que fecha esse bloco (antes do `return` principal de `PesquisaView`) pelo seguinte:

```tsx
if (enviado) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-7" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">
        Tudo pronto! Obrigado.
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Seu diagnóstico foi salvo com sucesso. Estamos conversando com psicólogos
        em início de carreira para construir a melhor solução possível.
      </p>

      {agendamentoUrl && (
        <div className="mt-8 w-full rounded-2xl border border-border bg-secondary/60 p-5 text-left">
          <h3 className="text-base font-semibold text-foreground">
            Gostaria de compartilhar sua experiência?
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Uma conversa rápida de 15 minutos ajuda a construir a melhor solução
            para psicólogos em início de carreira.
          </p>
          <a
            href={agendamentoUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            onClick={() => track('Agendamento Clicado')}
          >
            <Calendar className="size-4" />
            Agendar conversa
          </a>
        </div>
      )}

      <Button size="lg" variant="secondary" className="mt-6" onClick={onFinalizar}>
        Concluir
      </Button>
    </div>
  )
}
```

- [ ] **Step 3: Verificar tipos**

```bash
npx tsc --noEmit
```

Esperado: sem erros.

- [ ] **Step 4: Commit**

```bash
git add components/quiz-modal.tsx
git commit -m "feat: update confirmation screen text and conditional CTA"
```

---

## Task 5: Atualizar `.env.example`

**Files:**
- Modify: `.env.example`

- [ ] **Step 1: Substituir o conteúdo**

Reescrever `.env.example`:

```env
# URL do Calendly para agendamento de entrevistas (opcional)
# Se não configurada, o botão de agendamento não é exibido
NEXT_PUBLIC_AGENDAMENTO_URL=

# Google Sheets — integração de captura de leads
# ID da planilha: retirar da URL https://docs.google.com/spreadsheets/d/<ID>/edit
GOOGLE_SHEETS_ID=

# E-mail do Service Account criado no Google Cloud Console
GOOGLE_SERVICE_ACCOUNT_EMAIL=

# Chave privada do Service Account (formato PEM, cole com as quebras de linha)
# No arquivo .env.local, use \n literal entre as linhas da chave
GOOGLE_PRIVATE_KEY=
```

- [ ] **Step 2: Commit**

```bash
git add .env.example
git commit -m "chore: update env example for Google Sheets integration"
```

---

## Task 6: Verificação de build e teste manual

**Files:** nenhum

- [ ] **Step 1: Criar `.env.local` com credenciais reais**

Copiar `.env.example` para `.env.local` e preencher com:
- `GOOGLE_SHEETS_ID` — ID da planilha (parte da URL entre `/d/` e `/edit`)
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` — e-mail do service account (termina em `@...iam.gserviceaccount.com`)
- `GOOGLE_PRIVATE_KEY` — chave privada completa do JSON do service account, com `\n` literais substituindo as quebras de linha
- `NEXT_PUBLIC_AGENDAMENTO_URL` — URL do Calendly (opcional)

> **Atenção:** A planilha precisa estar compartilhada com o `GOOGLE_SERVICE_ACCOUNT_EMAIL` com permissão de **Editor**.

- [ ] **Step 2: Rodar o build de produção**

```bash
pnpm build
```

Esperado: build concluído sem erros. Avisos de tipo podem aparecer por conta do `ignoreBuildErrors: true` no `next.config.mjs`.

- [ ] **Step 3: Iniciar o servidor de desenvolvimento**

```bash
pnpm dev
```

- [ ] **Step 4: Testar a API Route com curl**

Em outro terminal, enviar um payload de teste:

```bash
curl -X POST http://localhost:3000/api/diagnostico \
  -H "Content-Type: application/json" \
  -d '{
    "lead": { "nome": "Teste Silva", "email": "teste@exemplo.com", "whatsapp": "(11) 99999-9999" },
    "respostas": {
      "meta": "8.000,00",
      "pacientes": "4",
      "valorSessao": "150,00",
      "exclusividade": "sim",
      "captacao": "indicacao,instagram",
      "dificuldade": "captacao",
      "instagram": "ativo",
      "objetivo": "lotar"
    },
    "diagnostico": { "nota": 72, "gargalo": "Captação de pacientes", "meta": 8000, "atual": 2400, "pacientesNecessarios": 12 },
    "pesquisa": { "funcionalidade": ["pacientes", "financas"], "preco": "49", "problema": "Dificuldade em conseguir novos pacientes." },
    "origem": { "utm_source": "teste", "utm_medium": "", "utm_campaign": "", "referrer": "" }
  }'
```

Esperado: `{"ok":true}`

- [ ] **Step 5: Verificar na planilha**

Abrir a planilha no Google Sheets e confirmar que uma nova linha foi criada com os dados do payload de teste na linha 2.

- [ ] **Step 6: Testar o fluxo completo no browser**

Acessar `http://localhost:3000`, completar o quiz do início ao fim, preencher os dados de lead e enviar a pesquisa final.

Verificar:
- Tela de confirmação exibe "Tudo pronto! Obrigado." e o novo texto
- Botão "Agendar conversa" aparece (se `NEXT_PUBLIC_AGENDAMENTO_URL` configurada) ou some completamente (se não configurada)
- Nova linha aparece na planilha com todos os 23 campos preenchidos

---

## Guia rápido: criar Service Account no Google Cloud

Para referência do executor do plano:

1. Acessar [console.cloud.google.com](https://console.cloud.google.com)
2. Criar ou selecionar um projeto
3. Ativar a **Google Sheets API** em "APIs e serviços"
4. Em "Credenciais" → "Criar credenciais" → "Conta de serviço"
5. Dar um nome, criar, não precisa de papel/role
6. Abrir a conta de serviço criada → aba "Chaves" → "Adicionar chave" → JSON
7. O arquivo JSON baixado contém `client_email` e `private_key`
8. Compartilhar a planilha com o `client_email` como **Editor**
9. Copiar `private_key` para `GOOGLE_PRIVATE_KEY` no `.env.local` (manter os `\n` literais)
