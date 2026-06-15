// Máscara de moeda no padrão brasileiro (R$ 1.234,56).
// Os dígitos digitados são tratados como centavos.
export function maskMoeda(value: string): string {
  const digitos = value.replace(/\D/g, '')
  if (!digitos) return ''
  const numero = Number(digitos) / 100
  return numero.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Converte um valor mascarado (ex.: "1.234,56") para número (1234.56).
export function parseMoeda(value: string): number {
  const digitos = value.replace(/\D/g, '')
  if (!digitos) return 0
  return Number(digitos) / 100
}

// Máscara de telefone/WhatsApp brasileiro: (11) 90000-0000.
export function maskTelefone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (d.length === 0) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
