# Agendamento por Google Meet — Spec

**Data:** 2026-06-23
**Status:** Aprovado

---

## Objetivo

Permitir que psicólogos que demonstraram interesse em conversar com a VisaPsi agendem uma reunião de 15 minutos por Google Meet diretamente no fluxo do diagnóstico, com verificação de disponibilidade em tempo real via Google Calendar API.

---

## Contexto do Fluxo Atual

Após clicar "Quero conversar" na etapa `participacao`, o usuário vê uma tela de confirmação com:
- Mensagem de agradecimento
- Preferência de contato: `whatsapp` ou `phone` (Ligação)

A opção "Ligação" será removida. O fluxo passa a oferecer **WhatsApp** ou **Google Meet**.

---

## Fluxo Completo

```
participacao
  → "Quero conversar" → participacaoConfirmada = true
    → [WhatsApp]    → etapa 'final' (survey)
    → [Google Meet] → etapa 'agendar'
      → picker de data (próximos 14 dias úteis)
      → picker de horário (slots livres via API)
      → "Confirmar agendamento" → POST /api/agendar
      → exibe meetLink + horário confirmado
      → "Continuar" → etapa 'final' (survey)

WhatsApp path (no submit do survey):
  → POST /api/diagnostico → cria evento all-day no Google Calendar da VisaPsi
```

---

## Nova Etapa: `'agendar'`

Inserida entre `'participacao'` e `'final'`, visível apenas quando `contactPreference === 'meet'`.

### Fase 1 — Seleção de data

- Grade com os próximos 14 dias úteis (segunda a sexta).
- Dias anteriores a hoje: desabilitados.
- Ao selecionar um dia: carrega os slots disponíveis via `GET /api/slots?date=YYYY-MM-DD`.

### Fase 2 — Seleção de horário

- Exibida após a data ser selecionada.
- Slots de 15 minutos entre 12:00 e 18:00 (24 opções: 12:00, 12:15, … 17:45).
- Slots ocupados no calendário da VisaPsi: desabilitados (cinza).
- Slots livres: clicáveis.

### Fase 3 — Confirmação

- Botão **"Confirmar agendamento"**: desabilitado até data + horário selecionados.
- Ao clicar: loading state → `POST /api/agendar`.
- Sucesso: exibe card com Meet link e horário confirmado.
- Botão **"Continuar"** aparece após confirmação bem-sucedida → vai para `'final'`.
- Erro: mensagem inline + botão de nova tentativa.

---

## Novo Componente: `components/slot-picker.tsx`

Props:
```typescript
type SlotPickerProps = {
  onConfirmar: (meetLink: string, startTime: string) => void
  lead: { nome: string; email: string; whatsapp: string }
}
```

Estado interno:
- `dataSelecionada: string` (YYYY-MM-DD)
- `slotSelecionado: string` (HH:MM)
- `slots: { time: string; disponivel: boolean }[]`
- `carregandoSlots: boolean`
- `agendando: boolean`
- `meetLink: string`
- `confirmado: boolean`

---

## APIs

### `GET /api/slots?date=YYYY-MM-DD`

Consulta disponibilidade via `calendar.freebusy.query` para o calendário `GOOGLE_CALENDAR_ID` no intervalo 12:00–18:00 do dia solicitado (fuso: `America/Sao_Paulo`).

Retorna:
```json
{
  "slots": [
    { "time": "12:00", "disponivel": true },
    { "time": "12:15", "disponivel": false },
    ...
  ]
}
```

Apenas dias úteis (seg–sex) são aceitos. Datas passadas ou fins de semana retornam 400.

### `POST /api/agendar`

Body:
```json
{
  "nome": "string",
  "email": "string",
  "whatsapp": "string",
  "slot": { "date": "YYYY-MM-DD", "time": "HH:MM" }
}
```

Passos:
1. Valida que o slot ainda está disponível (segunda checagem de freebusy).
2. Cria evento no Google Calendar da VisaPsi:
   - Título: `"Conversa VisaPsi — {nome}"`
   - Duração: 15 minutos
   - Attendee: `email` do psicólogo
   - `conferenceData.createRequest` → gera Meet link automaticamente
   - `conferenceDataVersion: 1` obrigatório na requisição
3. Retorna:
```json
{
  "meetLink": "https://meet.google.com/xxx-yyyy-zzz",
  "startTime": "2026-06-24T14:00:00-03:00"
}
```

Erro se slot já ocupado: HTTP 409 com `{ "error": "slot_unavailable" }`.

### `POST /api/diagnostico` (modificação)

Quando `contactPreference === 'whatsapp'`:
- Cria evento all-day no calendário `GOOGLE_CALENDAR_ID`:
  - Título: `"WhatsApp — {nome}"`
  - Descrição: `"WhatsApp: {whatsapp}\nEmail: {email}"`
  - Sem Meet link, sem attendees, sem horário específico.

Quando `contactPreference === 'meet'`:
- Recebe `meetLink` e salva na planilha (coluna AB).
- Não cria evento adicional (já criado em `/api/agendar`).

---

## Modificações em `components/quiz-modal.tsx`

### Tipo `Etapa`
```typescript
type Etapa = 'questionario' | 'processando' | 'diagnostico' | 'lead' | 'participacao' | 'agendar' | 'final'
```

### Estado adicional
```typescript
const [meetLink, setMeetLink] = useState('')
const [meetStartTime, setMeetStartTime] = useState('')
```

### Tela `participacao` (confirmada)
Remove opção "Ligação". Mantém "WhatsApp" e adiciona "Google Meet".

- WhatsApp → `setEtapa('final')`
- Google Meet → `setEtapa('agendar')`

### Nova tela `'agendar'`
Renderiza `<SlotPicker lead={lead} onConfirmar={(link, time) => { setMeetLink(link); setMeetStartTime(time); setEtapa('final') }} />`

### Payload do submit final
Adiciona `meetLink` ao corpo do POST enviado em `PesquisaView`.

### `resetar()`
Adiciona `setMeetLink('')` e `setMeetStartTime('')`.

---

## Modificações em `lib/sheets.ts`

Nova coluna AB: `meetLink` — preenchida quando Meet, vazia string quando WhatsApp.

Range estende de `A:Z` para `A:AB`.

`LeadPayload` recebe campo adicional: `meetLink: string`.

---

## Nova Biblioteca: `lib/calendar.ts`

Funções exportadas:
```typescript
export async function getAvailableSlots(date: string): Promise<{ time: string; disponivel: boolean }[]>
export async function criarEventoMeet(params: { nome: string; email: string; slot: { date: string; time: string } }): Promise<{ meetLink: string; startTime: string }>
export async function criarLembreteWhatsApp(params: { nome: string; email: string; whatsapp: string }): Promise<void>
```

Reutiliza as credenciais da service account (`GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`) com scope adicional `https://www.googleapis.com/auth/calendar`.

Fuso horário: `America/Sao_Paulo` em todas as operações.

---

## Variáveis de Ambiente

### Novas (`.env.local` e `.env.example`)
```
GOOGLE_CALENDAR_ID=f49a0209ebd3a0ba8d3fccdd145a1c74c4314c3b6f27b4def73aef0f68a32f6e@group.calendar.google.com
```

### Removida
```
NEXT_PUBLIC_AGENDAMENTO_URL
```
(substituída pelo fluxo interno — remover de `.env.example` e de `quiz-modal.tsx`)

### Pré-requisito manual
O calendário `GOOGLE_CALENDAR_ID` deve ser compartilhado com `GOOGLE_SERVICE_ACCOUNT_EMAIL` com permissão **"Fazer alterações nos eventos"** no Google Calendar.

---

## Critérios de Sucesso

- Psicólogo pode agendar uma reunião de 15 min por Meet sem sair do fluxo do diagnóstico.
- Slots ocupados no calendário da VisaPsi não são oferecidos.
- O psicólogo recebe convite no email com link do Meet.
- Escolha por WhatsApp cria lembrete no calendário da VisaPsi com número de contato.
- `meetLink` salvo na planilha quando agendamento por Meet.
- Zero erros de TypeScript após implementação.
