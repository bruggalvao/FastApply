import { useVirtualizer } from '@tanstack/react-virtual'
import { memo, useRef } from 'react'
import type { Candidatura } from '@/dominio/tipos'
import { useTela } from '@/estado/tela'
import { haQuanto } from '@/lib/datas'
import { LogoEmpresa } from './Empresa'
import { Aderencia, EtiquetaEtapa } from './Etiquetas'

const ALTURA_LINHA = 68

const Linha = memo(function Linha({ candidatura: c }: { candidatura: Candidatura }) {
  const abrir = useTela((s) => s.abrir)
  return (
    <button type="button" onClick={(e) => abrir({ tipo: 'candidatura', id: c.id }, e.currentTarget)} className="flex h-[62px] w-full items-center gap-4 rounded-2xl bg-cartao px-3 text-left transition-colors hover:bg-suave sm:px-4">
      <LogoEmpresa nome={c.empresa} />
      <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{c.empresa}</b><span className="block truncate text-sm text-apagado">{c.cargo}</span></span>
      <span className="hidden w-24 text-sm text-apagado md:block">{c.plataforma}</span>
      <Aderencia nota={c.aderencia} className="hidden w-16 md:inline-flex" />
      <span className="hidden w-24 text-sm text-apagado sm:block">{haQuanto(c.enviadaEm)}</span>
      <span className="flex justify-end sm:w-24"><EtiquetaEtapa etapa={c.etapa} /></span>
    </button>
  )
})

export function Lista({ candidaturas }: { candidaturas: Candidatura[] }) {
  const rolagem = useRef<HTMLDivElement>(null)
  const virtual = useVirtualizer({ count: candidaturas.length, getScrollElement: () => rolagem.current, estimateSize: () => ALTURA_LINHA, overscan: 8, getItemKey: (i) => candidaturas[i].id })
  return (
    <div ref={rolagem} className="min-h-0 flex-1 overflow-y-auto">
      <ul className="relative" style={{ height: virtual.getTotalSize() }}>
        {virtual.getVirtualItems().map((item) => (
          <li key={item.key} className="absolute inset-x-0 top-0" style={{ transform: `translateY(${item.start}px)` }}><Linha candidatura={candidaturas[item.index]} /></li>
        ))}
      </ul>
    </div>
  )
}
