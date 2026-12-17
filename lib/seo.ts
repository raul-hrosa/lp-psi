import { FAQ } from './faq.ts'

const DESCRICAO =
  'Sistema de gestão para psicólogos autônomos: agenda com atendimentos recorrentes, cadastro de pacientes, controle de pagamento por sessão e agendamento online.'

/** JSON-LD da home. Sem avaliações nem preços inventados. */
export function dadosEstruturados(site: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${site}/#organizacao`,
        name: 'Visaopsi',
        url: site,
        logo: `${site}/icon-512.png`,
      },
      {
        '@type': 'WebSite',
        '@id': `${site}/#site`,
        name: 'Visaopsi',
        url: site,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${site}/#organizacao` },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${site}/#aplicativo`,
        name: 'Visaopsi',
        url: site,
        description: DESCRICAO,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: 'pt-BR',
        publisher: { '@id': `${site}/#organizacao` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'BRL',
          description:
            'Acesso gratuito por 30 dias, prorrogável, para psicólogos selecionados no programa de parceiros (vagas limitadas).',
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${site}/#perguntas`,
        mainEntity: FAQ.map((q) => ({
          '@type': 'Question',
          name: q.pergunta,
          acceptedAnswer: { '@type': 'Answer', text: q.resposta },
        })),
      },
    ],
  }
}
