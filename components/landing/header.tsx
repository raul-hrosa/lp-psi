import Link from 'next/link'
import { VisaOpsiLogo } from '@/components/brand/visaopsi-logo'
import { APP_LOGIN_URL } from '@/lib/site'

const LINKS = [
  { href: '#funcionalidades', rotulo: 'Funcionalidades' },
  { href: '#programa', rotulo: 'Programa de parceiros' },
  { href: '#seguranca', rotulo: 'Segurança' },
]

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-brand-50/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-5">
        <Link href="/" aria-label="Visaopsi, página inicial">
          <VisaOpsiLogo className="h-7 sm:h-8" />
        </Link>
        <nav aria-label="Seções" className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-[#3f554e] transition-colors hover:text-brand-700"
            >
              {l.rotulo}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={APP_LOGIN_URL}
            className="rounded-lg border border-brand-700 px-3 py-2 text-sm whitespace-nowrap sm:px-4 font-semibold text-brand-700 transition-colors hover:bg-brand-100"
          >
            Acessar
          </a>
          <a
            href="#candidatura"
            className="rounded-lg bg-brand-700 px-3 py-2 text-sm whitespace-nowrap sm:px-4 font-semibold text-white transition-colors hover:bg-brand-800"
          >
            Seja parceiro
          </a>
        </div>
      </div>
    </header>
  )
}
