# Design: Integração Google Sheets para Captura de Leads

**Data:** 2026-06-15
**Projeto:** ConsultorioPleno — Landing Page PSI
**Fase:** Validação

---

## Contexto

Durante a fase de validação, o objetivo é coletar dados dos usuários que completam o quiz de diagnóstico do consultório. A arquitetura deve ser a mais simples possível — sem ferramentas de automação externas (Make, Zapier, n8n).

A integração anterior encaminhava os dados para um webhook externo configurável. Esta spec substitui esse mecanismo por gravação direta no Google Sheets via API oficial.

---

## Objetivo

- Remover a dependência de webhooks externos
- Salvar cada resposta do quiz como uma nova linha numa planilha Google Sheets
- Manter o fluxo do modal intacto (questionário, diagnóstico, lead, pesquisa final)
- Simplificar o texto e CTA da tela de confirmação final

---

## Abordagem escolhida

**`googleapis` (biblioteca oficial do Google)** com autenticação via Service Account (JWT).

Alternativas descartadas:
- Fetch direto na REST API do Google — sem dependências extras, mas requer implementar assinatura JWT manualmente (~40 linhas propensas a erro)
- `google-spreadsheet` (wrapper) — adiciona duas dependências sem vantagem para esse caso de uso

---

## Arquitetura

```
Quiz Modal (cliente)
  → POST /api/diagnostico (Next.js API Route — servidor)
    → lib/sheets.ts (servidor)
      → Google Sheets API (googleapis)
        → Planilha criada manualmente pelo usuário
```

Nenhum dado sensível toca o frontend. As credenciais do Service Account existem apenas no processo do servidor (variáveis de ambiente).

---

## Estrutura da planilha

A planilha é criada manualmente. O código faz append a partir da linha 2 (assumindo que a linha 1 é o cabeçalho, também criado manualmente).

### Colunas (ordem exata)

| # | Coluna | Fonte |
|---|--------|-------|
| 1 | createdAt | `new Date().toISOString()` |
| 2 | nome | `lead.nome` |
| 3 | email | `lead.email` |
| 4 | whatsapp | `lead.whatsapp` |
| 5 | metaFinanceira | `respostas.metaFinanceira` |
| 6 | pacientesAtivos | `respostas.pacientesAtivos` |
| 7 | valorSessao | `respostas.valorSessao` |
| 8 | exclusividade | `respostas.exclusividade` |
| 9 | captacao | `respostas.captacao` |
| 10 | dificuldade | `respostas.dificuldade` |
| 11 | instagram | `respostas.instagram` |
| 12 | objetivo | `respostas.objetivo` |
| 13 | nota | `diagnostico.nota` |
| 14 | gargalo | `diagnostico.gargalo` |
| 15 | faturamentoAtual | `diagnostico.atual` |
| 16 | pacientesNecessarios | `diagnostico.pacientesNecessarios` |
| 17 | funcionalidadesDesejadas | `pesquisa.funcionalidade.join(', ')` |
| 18 | precoAceitavel | `pesquisa.preco` |
| 19 | textoLivre | `pesquisa.problema` |
| 20 | utm_source | `origem.utm_source` |
| 21 | utm_medium | `origem.utm_medium` |
| 22 | utm_campaign | `origem.utm_campaign` |
| 23 | referrer | `origem.referrer` |

---

## Variáveis de ambiente

```env
# Removida
# DIAGNOSTICO_WEBHOOK_URL

# Mantida
NEXT_PUBLIC_AGENDAMENTO_URL=

# Novas
GOOGLE_SHEETS_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
```

`GOOGLE_PRIVATE_KEY` é armazenada como string com `\n` literal (formato das variáveis de ambiente). O código faz `replace(/\\n/g, '\n')` ao construir as credenciais para o formato PEM exigido pelo Google.

---

## Arquivos alterados

| Arquivo | Tipo | O que muda |
|---------|------|-----------|
| `lib/sheets.ts` | Novo | Encapsula auth e append no Google Sheets |
| `app/api/diagnostico/route.ts` | Alterado | Remove lógica de webhook, chama `appendLead` |
| `components/quiz-modal.tsx` | Alterado | Tela final: novo texto, CTA condicional |
| `.env.example` | Alterado | Remove `DIAGNOSTICO_WEBHOOK_URL`, adiciona vars do Google |

Nenhum outro arquivo é alterado. Questionário, diagnóstico e estrutura do modal ficam intactos.

---

## `lib/sheets.ts` — contrato

```ts
export async function appendLead(payload: {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: { funcionalidade: string[]; preco: string; problema: string }
  origem: OrigemTrafego
}): Promise<void>
```

- Lança erro imediatamente se `GOOGLE_SHEETS_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` ou `GOOGLE_PRIVATE_KEY` não estiverem definidas
- Usa `spreadsheets.values.append` com `valueInputOption: 'RAW'` e `insertDataOption: 'INSERT_ROWS'`
- O range alvo é `'A:W'` sem prefixo de aba, o que usa a primeira aba da planilha independente do nome — evita o problema de "Sheet1" vs "Página1" em planilhas criadas em PT-BR

---

## Tratamento de erros

| Cenário | Comportamento |
|---------|--------------|
| Variáveis de ambiente ausentes | Erro 500 com mensagem descritiva |
| Falha na API do Google (quota, auth, rede) | Erro 502, modal exibe mensagem de erro já existente |
| Sucesso | Status 200, `{ ok: true }`, modal avança para tela final |

---

## Tela final (após envio com sucesso)

**Título:** "Tudo pronto! Obrigado."

**Texto:** "Seu diagnóstico foi salvo com sucesso. Estamos conversando com psicólogos em início de carreira para construir a melhor solução possível."

**CTA (condicional — só exibido se `NEXT_PUBLIC_AGENDAMENTO_URL` estiver definida):**

> "Gostaria de compartilhar sua experiência em uma conversa rápida de 15 minutos?"
>
> [Agendar conversa]

Se a variável não estiver configurada, o bloco inteiro é omitido. Nenhum botão desabilitado.

**Linguagem:** colaborativa, não comercial. Evitar "demonstração", "vendas", "falar com especialista".

---

## O que está fora de escopo

- Criação automática da planilha ou do cabeçalho
- Dashboard administrativo
- Autenticação de usuários
- Banco de dados
- Alterações no questionário ou no cálculo do diagnóstico
