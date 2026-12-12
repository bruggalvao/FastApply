import { Animado } from '@/componentes/icones/Animado'
import { ServerIcon } from '@/componentes/icones/server'
import { CalendarDaysIcon } from '@/componentes/icones/calendar-days'
import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { cn } from '@/lib/cn'

const PULSOS = [0, 1, 2]

function Cabo({ ligado }: { ligado: boolean }) {
  const parado = useReducedMotion()
  return (
    <div className="relative mt-[30px] h-3 flex-1 sm:mt-[42px]" aria-hidden>
      <div className="absolute inset-x-0 top-1 border-t-4 border-dashed border-noite/30" />
      <m.div className="absolute inset-0 origin-left overflow-hidden rounded-full bg-noite" initial={false} animate={{ scaleX: ligado ? 1 : 0 }}>
        {ligado && !parado && PULSOS.map((i) => (
          <m.span key={i} className="absolute inset-0" initial={{ x: '-2%' }} animate={{ x: '100%' }} transition={{ duration: 2.4, delay: i * 0.8, repeat: Number.POSITIVE_INFINITY, ease: 'linear' }}>
            <span className="absolute top-[3px] left-0 size-1.5 rounded-full bg-sol" />
          </m.span>
        ))}
      </m.div>
    </div>
  )
}

function Ponta({ nome, estado, ligada, children }: { nome: string; estado: string; ligada: boolean; children: React.ReactNode }) {
  return (
    <div className="w-[84px] shrink-0 text-center sm:w-36">
      <m.div initial={false} animate={{ scale: ligada ? 1 : 0.9 }} className={cn('mx-auto grid size-[72px] place-items-center rounded-[26px] transition-colors sm:size-24 sm:rounded-[32px]', ligada ? 'bg-noite text-sol' : 'border-4 border-dashed border-noite/35 text-noite/60')}>{children}</m.div>
      <p className="mt-3 text-sm leading-tight font-bold sm:text-lg">{nome}</p>
      <p className="text-[13px] sm:text-sm">{estado}</p>
    </div>
  )
}

export function Cabos({ robo, google }: { robo: boolean; google: boolean }) {
  return (
    <div className="mx-auto flex max-w-[820px] items-start">
      <Ponta nome="Seu robô" estado={robo ? 'Conectado' : 'Desligado'} ligada={robo}><Animado icone={ServerIcon} className="size-8 sm:size-10" /></Ponta>
      <Cabo ligado={robo} />
      <Ponta nome="FastApply" estado="Aqui" ligada><svg viewBox="26 16 68 88" className="h-9 sm:h-12" aria-hidden><path d="M66 20L30 68h24l-6 32 42-50H64z" fill="currentColor" /></svg></Ponta>
      <Cabo ligado={google} />
      <Ponta nome="Google Agenda" estado={google ? 'Conectada' : 'Desligada'} ligada={google}><Animado icone={CalendarDaysIcon} className="size-8 sm:size-10" /></Ponta>
    </div>
  )
}
