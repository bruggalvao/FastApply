import { DndContext, type DragEndEvent, DragOverlay, KeyboardSensor, MouseSensor, type CollisionDetection, pointerWithin, rectIntersection, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { useVirtualizer } from '@tanstack/react-virtual'
import * as m from 'motion/react-m'
import { memo, useMemo, useRef, useState } from 'react'
import { agruparPorEtapa } from '@/dominio/funil'
import { type Candidatura, COR_ETAPA, ETAPAS, type Etapa, NOME_ETAPA } from '@/dominio/tipos'
import { useLoja } from '@/estado/loja'
import { useTela } from '@/estado/tela'
import { cn } from '@/lib/cn'
import { haQuanto } from '@/lib/datas'
import { LogoEmpresa } from './Empresa'
import { Aderencia } from './Etiquetas'

const ALTURA_CARTAO = 118

const acharColuna: CollisionDetection = (args) => {
  const sobOPonteiro = pointerWithin(args)
  return sobOPonteiro.length > 0 ? sobOPonteiro : rectIntersection(args)
}

function Miolo({ candidatura: c }: { candidatura: Candidatura }) {
  return (
    <>
      <span className="flex items-center gap-3">
        <LogoEmpresa nome={c.empresa} className="size-9 rounded-xl text-[15px]" />
        <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{c.empresa}</b><span className="block truncate text-[13px] text-apagado">{c.cargo}</span></span>
      </span>
      <span className="mt-auto flex items-center justify-between text-[13px] text-apagado"><span>{c.plataforma}, {haQuanto(c.atualizadaEm)}</span><Aderencia nota={c.aderencia} className="text-tinta" /></span>
    </>
  )
}

const Cartao = memo(function Cartao({ candidatura }: { candidatura: Candidatura }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: candidatura.id })
  const abrir = useTela((s) => s.abrir)
  return (
    <button ref={setNodeRef} type="button" {...attributes} {...listeners} aria-roledescription="cartão que arrasta" onClick={(e) => abrir({ tipo: 'candidatura', id: candidatura.id }, e.currentTarget)} className={cn('flex h-[110px] w-full flex-col rounded-[20px] bg-cartao p-3.5 text-left transition-[opacity,box-shadow] hover:shadow-[0_0_0_2px_var(--linha)]', isDragging && 'opacity-30')}>
      <Miolo candidatura={candidatura} />
    </button>
  )
})

function Coluna({ etapa, candidaturas }: { etapa: Etapa; candidaturas: Candidatura[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: etapa })
  const rolagem = useRef<HTMLDivElement>(null)
  const virtual = useVirtualizer({ count: candidaturas.length, getScrollElement: () => rolagem.current, estimateSize: () => ALTURA_CARTAO, overscan: 4, getItemKey: (i) => candidaturas[i].id })
  return (
    <section ref={setNodeRef} aria-label={NOME_ETAPA[etapa]} className={cn('flex w-[276px] shrink-0 flex-col rounded-[26px] bg-suave transition-shadow', isOver && 'shadow-[inset_0_0_0_3px_var(--sol)]')}>
      <h2 className="flex items-center gap-2 px-4 pt-4 pb-3 text-[15px] font-bold tracking-normal">
        <span className="size-2.5 rounded-full" style={{ background: COR_ETAPA[etapa] }} aria-hidden />{NOME_ETAPA[etapa]}
        <m.span key={candidaturas.length} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="ml-auto font-semibold text-apagado tabular-nums">{candidaturas.length}</m.span>
      </h2>
      <div ref={rolagem} className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {candidaturas.length === 0 && <p className="px-4 py-8 text-center text-sm text-apagado">Arraste um cartão para cá</p>}
        <ul className="relative" style={{ height: virtual.getTotalSize() }}>
          {virtual.getVirtualItems().map((item) => (
            <li key={item.key} className="absolute inset-x-0 top-0" style={{ transform: `translateY(${item.start}px)` }}><Cartao candidatura={candidaturas[item.index]} /></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Quadro({ candidaturas }: { candidaturas: Candidatura[] }) {
  const mover = useLoja((s) => s.mover)
  const [arrastada, setArrastada] = useState<Candidatura | null>(null)
  const grupos = useMemo(() => agruparPorEtapa(candidaturas), [candidaturas])
  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
    useSensor(KeyboardSensor, { keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] } }),
  )
  const soltar = ({ active, over }: DragEndEvent) => {
    setArrastada(null)
    const destino = ETAPAS.find((etapa) => etapa === over?.id)
    if (destino) mover(String(active.id), destino)
  }
  return (
    <DndContext sensors={sensores} collisionDetection={acharColuna} onDragStart={({ active }) => setArrastada(candidaturas.find((c) => c.id === active.id) ?? null)} onDragCancel={() => setArrastada(null)} onDragEnd={soltar}>
      <div className="-mx-4 flex min-h-0 flex-1 gap-3 overflow-x-auto px-4 pb-4 lg:-mx-8 lg:px-8">
        {ETAPAS.map((etapa) => <Coluna key={etapa} etapa={etapa} candidaturas={grupos[etapa]} />)}
      </div>
      <DragOverlay dropAnimation={null}>
        {arrastada && <m.div initial={{ rotate: 0, scale: 1 }} animate={{ rotate: 3, scale: 1.04 }} className="flex h-[110px] cursor-grabbing flex-col rounded-[20px] bg-cartao p-3.5 shadow-2xl"><Miolo candidatura={arrastada} /></m.div>}
      </DragOverlay>
    </DndContext>
  )
}
