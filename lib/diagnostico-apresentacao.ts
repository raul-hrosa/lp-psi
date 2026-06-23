import { formatarReal, type Diagnostico } from '@/lib/diagnostico'

export type ParteResumo = {
  texto: string
  destaque?: boolean
}

export type ParagrafoResumo = {
  titulo: string
  partes: ParteResumo[]
}

type ConteudoGargalo = {
  desafio: string
  foco: string
  recomendacoes: string[]
}

const conteudosPorGargalo: Record<string, ConteudoGargalo> = {
  'Captacao de pacientes': {
    desafio: 'conquistar novos pacientes com mais previsibilidade',
    foco: 'captação, indicações e posicionamento profissional',
    recomendacoes: [
      'Criar ou atualizar seu perfil profissional no Instagram nesta semana.',
      'Solicitar indicações para pelo menos 3 pacientes satisfeitos este mês.',
      'Definir uma meta de conquistar 2 novos pacientes por mês.',
      'Acompanhar semanalmente quais canais geram conversas com potenciais pacientes.',
    ],
  },
  'Precificacao da sessao': {
    desafio: 'cobrar um valor alinhado com sua meta e com o valor do seu trabalho',
    foco: 'precificação, custos e posicionamento',
    recomendacoes: [
      'Revisar seus custos mensais e definir o faturamento mínimo necessário.',
      'Pesquisar pelo menos 5 referências de preço na sua região ou nicho.',
      'Definir um valor-alvo para novos pacientes nos próximos 30 dias.',
      'Reavaliar sua comunicação para deixar claro quem você atende e como ajuda.',
    ],
  },
  'Organizacao financeira': {
    desafio: 'entender os números do consultório para tomar decisões com mais segurança',
    foco: 'controle financeiro, previsibilidade e acompanhamento mensal',
    recomendacoes: [
      'Registrar todas as entradas e despesas do consultório esta semana.',
      'Definir uma meta mensal de faturamento e revisar o progresso toda sexta-feira.',
      'Acompanhar atendimentos realizados, faltas e agenda mensal em uma planilha simples.',
      'Separar uma conta ou categoria específica para os custos do consultório.',
    ],
  },
  'Presenca e marketing': {
    desafio: 'ser encontrado e lembrado por pessoas que podem se tornar pacientes',
    foco: 'conteúdo, consistência e clareza de posicionamento',
    recomendacoes: [
      'Atualizar sua bio com público atendido, abordagem e forma de contato.',
      'Criar 3 conteúdos educativos por semana sobre dúvidas frequentes do seu público.',
      'Definir 2 temas principais para reforçar sua autoridade nos próximos 30 dias.',
      'Acompanhar quais publicações geram mensagens, salvamentos ou agendamentos.',
    ],
  },
  'Constancia nos atendimentos': {
    desafio: 'manter uma agenda mais estável e reduzir os vazios entre atendimentos',
    foco: 'recorrência, retenção e acompanhamento da agenda',
    recomendacoes: [
      'Mapear os principais motivos de cancelamento dos últimos 30 dias.',
      'Definir combinados claros de frequência e remarcação com pacientes ativos.',
      'Acompanhar semanalmente faltas, remarcações e horários vagos.',
      'Reservar 2 blocos por semana para captação, mesmo quando a agenda estiver cheia.',
    ],
  },
}

function obterConteudoGargalo(gargalo: string): ConteudoGargalo {
  return conteudosPorGargalo[gargalo] ?? conteudosPorGargalo['Captacao de pacientes']
}

function formatarAtendimentos(atendimentosNecessarios: number): string {
  if (atendimentosNecessarios === 0) return '0 atendimentos mensais'
  if (atendimentosNecessarios === 1) return '1 atendimento mensal'
  return `${atendimentosNecessarios} atendimentos mensais`
}

export function gerarMensagemMaturidade(nota: number): string {
  if (nota <= 39) {
    return 'Seu consultório está dando os primeiros passos.'
  }

  if (nota <= 69) {
    return 'Você está construindo as bases do seu consultório.'
  }

  return 'Seu consultório já tem uma boa base e pode ganhar mais previsibilidade.'
}

export function gerarResumoDiagnostico(
  diagnostico: Diagnostico,
): ParagrafoResumo[] {
  const { nota, gargalo, meta, atual, atendimentosNecessarios } = diagnostico
  const conteudo = obterConteudoGargalo(gargalo)

  return [
    {
      titulo: 'Situação atual do consultório',
      partes: [
        { texto: gerarMensagemMaturidade(nota) },
        { texto: ' Sua maturidade atual é ' },
        { texto: `${nota}/100`, destaque: true },
        { texto: '.' },
      ],
    },
    {
      titulo: 'Principal desafio',
      partes: [
        { texto: 'Com base nas suas respostas, o ponto que mais pede atenção é ' },
        { texto: gargalo, destaque: true },
        { texto: `. Na prática, isso significa ${conteudo.desafio}.` },
      ],
    },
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
    {
      titulo: 'Recomendação geral',
      partes: [
        { texto: 'Seu próximo foco deve ser ' },
        { texto: conteudo.foco, destaque: true },
        { texto: ', antes de tentar resolver tudo ao mesmo tempo.' },
      ],
    },
  ]
}

export function gerarRecomendacoes(gargalo: string): string[] {
  return obterConteudoGargalo(gargalo).recomendacoes
}

export function gerarBeneficiosRelatorio(): string[] {
  return [
    'Você ajudará a definir as próximas funcionalidades da plataforma.',
    'Receberá novidades sobre a evolução do projeto.',
    'Poderá participar dos próximos testes.',
    'Poderá compartilhar sua experiência em uma conversa rápida.',
  ]
}
