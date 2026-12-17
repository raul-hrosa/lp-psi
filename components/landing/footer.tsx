import Link from 'next/link'
import { VisaOpsiLogo } from '@/components/brand/visaopsi-logo'
import { APP_LOGIN_URL } from '@/lib/site'

const COLUNAS = [
  {
    titulo: 'Produto',
    links: [
      { href: '#funcionalidades', rotulo: 'Funcionalidades' },
      { href: '#embreve', rotulo: 'Em breve' },
      { href: '#seguranca', rotulo: 'Segurança' },
    ],
  },
  {
    titulo: 'Programa de parceiros',
    links: [
      { href: '#programa', rotulo: 'Como funciona' },
      { href: '#candidatura', rotulo: 'Seja parceiro' },
    ],
  },
]

const linkClasse =
  'text-[15px] text-[#3f554e] transition-colors hover:text-brand-700'

export function Footer() {
  return (
    <footer className="bg-[#E8F5EE]">
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <VisaOpsiLogo className="h-9" />
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-[#3f554e]">
              Gestão prática de agenda, pacientes e cobranças para o consultório
              do psicólogo autônomo.
            </p>
          </div>
          {COLUNAS.map((col) => (
            <nav key={col.titulo} aria-label={col.titulo}>
              <h3 className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
                {col.titulo}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className={linkClasse}>
                      {l.rotulo}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
              Acesso
            </h3>
            <a
              href={APP_LOGIN_URL}
              className="mt-4 inline-block rounded-lg border border-brand-700 px-4 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
            >
              Área do participante
            </a>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-brand-200 pt-6 text-sm text-[#3f554e]">
          <p>© 2026 Visaopsi. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <Link href="/politica-de-privacidade" className="hover:text-brand-700">
              Política de privacidade
            </Link>
            <Link href="/termos-de-uso" className="hover:text-brand-700">
              Termos de uso
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
