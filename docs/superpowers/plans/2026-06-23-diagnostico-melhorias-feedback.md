# Diagnóstico VisaPsi — Melhorias com base em feedback de psicóloga

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement 7 improvements to the diagnosis flow: more accurate financial calculations, language aligned to the psychology profession, better interview CTA, contact preference capture, open feedback fields, and a strategic priority question.

**Architecture:** All changes are isolated to 4 files: `lib/diagnostico.ts` (types + question definitions + calculation), `lib/diagnostico-apresentacao.ts` (text generation), `lib/sheets.ts` (Google Sheets payload), and `components/quiz-modal.tsx` (all UI). No new files required.

**Tech Stack:** Next.js 14 App Router, React, TypeScript, Tailwind CSS, Google Sheets API v4, Vercel Analytics (`@vercel/analytics`).

## Global Constraints

- Never remove existing analytics `track()` calls — only add new ones.
- All Portuguese copy must match the spec exactly (accents, punctuation, spacing).
- Google Sheets row order is fixed; new columns are appended after column X (index 23). Range string must be updated from `A:X` to `A:Z`.
- The `Diagnostico` type is shared across 3 files — rename `pacientesNecessarios → atendimentosNecessarios` in all three atomically.
- The `Pesquisa` type is duplicated in `quiz-modal.tsx` and `sheets.ts` — both must be kept in sync.

---

## File Map

| File | What changes |
|------|-------------|
| `lib/diagnostico.ts` | Rename question id `pacientes→atendimentos`, update title/desc/placeholder; fix calculation (remove `sessoesMes×4`); rename `Diagnostico.pacientesNecessarios→atendimentosNecessarios`; add `opcoesMainPriority` export |
| `lib/diagnostico-apresentacao.ts` | Update `formatarPacientes→formatarAtendimentos`; update "distância até a meta" text; update one recommendation string |
| `lib/sheets.ts` | Update `Pesquisa` type (`problema→mainChallenge+mainPriority`); add `contactPreference` to `LeadPayload`; update row columns F, P, S; add columns Y (`contactPreference`) and Z (`mainPriority`); extend range to `A:Z` |
| `components/quiz-modal.tsx` | Add state `participacaoConfirmada`, `contactPreference`; update `Pesquisa` type; redesign `participacao` screen (A3+A4+A5); update `DiagnosticoView` cards (A1+A2); update `PesquisaView` questions (A6+A7); pass `contactPreference` in fetch payload |

---

## Task 1 — Update `lib/diagnostico.ts`

**Files:**
- Modify: `lib/diagnostico.ts`

**Interfaces:**
- Produces: `Diagnostico.atendimentosNecessarios: number` (replaces `pacientesNecessarios`)
- Produces: `opcoesMainPriority: OpcaoPergunta[]`
- Produces: question with `id: 'atendimentos'` (replaces `id: 'pacientes'`)

- [ ] **Step 1: Replace question `pacientes` definition**

In `lib/diagnostico.ts`, replace lines 31–36:

```typescript
  {
    id: 'pacientes',
    titulo: 'Quantos pacientes ativos você possui?',
    descricao: 'Considere apenas pacientes em atendimento recorrente.',
    tipo: 'numero',
    placeholder: '4',
  },
```

With:

```typescript
  {
    id: 'atendimentos',
    titulo: 'Quantos atendimentos você realiza em média por mês?',
    descricao: 'Ex.: 20 atendimentos/mês, 40 atendimentos/mês, 80 atendimentos/mês.',
    tipo: 'numero',
    placeholder: '40',
  },
```

- [ ] **Step 2: Rename `pacientesNecessarios` in the `Diagnostico` type**

Replace lines 110–116:

```typescript
export type Diagnostico = {
  nota: number
  gargalo: string
  meta: number
  atual: number
  pacientesNecessarios: number
}
```

With:

```typescript
export type Diagnostico = {
  nota: number
  gargalo: string
  meta: number
  atual: number
  atendimentosNecessarios: number
}
```

- [ ] **Step 3: Rewrite `calcularDiagnostico` to use monthly sessions directly**

Replace lines 126–172 (`export function calcularDiagnostico` through its closing brace):

```typescript
export function calcularDiagnostico(respostas: Respostas): Diagnostico {
  const meta = parseMoeda(respostas.meta ?? '')
  const atendimentos = Number((respostas.atendimentos ?? '').replace(/\D/g, '')) || 0
  const valorSessao = parseMoeda(respostas.valorSessao ?? '')

  const atual = atendimentos * valorSessao

  const atendimentosNecessarios =
    valorSessao > 0
      ? Math.max(0, Math.ceil(meta / valorSessao) - atendimentos)
      : 0

  let nota = meta > 0 ? Math.round((atual / meta) * 60) : 30
  nota = Math.min(nota, 60)

  if (respostas.instagram === 'ativo') nota += 12
  else if (respostas.instagram === 'parado') nota += 5

  if (respostas.exclusividade === 'sim') nota += 10
  else if (respostas.exclusividade === 'parcial') nota += 5

  const fontes = (respostas.captacao ?? '').split(',').filter(Boolean)
  let bonusCaptacao = 0
  if (fontes.includes('indicacao')) bonusCaptacao = Math.max(bonusCaptacao, 8)
  if (fontes.includes('instagram')) bonusCaptacao = Math.max(bonusCaptacao, 6)
  if (fontes.includes('plataformas')) bonusCaptacao = Math.max(bonusCaptacao, 4)
  if (fontes.length === 1 && fontes[0] === 'nenhum') bonusCaptacao = -5
  nota += bonusCaptacao

  nota = Math.max(12, Math.min(96, nota))

  const dificuldades = (respostas.dificuldade ?? '').split(',').filter(Boolean)
  const gargalo =
    rotulosGargalo[dificuldades[0]] || 'Captação de pacientes'

  return {
    nota,
    gargalo,
    meta,
    atual,
    atendimentosNecessarios,
  }
}
```

- [ ] **Step 4: Add `opcoesMainPriority` export after `opcoesPreco`**

After the `opcoesPreco` array (line 183–188), add:

```typescript
export const opcoesMainPriority: OpcaoPergunta[] = [
  { valor: 'mais-pacientes', rotulo: 'Conseguir mais pacientes' },
  { valor: 'aumentar-faturamento', rotulo: 'Aumentar meu faturamento' },
  { valor: 'organizar-rotina', rotulo: 'Organizar minha rotina' },
  { valor: 'melhorar-divulgacao', rotulo: 'Melhorar minha divulgação' },
  { valor: 'reduzir-cancelamentos', rotulo: 'Reduzir cancelamentos' },
  { valor: 'outro', rotulo: 'Outro' },
]
```

- [ ] **Step 5: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: errors ONLY about `pacientesNecessarios` references in the other two files (they will be fixed in Tasks 2–4). No errors within `diagnostico.ts` itself.

- [ ] **Step 6: Commit**

```bash
git add lib/diagnostico.ts
git commit -m "feat: replace pacientes question with atendimentos mensais; fix revenue calculation"
```

---

## Task 2 — Update `lib/diagnostico-apresentacao.ts`

**Files:**
- Modify: `lib/diagnostico-apresentacao.ts`

**Interfaces:**
- Consumes: `Diagnostico.atendimentosNecessarios` (from Task 1)
- Produces: no API changes — only internal text updated

- [ ] **Step 1: Rename `formatarPacientes` → `formatarAtendimentos` and update text**

Replace lines 76–80:

```typescript
function formatarPacientes(pacientesNecessarios: number): string {
  if (pacientesNecessarios === 0) return '0 pacientes adicionais'
  if (pacientesNecessarios === 1) return '1 paciente adicional'
  return `${pacientesNecessarios} pacientes adicionais`
}
```

With:

```typescript
function formatarAtendimentos(atendimentosNecessarios: number): string {
  if (atendimentosNecessarios === 0) return '0 atendimentos mensais'
  if (atendimentosNecessarios === 1) return '1 atendimento mensal'
  return `${atendimentosNecessarios} atendimentos mensais`
}
```

- [ ] **Step 2: Update destructuring and call site in `gerarResumoDiagnostico`**

Replace line 97:

```typescript
  const { nota, gargalo, meta, atual, pacientesNecessarios } = diagnostico
```

With:

```typescript
  const { nota, gargalo, meta, atual, atendimentosNecessarios } = diagnostico
```

Replace the "Distância até a meta" paragraph (lines 120–128):

```typescript
    {
      titulo: 'Distância até a meta',
      partes: [
        { texto: 'Hoje sua receita estimada é de ' },
        { texto: formatarReal(atual), destaque: true },
        { texto: ' por mês. Para chegar a ' },
        { texto: formatarReal(meta), destaque: true },
        { texto: ', faltam aproximadamente ' },
        { texto: formatarPacientes(pacientesNecessarios), destaque: true },
        { texto: '.' },
      ],
    },
```

With:

```typescript
    {
      titulo: 'Distância até a meta',
      partes: [
        { texto: 'Hoje sua receita estimada é de ' },
        { texto: formatarReal(atual), destaque: true },
        { texto: ' por mês. Para chegar a ' },
        { texto: formatarReal(meta), destaque: true },
        { texto: ', faltam aproximadamente ' },
        { texto: formatarAtendimentos(atendimentosNecessarios), destaque: true },
        { texto: '.' },
      ],
    },
```

- [ ] **Step 3: Update the "Organização financeira" recommendation**

In `conteudosPorGargalo['Organizacao financeira'].recomendacoes`, replace:

```typescript
      'Acompanhar pacientes ativos, sessões realizadas e faltas em uma planilha simples.',
```

With:

```typescript
      'Acompanhar atendimentos realizados, faltas e agenda mensal em uma planilha simples.',
```

- [ ] **Step 4: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: only remaining error should be `pacientesNecessarios` reference in `quiz-modal.tsx`.

- [ ] **Step 5: Commit**

```bash
git add lib/diagnostico-apresentacao.ts
git commit -m "feat: update presentation text to use atendimentos language"
```

---

## Task 3 — Update `lib/sheets.ts`

**Files:**
- Modify: `lib/sheets.ts`

**Interfaces:**
- Consumes: `Diagnostico.atendimentosNecessarios` (Task 1)
- Produces: `LeadPayload` with `contactPreference: string` and updated `Pesquisa` type

- [ ] **Step 1: Update the `Pesquisa` type**

Replace lines 5–9:

```typescript
type Pesquisa = {
  funcionalidade: string[]
  preco: string
  problema: string
}
```

With:

```typescript
type Pesquisa = {
  funcionalidade: string[]
  preco: string
  mainPriority: string
  mainChallenge: string
}
```

- [ ] **Step 2: Add `contactPreference` to `LeadPayload`**

Replace lines 11–18:

```typescript
export type LeadPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: Pesquisa
  querParticipar: string
  origem: OrigemTrafego
}
```

With:

```typescript
export type LeadPayload = {
  lead: { nome: string; email: string; whatsapp: string }
  respostas: Respostas
  diagnostico: Diagnostico
  pesquisa: Pesquisa
  querParticipar: string
  contactPreference: string
  origem: OrigemTrafego
}
```

- [ ] **Step 3: Update `appendLead` — destructure `contactPreference` and update row**

Replace line 40:

```typescript
  const { lead, respostas, diagnostico, pesquisa, querParticipar, origem } = payload
```

With:

```typescript
  const { lead, respostas, diagnostico, pesquisa, querParticipar, contactPreference, origem } = payload
```

Replace the entire `row` array (lines 42–67):

```typescript
  const row = [
    new Date().toISOString(),           // A  createdAt
    lead.nome,                          // B  nome
    lead.email,                         // C  email
    lead.whatsapp,                      // D  whatsapp
    respostas.meta ?? '',               // E  metaFinanceira
    respostas.atendimentos ?? '',       // F  atendimentosMensais
    respostas.valorSessao ?? '',        // G  valorSessao
    respostas.exclusividade ?? '',      // H  exclusividade
    respostas.captacao ?? '',           // I  captacao
    respostas.dificuldade ?? '',        // J  dificuldade
    respostas.instagram ?? '',          // K  instagram
    respostas.objetivo ?? '',           // L  objetivo
    diagnostico.nota,                   // M  nota
    diagnostico.gargalo,                // N  gargalo
    diagnostico.atual,                  // O  faturamentoAtual
    diagnostico.atendimentosNecessarios, // P atendimentosNecessarios
    pesquisa.funcionalidade.join(', '), // Q  funcionalidadesDesejadas
    pesquisa.preco,                     // R  precoAceitavel
    pesquisa.mainChallenge,             // S  mainChallenge
    origem.utm_source,                  // T  utm_source
    origem.utm_medium,                  // U  utm_medium
    origem.utm_campaign,                // V  utm_campaign
    origem.referrer,                    // W  referrer
    querParticipar,                     // X  querParticipar
    contactPreference,                  // Y  contactPreference
    pesquisa.mainPriority,              // Z  mainPriority
  ]
```

- [ ] **Step 4: Extend spreadsheet range from `A:X` to `A:Z`**

Replace line 70 (inside `sheets.spreadsheets.values.append`):

```typescript
    range: 'A:X',
```

With:

```typescript
    range: 'A:Z',
```

- [ ] **Step 5: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: only remaining errors are in `quiz-modal.tsx` (`pacientesNecessarios` + old `Pesquisa` type).

- [ ] **Step 6: Commit**

```bash
git add lib/sheets.ts
git commit -m "feat: extend sheets payload with contactPreference, mainPriority, mainChallenge; fix atendimentos column"
```

---

## Task 4 — Update `components/quiz-modal.tsx`

This is the largest task — UI changes covering all 7 alterações. Read the file fully before starting.

**Files:**
- Modify: `components/quiz-modal.tsx`

**Interfaces:**
- Consumes: `Diagnostico.atendimentosNecessarios` (Task 1)
- Consumes: `opcoesMainPriority` (Task 1)
- Consumes: `LeadPayload` shape with `contactPreference` (Task 3)

- [ ] **Step 1: Update imports to include `opcoesMainPriority`**

Replace the import from `@/lib/diagnostico` (lines 22–35):

```typescript
import {
  calcularDiagnostico,
  formatarReal,
  opcoesFuncionalidade,
  opcoesMainPriority,
  opcoesPreco,
  perguntas,
  type Diagnostico,
  type Respostas,
} from '@/lib/diagnostico'
```

- [ ] **Step 2: Update local `Pesquisa` type and `Etapa` type**

Replace line 40:

```typescript
type Etapa = 'questionario' | 'processando' | 'diagnostico' | 'lead' | 'participacao' | 'final'
type Pesquisa = { funcionalidade: string[]; preco: string; problema: string }
```

With:

```typescript
type Etapa = 'questionario' | 'processando' | 'diagnostico' | 'lead' | 'participacao' | 'final'
type Pesquisa = { funcionalidade: string[]; preco: string; mainPriority: string; mainChallenge: string }
```

- [ ] **Step 3: Add `participacaoConfirmada` and `contactPreference` state; update `pesquisa` initial state**

Replace lines 57–69:

```typescript
  const [etapa, setEtapa] = useState<Etapa>('questionario')
  const [indice, setIndice] = useState(0)
  const [respostas, setRespostas] = useState<Respostas>({})
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null)
  const [passoProc, setPassoProc] = useState(0)
  const [lead, setLead] = useState({ nome: '', email: '', whatsapp: '' })
  const [consentimento, setConsentimento] = useState(false)
  const [querParticipar, setQueryParticipar] = useState('')
  const [pesquisa, setPesquisa] = useState<Pesquisa>({
    funcionalidade: [],
    preco: '',
    problema: '',
  })
```

With:

```typescript
  const [etapa, setEtapa] = useState<Etapa>('questionario')
  const [indice, setIndice] = useState(0)
  const [respostas, setRespostas] = useState<Respostas>({})
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null)
  const [passoProc, setPassoProc] = useState(0)
  const [lead, setLead] = useState({ nome: '', email: '', whatsapp: '' })
  const [consentimento, setConsentimento] = useState(false)
  const [querParticipar, setQueryParticipar] = useState('')
  const [participacaoConfirmada, setParticipacaoConfirmada] = useState(false)
  const [contactPreference, setContactPreference] = useState('')
  const [pesquisa, setPesquisa] = useState<Pesquisa>({
    funcionalidade: [],
    preco: '',
    mainPriority: '',
    mainChallenge: '',
  })
```

- [ ] **Step 4: Update `resetar()` to clear new state**

Replace lines 84–94:

```typescript
  function resetar() {
    setEtapa('questionario')
    setIndice(0)
    setRespostas({})
    setDiagnostico(null)
    setPassoProc(0)
    setLead({ nome: '', email: '', whatsapp: '' })
    setConsentimento(false)
    setQueryParticipar('')
    setPesquisa({ funcionalidade: [], preco: '', problema: '' })
  }
```

With:

```typescript
  function resetar() {
    setEtapa('questionario')
    setIndice(0)
    setRespostas({})
    setDiagnostico(null)
    setPassoProc(0)
    setLead({ nome: '', email: '', whatsapp: '' })
    setConsentimento(false)
    setQueryParticipar('')
    setParticipacaoConfirmada(false)
    setContactPreference('')
    setPesquisa({ funcionalidade: [], preco: '', mainPriority: '', mainChallenge: '' })
  }
```

- [ ] **Step 5: Replace the `etapa === 'participacao'` block (Alterações 3, 4, 5)**

Replace lines 439–475 (the entire `{etapa === 'participacao' && (...)}`):

```typescript
        {etapa === 'participacao' && (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            {!participacaoConfirmada ? (
              <>
                <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-accent text-primary">
                  <Sparkles className="size-7" />
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  Gostaria de aprofundar esse diagnóstico?
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Estamos conversando com psicólogos para entender melhor os desafios
                  do início da carreira. Uma conversa rápida de 15 minutos pode nos
                  ajudar a construir soluções mais úteis para a profissão.
                </p>
                <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
                  <Button
                    size="lg"
                    onClick={() => {
                      track('Participacao Respondida', { querParticipar: 'Sim' })
                      setQueryParticipar('Sim')
                      setParticipacaoConfirmada(true)
                    }}
                  >
                    Quero conversar
                    <ArrowRight className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      track('Participacao Respondida', { querParticipar: 'Não' })
                      setQueryParticipar('Não')
                      setEtapa('final')
                    }}
                  >
                    Agora não
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-7" />
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  Obrigado pelo interesse!
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Estamos conversando com psicólogos para entender melhor os desafios
                  do início da carreira e validar possíveis soluções. Nossa equipe
                  analisará suas respostas e entrará em contato em até 48 horas úteis.
                </p>
                <div className="mt-8 w-full max-w-xs text-left">
                  <p className="text-sm font-medium text-foreground">
                    Como você prefere que entremos em contato?
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <OpcaoBotao
                      selecionado={contactPreference === 'whatsapp'}
                      rotulo="WhatsApp"
                      onClick={() => setContactPreference('whatsapp')}
                    />
                    <OpcaoBotao
                      selecionado={contactPreference === 'phone'}
                      rotulo="Ligação"
                      onClick={() => setContactPreference('phone')}
                    />
                  </div>
                  <Button
                    size="lg"
                    className="mt-6 w-full"
                    disabled={!contactPreference}
                    onClick={() => setEtapa('final')}
                  >
                    Continuar
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
```

- [ ] **Step 6: Pass `contactPreference` to `PesquisaView`**

Replace line 477–487 (the `etapa === 'final'` block):

```typescript
        {etapa === 'final' && diagnostico && (
          <PesquisaView
            diagnostico={diagnostico}
            lead={lead}
            pesquisa={pesquisa}
            respostas={respostas}
            querParticipar={querParticipar}
            contactPreference={contactPreference}
            setPesquisa={setPesquisa}
            onFinalizar={() => fechar(false)}
          />
        )}
```

- [ ] **Step 7: Update `DiagnosticoView` — fix `atendimentosNecessarios` + card labels (Alterações 1, 2)**

Replace lines 500 and 539–545 in `DiagnosticoView`:

Line 500 — update destructuring:
```typescript
  const { nota, gargalo, meta, atual, atendimentosNecessarios } = diagnostico
```

Lines 539–545 — update the "Pacientes para a meta" card:
```typescript
        <Cartao
          icone={<Users className="size-4" />}
          rotulo="Atendimentos para a meta"
          valor={
            atendimentosNecessarios === 0
              ? 'Meta de atendimentos atingida'
              : `Faltam ${atendimentosNecessarios} atendimentos`
          }
        />
```

- [ ] **Step 8: Update `PesquisaView` — props, type, questions (Alterações 6, 7)**

Replace the `PesquisaView` function signature (lines 652–668):

```typescript
function PesquisaView({
  diagnostico,
  lead,
  pesquisa,
  respostas,
  querParticipar,
  contactPreference,
  setPesquisa,
  onFinalizar,
}: {
  diagnostico: Diagnostico
  lead: { nome: string; email: string; whatsapp: string }
  pesquisa: Pesquisa
  respostas: Respostas
  querParticipar: string
  contactPreference: string
  setPesquisa: React.Dispatch<React.SetStateAction<Pesquisa>>
  onFinalizar: () => void
}) {
```

Update `completo` condition (line 672):

```typescript
  const completo = pesquisa.funcionalidade.length > 0 && !!pesquisa.preco && !!pesquisa.mainPriority
```

Update `enviarPesquisa` payload (lines 684–698) to include `contactPreference`:

```typescript
    const payload = {
      respostas,
      diagnostico,
      lead,
      pesquisa,
      querParticipar,
      contactPreference,
      enviadoEm: new Date().toISOString(),
      origem: capturarOrigemTrafego(),
    }
```

Replace the header text (lines 764–769):

```typescript
      <h2 className="text-balance text-xl font-semibold text-foreground">
        Antes de finalizar, queremos te ouvir
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Algumas perguntas para construirmos a solução ideal para você.
      </p>
```

Replace the existing textarea section (lines 803–821) with the two new questions (A7 + A6):

```typescript
      <div className="mt-6">
        <p className="text-sm font-medium text-foreground">
          Se você pudesse resolver apenas um problema da sua carreira hoje, qual seria?
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {opcoesMainPriority.map((op) => (
            <OpcaoBotao
              key={op.valor}
              selecionado={pesquisa.mainPriority === op.valor}
              rotulo={op.rotulo}
              onClick={() => setPesquisa((p) => ({ ...p, mainPriority: op.valor }))}
            />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <Label htmlFor="maior-desafio">
          Qual é o maior desafio que você enfrenta hoje na sua carreira?{' '}
          <span className="font-normal text-muted-foreground">(opcional)</span>
        </Label>
        <textarea
          id="maior-desafio"
          value={pesquisa.mainChallenge}
          maxLength={500}
          onChange={(e) =>
            setPesquisa((p) => ({ ...p, mainChallenge: e.target.value }))
          }
          placeholder="Ex.: Tenho dificuldade em conseguir pacientes, não sei quanto cobrar ou não consigo manter uma agenda cheia."
          className="mt-3 min-h-28 w-full resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {pesquisa.mainChallenge.length}/500
        </p>
      </div>
```

- [ ] **Step 9: TypeScript check — should now have zero errors**

```bash
npx tsc --noEmit
```

Expected: exit 0, no errors.

- [ ] **Step 10: Verify app builds**

```bash
npm run build
```

Expected: build completes successfully with no type errors.

- [ ] **Step 11: Commit**

```bash
git add components/quiz-modal.tsx
git commit -m "feat: redesign participacao screen, add contactPreference, mainPriority, mainChallenge; fix atendimentos UI labels"
```

---

## Self-Review Checklist

### Spec Coverage

| Alteração | Task | Status |
|-----------|------|--------|
| A1 — Replace "Pacientes Ativos" with "Atendimentos Mensais" | Task 1 (question def) + Task 4 (UI cards) | ✓ |
| A1 — Fix revenue calculation | Task 1 (remove sessoesMes×4) | ✓ |
| A2 — Language: atendimentos over pacientes | Task 2 (presentation text) + Task 4 (card labels) | ✓ |
| A3 — Confirmation message after expressing interest | Task 4 Step 5 (participacaoConfirmada state) | ✓ |
| A4 — Contact preference (WhatsApp / Ligação) | Task 3 (sheet column Y) + Task 4 Step 5 (UI) + Task 4 Step 8 (payload) | ✓ |
| A5 — Human CTA title + text | Task 4 Step 5 (new participacao copy) | ✓ |
| A6 — Open text mainChallenge | Task 3 (sheet column S) + Task 4 Step 8 (textarea) | ✓ |
| A7 — Strategic choice mainPriority | Task 1 (opcoesMainPriority) + Task 3 (sheet column Z) + Task 4 Step 8 (choice UI) | ✓ |

### Type Consistency Check

- `Diagnostico.atendimentosNecessarios`: defined in Task 1, consumed in Tasks 2, 3, 4 — consistent.
- `Pesquisa.mainPriority` / `Pesquisa.mainChallenge`: defined in Task 3 `sheets.ts` type and Task 4 `quiz-modal.tsx` type — both updated identically.
- `LeadPayload.contactPreference`: added in Task 3, sent from `PesquisaView` in Task 4 — consistent.
- `opcoesMainPriority`: exported in Task 1, imported in Task 4 — consistent.
- `respostas.atendimentos`: stored by quiz in `respostas['atendimentos']` (question id from Task 1), read in Task 3 column F — consistent.
