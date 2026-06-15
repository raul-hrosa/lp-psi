export type OrigemTrafego = {
  utm_source: string
  utm_medium: string
  utm_campaign: string
  referrer: string
}

const STORAGE_KEY = 'consultorio-pleno-origem'

export function capturarOrigemTrafego(): OrigemTrafego {
  if (typeof window === 'undefined') {
    return {
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      referrer: '',
    }
  }

  const salvo = window.sessionStorage.getItem(STORAGE_KEY)
  if (salvo) return JSON.parse(salvo) as OrigemTrafego

  const params = new URLSearchParams(window.location.search)
  const origem = {
    utm_source: params.get('utm_source') ?? '',
    utm_medium: params.get('utm_medium') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
    referrer: document.referrer,
  }

  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(origem))
  return origem
}
