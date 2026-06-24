import { parseMoeda } from '@/lib/masks'

export type OpcaoPergunta = {
  valor: string
  rotulo: string
}

export type Pergunta = {
  id: string
  titulo: string
  descricao?: string
  tipo: 'numero' | 'opcoes'
  formato?: 'moeda'
  multipla?: boolean
  prefixo?: string
  placeholder?: string
  opcoes?: OpcaoPergunta[]
}

export const perguntas: Pergunta[] = [
  {
    id: 'meta',
    titulo: 'Qual sua meta de renda mensal?',
    descricao: 'Quanto você gostaria de faturar por mês com a psicologia.',
    tipo: 'numero',
    formato: 'moeda',
    prefixo: 'R$',
    placeholder: '8.000,00',
  },
  {
    id: 'atendimentos',
    titulo: 'Quantos atendimentos você realiza em média por mês?',
    descricao: 'Ex.: 20 atendimentos/mês, 40 atendimentos/mês, 80 atendimentos/mês.',
    tipo: 'numero',
    placeholder: '40',
  },
  {
    id: 'valorSessao',
    titulo: 'Qual o valor médio da sua sessão?',
    descricao: 'O valor que você cobra por atendimento individual.',
    tipo: 'numero',
    formato: 'moeda',
    prefixo: 'R$',
    placeholder: '120,00',
  },
  {
    id: 'tempoProfissao',
    titulo: 'Há quanto tempo você atua como psicólogo(a)?',
    tipo: 'opcoes',
    opcoes: [
      { valor: 'menos-1', rotulo: 'Menos de 1 ano' },
      { valor: '1-2', rotulo: 'De 1 a 2 anos' },
      { valor: '2-5', rotulo: 'De 2 a 5 anos' },
      { valor: '5-10', rotulo: 'De 5 a 10 anos' },
      { valor: 'mais-10', rotulo: 'Mais de 10 anos' },
    ],
  },
  {
    id: 'exclusividade',
    titulo: 'Você vive exclusivamente da psicologia?',
    tipo: 'opcoes',
    opcoes: [
      { valor: 'sim', rotulo: 'Sim, é minha única fonte de renda' },
      { valor: 'parcial', rotulo: 'Parcialmente, tenho outra renda' },
      { valor: 'nao', rotulo: 'Não, ainda é uma renda complementar' },
    ],
  },
  {
    id: 'captacao',
    titulo: 'Como a maioria dos pacientes chega até você?',
    descricao: 'Selecione todas as opções que se aplicam.',
    tipo: 'opcoes',
    multipla: true,
    opcoes: [
      { valor: 'indicacao', rotulo: 'Indicação de outros pacientes' },
      { valor: 'instagram', rotulo: 'Instagram ou redes sociais' },
      { valor: 'plataformas', rotulo: 'Plataformas (Doctoralia, Zenklub...)' },
      { valor: 'convenio', rotulo: 'Convênios ou clínicas' },
      { valor: 'nenhum', rotulo: 'Quase não chegam novos pacientes' },
    ],
  },
  {
    id: 'dificuldade',
    titulo: 'Quais suas maiores dificuldades hoje?',
    descricao: 'Selecione todas as opções que se aplicam.',
    tipo: 'opcoes',
    multipla: true,
    opcoes: [
      { valor: 'captacao', rotulo: 'Conseguir novos pacientes' },
      { valor: 'preco', rotulo: 'Definir o preço da sessão' },
      { valor: 'financas', rotulo: 'Organizar as finanças' },
      { valor: 'marketing', rotulo: 'Fazer marketing / aparecer' },
      { valor: 'constancia', rotulo: 'Manter constância nos atendimentos' },
      { valor: 'outro', rotulo: 'Outro' },
    ],
  },
  {
    id: 'instagram',
    titulo: 'Você possui perfil profissional no Instagram?',
    tipo: 'opcoes',
    opcoes: [
      { valor: 'ativo', rotulo: 'Sim, e posto com frequência' },
      { valor: 'parado', rotulo: 'Sim, mas está parado' },
      { valor: 'nao', rotulo: 'Não tenho perfil profissional' },
    ],
  },
  {
    id: 'objetivo',
    titulo: 'Qual seu principal objetivo para os próximos 12 meses?',
    tipo: 'opcoes',
    opcoes: [
      { valor: 'lotar', rotulo: 'Lotar minha agenda de atendimentos' },
      { valor: 'viver', rotulo: 'Viver exclusivamente da psicologia' },
      { valor: 'aumentar', rotulo: 'Aumentar o valor da sessão' },
      { valor: 'autoridade', rotulo: 'Construir autoridade na minha área' },
      { valor: 'organizar', rotulo: 'Organizar e profissionalizar o consultório' },
    ],
  },
]

export type Respostas = Record<string, string>

export type Diagnostico = {
  nota: number
  gargalo: string
  meta: number
  atual: number
  atendimentosNecessarios: number
}

const rotulosGargalo: Record<string, string> = {
  captacao: 'Captação de pacientes',
  preco: 'Precificação da sessão',
  financas: 'Organização financeira',
  marketing: 'Presença e marketing',
  constancia: 'Constância nos atendimentos',
}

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

export const opcoesFuncionalidade: OpcaoPergunta[] = [
  { valor: 'pacientes', rotulo: 'Conseguir pacientes' },
  { valor: 'financas', rotulo: 'Organizar finanças' },
  { valor: 'preco', rotulo: 'Definir preço da sessão' },
  { valor: 'marketing', rotulo: 'Marketing para Instagram' },
  { valor: 'indicacoes', rotulo: 'Receber indicações' },
  { valor: 'carreira', rotulo: 'Planejamento de carreira' },
]

export const opcoesPreco: OpcaoPergunta[] = [
  { valor: '0', rotulo: 'Não pagaria' },
  { valor: '19', rotulo: 'Até R$19' },
  { valor: '49', rotulo: 'Até R$49' },
  { valor: '99', rotulo: 'Até R$99' },
  { valor: '100+', rotulo: 'Mais de R$99' },
]

export const opcoesMainPriority: OpcaoPergunta[] = [
  { valor: 'mais-pacientes', rotulo: 'Conseguir mais pacientes' },
  { valor: 'aumentar-faturamento', rotulo: 'Aumentar meu faturamento' },
  { valor: 'organizar-rotina', rotulo: 'Organizar minha rotina' },
  { valor: 'melhorar-divulgacao', rotulo: 'Melhorar minha divulgação' },
  { valor: 'reduzir-cancelamentos', rotulo: 'Reduzir cancelamentos' },
  { valor: 'outro', rotulo: 'Outro' },
]

export function formatarReal(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}
