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
    foco: 'captacao, indicacoes e posicionamento profissional',
    recomendacoes: [
      'Criar ou atualizar seu perfil profissional no Instagram nesta semana.',
      'Solicitar indicacoes para pelo menos 3 pacientes satisfeitos este mes.',
      'Definir uma meta de conquistar 2 novos pacientes por mes.',
      'Acompanhar semanalmente quais canais geram conversas com potenciais pacientes.',
    ],
  },
  'Precificacao da sessao': {
    desafio: 'cobrar um valor alinhado com sua meta e com o valor do seu trabalho',
    foco: 'precificacao, custos e posicionamento',
    recomendacoes: [
      'Revisar seus custos mensais e definir o faturamento minimo necessario.',
      'Pesquisar pelo menos 5 referencias de preco na sua regiao ou nicho.',
      'Definir um valor-alvo para novos pacientes nos proximos 30 dias.',
      'Reavaliar sua comunicacao para deixar claro quem voce atende e como ajuda.',
    ],
  },
  'Organizacao financeira': {
    desafio: 'entender os numeros do consultorio para tomar decisoes com mais seguranca',
    foco: 'controle financeiro, previsibilidade e acompanhamento mensal',
    recomendacoes: [
      'Registrar todas as entradas e despesas do consultorio esta semana.',
      'Definir uma meta mensal de faturamento e revisar o progresso toda sexta-feira.',
      'Acompanhar pacientes ativos, sessoes realizadas e faltas em uma planilha simples.',
      'Separar uma conta ou categoria especifica para os custos do consultorio.',
    ],
  },
  'Presenca e marketing': {
    desafio: 'ser encontrado e lembrado por pessoas que podem se tornar pacientes',
    foco: 'conteudo, consistencia e clareza de posicionamento',
    recomendacoes: [
      'Atualizar sua bio com publico atendido, abordagem e forma de contato.',
      'Criar 3 conteudos educativos por semana sobre duvidas frequentes do seu publico.',
      'Definir 2 temas principais para reforcar sua autoridade nos proximos 30 dias.',
      'Acompanhar quais publicacoes geram mensagens, salvamentos ou agendamentos.',
    ],
  },
  'Constancia nos atendimentos': {
    desafio: 'manter uma agenda mais estavel e reduzir os vazios entre atendimentos',
    foco: 'recorrencia, retencao e acompanhamento da agenda',
    recomendacoes: [
      'Mapear os principais motivos de cancelamento dos ultimos 30 dias.',
      'Definir combinados claros de frequencia e remarcacao com pacientes ativos.',
      'Acompanhar semanalmente faltas, remarcacoes e horarios vagos.',
      'Reservar 2 blocos por semana para captacao, mesmo quando a agenda estiver cheia.',
    ],
  },
}

function obterConteudoGargalo(gargalo: string): ConteudoGargalo {
  return conteudosPorGargalo[gargalo] ?? conteudosPorGargalo['Captacao de pacientes']
}

function formatarPacientes(pacientesNecessarios: number): string {
  if (pacientesNecessarios === 0) return '0 pacientes adicionais'
  if (pacientesNecessarios === 1) return '1 paciente adicional'
  return `${pacientesNecessarios} pacientes adicionais`
}

export function gerarMensagemMaturidade(nota: number): string {
  if (nota <= 39) {
    return 'Seu consultorio esta dando os primeiros passos.'
  }

  if (nota <= 69) {
    return 'Voce esta construindo as bases do seu consultorio.'
  }

  return 'Seu consultorio ja tem uma boa base e pode ganhar mais previsibilidade.'
}

export function gerarResumoDiagnostico(
  diagnostico: Diagnostico,
): ParagrafoResumo[] {
  const { nota, gargalo, meta, atual, pacientesNecessarios } = diagnostico
  const conteudo = obterConteudoGargalo(gargalo)

  return [
    {
      titulo: 'Situacao atual do consultorio',
      partes: [
        { texto: gerarMensagemMaturidade(nota) },
        { texto: ' Sua maturidade atual e ' },
        { texto: `${nota}/100`, destaque: true },
        { texto: '.' },
      ],
    },
    {
      titulo: 'Principal desafio',
      partes: [
        { texto: 'Com base nas suas respostas, o ponto que mais pede atencao e ' },
        { texto: gargalo, destaque: true },
        { texto: `. Na pratica, isso significa ${conteudo.desafio}.` },
      ],
    },
    {
      titulo: 'Distancia ate a meta',
      partes: [
        { texto: 'Hoje sua receita estimada e de ' },
        { texto: formatarReal(atual), destaque: true },
        { texto: ' por mes. Para chegar a ' },
        { texto: formatarReal(meta), destaque: true },
        { texto: ', faltam aproximadamente ' },
        { texto: formatarPacientes(pacientesNecessarios), destaque: true },
        { texto: '.' },
      ],
    },
    {
      titulo: 'Recomendacao geral',
      partes: [
        { texto: 'Seu proximo foco deve ser ' },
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
    'Plano personalizado para os proximos 90 dias',
    'Recomendacoes especificas para seu principal gargalo',
    'Comparacao com profissionais no mesmo estagio',
    'Convite para participar dos proximos testes',
  ]
}
