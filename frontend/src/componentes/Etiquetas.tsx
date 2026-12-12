import { COR_ETAPA, type Etapa, NOME_ETAPA } from '@/dominio/tipos'
import { cn } from '@/lib/cn'

export function EtiquetaEtapa({ etapa }: { etapa: Etapa }) {
  return (
    <span className="inline-flex h-7 items-center gap-2 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap" style={{ color: COR_ETAPA[etapa], background: `color-mix(in srgb, ${COR_ETAPA[etapa]} 13%, transparent)` }}>
      {NOME_ETAPA[etapa]}
    </span>
  )
}

export function Aderencia({ nota, className }: { nota: number; className?: string }) {
  return (
    <span title="Quanto a vaga combina com você, de 0 a 10" className={cn('inline-flex items-center gap-1.5 text-[13px] font-semibold tabular-nums', className)}>
      <span className="h-1.5 w-8 overflow-hidden rounded-full bg-suave" aria-hidden>
        <span className="block h-full rounded-full bg-tinta" style={{ width: `${nota * 10}%` }} />
      </span>
      <span className="sr-only">Combina </span>{nota}
    </span>
  )
}

export function Pagina({ titulo, texto, acao, children }: { titulo: string; texto?: string; acao?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-3 pb-10 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(28px,4vw,40px)] leading-[1.08] font-bold">{titulo}</h1>
          {texto && <p className="mt-2 max-w-[62ch] text-apagado">{texto}</p>}
        </div>
        {acao}
      </header>
      {children}
    </div>
  )
}
