import * as m from 'motion/react-m'
import { useMemo } from 'react'
import { enviadasNoDia } from '@/dominio/funil'
import { useAparencia } from '@/estado/aparencia'
import { useAts } from '@/estado/ats'
import { useIntegracoes, useRoboAtivo } from '@/estado/integracoes'
import { META_DO_DIA, useLoja } from '@/estado/loja'
import type { Rota } from '@/estado/rota'
import { cn } from '@/lib/cn'
import { BotaoTema } from './BotaoTema'
import { Dica } from './Dica'
import { Pet } from './fluid/pet/Pet'
import { SpringSwitch } from './fluid/spring-switch/SpringSwitch'
import { Animado, type IconeAnimado } from './icones/Animado'
import { BotIcon } from './icones/bot'
import { CalendarDaysIcon } from './icones/calendar-days'
import { ChartColumnIncreasingIcon } from './icones/chart-column-increasing'
import { HomeIcon } from './icones/home'
import { LayersIcon } from './icones/layers'
import { MessageCircleIcon } from './icones/message-circle'
import { PanelLeftCloseIcon } from './icones/panel-left-close'
import { PanelLeftOpenIcon } from './icones/panel-left-open'
import { PlugZapIcon } from './icones/plug-zap'
import { UserIcon } from './icones/user'

const ITENS: { rota: Rota; nome: string; icone: IconeAnimado }[] = [
  { rota: 'hoje', nome: 'Hoje', icone: HomeIcon },
  { rota: 'candidaturas', nome: 'Candidaturas', icone: LayersIcon },
  { rota: 'fila', nome: 'Fila do robô', icone: BotIcon },
  { rota: 'agenda', nome: 'Agenda', icone: CalendarDaysIcon },
  { rota: 'analises', nome: 'Análises', icone: ChartColumnIncreasingIcon },
  { rota: 'mentor', nome: 'Mentor IA', icone: MessageCircleIcon },
  { rota: 'integracoes', nome: 'Integrações', icone: PlugZapIcon },
  { rota: 'perfil', nome: 'Perfil', icone: UserIcon },
]

function Contador({ recolhida }: { recolhida: boolean }) {
  const total = useLoja((s) => s.fila.length + s.pendencias.length)
  if (total === 0) return null
  if (recolhida) return <span className="absolute top-2 left-7 hidden size-2.5 rounded-full border-2 border-cartao bg-sol lg:block" />
  return <span className="relative ml-auto hidden rounded-full bg-sol px-2 text-[13px] font-semibold text-noite tabular-nums lg:block">{total}</span>
}

function Avatar({ className }: { className?: string }) {
  const nome = useLoja((s) => s.perfil.nome)
  const partes = nome.trim().split(/\s+/)
  const iniciais = [partes[0], partes.length > 1 ? partes[partes.length - 1] : ''].map((parte) => parte.charAt(0)).join('').toUpperCase()
  return <span aria-hidden className={cn('grid size-11 shrink-0 place-items-center rounded-2xl bg-marca font-bold text-noite', className)}>{iniciais || '?'}</span>
}

function ResumoUsuario() {
  const { perfil, candidaturas } = useLoja()
  const ats = useAts(perfil.tex)
  const enviadas = useMemo(() => enviadasNoDia(candidaturas), [candidaturas])
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar />
        <div className="min-w-0">
          <p className="truncate text-base font-bold">{perfil.nome}</p>
          <p className="truncate text-sm font-normal text-apagado">{perfil.cargo}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-suave p-3"><dt className="text-[13px] font-normal text-apagado">Nota de ATS</dt><dd className="text-2xl font-bold tabular-nums">{ats.nota}</dd></div>
        <div className="rounded-2xl bg-suave p-3"><dt className="text-[13px] font-normal text-apagado">Enviadas hoje</dt><dd className="text-2xl font-bold tabular-nums">{enviadas}<span className="text-sm font-normal text-apagado"> de {META_DO_DIA}</span></dd></div>
      </dl>
    </>
  )
}

function Robo({ recolhida }: { recolhida: boolean }) {
  const ligado = useLoja((s) => s.roboLigado)
  const alternar = useLoja((s) => s.alternarRobo)
  const conectado = useIntegracoes((s) => s.roboConectado)
  const ativo = useRoboAtivo()
  const estado = !conectado ? 'Robô desconectado' : ligado ? 'Enviando a fila para você' : 'Dormindo. Nada sai agora'
  const pet = <Pet mood={ativo ? 'idle' : 'sleepy'} follow={ativo} color="var(--marca)" />
  if (recolhida) return <Dica conteudo={estado}><a href="#integracoes" aria-label={estado} className="block size-11">{pet}</a></Dica>
  return (
    <div className="overflow-hidden rounded-3xl bg-suave p-4">
      <div className="w-[167px]">
        <div className="mb-2 flex items-center gap-3">
          <div className="size-11 shrink-0">{pet}</div>
          <p className="text-sm leading-snug text-apagado">{estado}</p>
        </div>
        {conectado ? <SpringSwitch label="Robô ligado" checked={ligado} onChange={alternar} className="w-full justify-between" /> : <a href="#integracoes" className="flex min-h-11 items-center justify-center rounded-full bg-sol font-semibold text-noite">Conectar</a>}
      </div>
    </div>
  )
}

export function Barra({ rota }: { rota: Rota }) {
  const recolhida = useAparencia((s) => s.recolhida)
  const alternarBarra = useAparencia((s) => s.alternarBarra)
  const { nome, cargo } = useLoja((s) => s.perfil)
  return (
    <aside id="barra" className="relative z-30 order-last flex flex-col border-linha bg-cartao max-lg:border-t lg:order-none lg:row-span-2 lg:border-r lg:p-4">
      <button type="button" aria-label={recolhida ? 'Expandir menu' : 'Recolher menu'} aria-expanded={!recolhida} aria-controls="barra" onClick={alternarBarra} className="absolute top-5 -right-4 hidden size-8 place-items-center rounded-full border border-linha bg-cartao text-apagado transition-colors before:absolute before:-inset-1.5 hover:bg-suave hover:text-tinta lg:grid">
        <Animado key={String(recolhida)} icone={recolhida ? PanelLeftOpenIcon : PanelLeftCloseIcon} className="size-4" />
      </button>
      <a href="#hoje" aria-label="FastApply, ir para Hoje" className="mb-6 hidden items-center gap-2.5 overflow-hidden px-1.5 pt-1 text-xl font-bold tracking-tight lg:flex">
        <svg viewBox="0 0 120 120" className="size-8 shrink-0" aria-hidden>
          <rect width="120" height="120" rx="36" fill="var(--marca)" />
          <path d="M66 20L30 68h24l-6 32 42-50H64z" fill="var(--noite)" />
        </svg>
        <span className={cn('transition-opacity', recolhida && 'opacity-0')}>FastApply</span>
      </a>
      <nav aria-label="Principal" className="flex justify-between px-1 pb-[env(safe-area-inset-bottom)] lg:flex-col lg:gap-1 lg:px-0">
        {ITENS.map(({ rota: destino, nome: titulo, icone }) => {
          const ativa = destino === rota
          return (
            <Dica key={destino} conteudo={titulo} desligada={!recolhida} className="flex-1 lg:flex-none">
              <a href={`#${destino}`} aria-label={titulo} aria-current={ativa ? 'page' : undefined} className={cn('relative flex h-14 items-center justify-center gap-3 rounded-2xl text-[15px] font-medium transition-colors lg:h-11 lg:justify-start lg:px-3 lg:[@media(max-height:700px)]:h-9', ativa ? 'text-tinta' : 'text-apagado hover:text-tinta')}>
                {ativa && <m.span layoutId="nav-ativa" className="absolute inset-x-1 inset-y-1.5 rounded-2xl bg-suave lg:inset-0" />}
                <Animado icone={icone} className={cn('relative', ativa && '[&_svg]:stroke-[2.4]')} />
                <span className={cn('relative hidden min-w-0 overflow-hidden whitespace-nowrap transition-opacity lg:block', recolhida && 'opacity-0')}>{titulo}</span>
                {destino === 'fila' && <Contador recolhida={recolhida} />}
              </a>
            </Dica>
          )
        })}
      </nav>
      <div className="mt-auto hidden flex-col gap-3 lg:flex">
        <Robo recolhida={recolhida} />
        <div className={cn('flex gap-1', recolhida ? 'flex-col-reverse' : 'items-center')}>
          <Dica id="resumo-usuario" conteudo={<ResumoUsuario />} className="min-w-0 flex-1" classeDica={cn('top-auto w-[300px] origin-bottom-left translate-y-0 rounded-3xl p-4 whitespace-normal', recolhida ? 'bottom-0' : 'bottom-full left-0 mb-3 ml-0')}>
            <a href="#perfil" aria-label={`${nome}, abrir perfil`} aria-describedby="resumo-usuario" className="flex items-center gap-3 rounded-2xl transition-colors hover:bg-suave">
              <Avatar />
              {!recolhida && <span className="min-w-0 pr-2"><span className="block truncate text-sm font-semibold">{nome}</span><span className="block truncate text-[13px] text-apagado">{cargo}</span></span>}
            </a>
          </Dica>
          <BotaoTema />
        </div>
      </div>
    </aside>
  )
}
