export type Pergunta = { pergunta: string; resposta: string }

// Fonte única: a página exibe estas perguntas e o JSON-LD (lib/seo.ts) usa as
// mesmas, como o Google exige. Só afirme o que o produto já cumpre hoje.
export const FAQ: Pergunta[] = [
  {
    pergunta: 'O que é o Visaopsi?',
    resposta:
      'O Visaopsi é um sistema de gestão para psicólogos autônomos. Reúne agenda com atendimentos recorrentes, cadastro de pacientes, controle de pagamento por sessão e agendamento online feito pelo próprio paciente.',
  },
  {
    pergunta: 'O Visaopsi é um prontuário eletrônico?',
    resposta:
      'Não. O Visaopsi organiza agenda, pacientes e cobranças e não substitui o registro clínico do atendimento.',
  },
  {
    pergunta: 'Como funciona o programa de parceiros?',
    resposta:
      'Você faz a inscrição, analisamos o perfil e os selecionados usam o sistema gratuitamente por 30 dias, com possibilidade de prorrogação. Em troca, pedimos feedback para orientar as melhorias. As vagas são limitadas.',
  },
  {
    pergunta: 'O paciente precisa informar o motivo da consulta?',
    resposta:
      'Não. O sistema não pede o motivo da consulta ao paciente, o que reduz a quantidade de informação sensível armazenada.',
  },
  {
    pergunta: 'Posso exportar ou excluir os dados de um paciente?',
    resposta:
      'Sim. É possível exportar os dados de cada paciente (portabilidade) e solicitar a exclusão deles, de acordo com a LGPD.',
  },
  {
    pergunta: 'Quais funcionalidades ainda estão em desenvolvimento?',
    resposta:
      'Estão em desenvolvimento a integração com o Asaas para controlar pagamentos dentro da plataforma, as anotações do paciente para a próxima consulta e a automação de confirmações e lembretes por WhatsApp. A ordem de entrega depende do feedback dos parceiros.',
  },
]
