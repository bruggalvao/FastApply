import * as m from 'motion/react-m'
import type { Alcance } from '@/dominio/funil'
import { ETAPAS_FUNIL, NOME_ETAPA } from '@/dominio/tipos'
import { useTela } from '@/estado/tela'
import { cn } from '@/lib/cn'

const LARGURA_FINAL = 24

const inteiro = new Intl.NumberFormat('pt-BR')
const porcento = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })

export function fatia(indice: number, total: number): string {
  const recuo = (posicao: number) => ((100 - LARGURA_FINAL) / 2) * (posicao / total)
  const [cima, baixo] = [recuo(indice), recuo(indice + 1)]
  return `polygon(${cima}% 0, ${100 - cima}% 0, ${100 - baixo}% 100%, ${baixo}% 100%)`
}

export function Fluxo({ alcance }: { alcance: Alcance }) {
  const verEtapa = useTela((s) => s.verEtapa)
  return (
    <ol>
      {ETAPAS_FUNIL.map((etapa, i) => {
        const anterior = i === 0 ? 0 : alcance[ETAPAS_FUNIL[i - 1]]
        return (
          <li key={etapa}>
            <button type="button" onClick={() => verEtapa(etapa)} className="group grid h-[68px] w-full grid-cols-[72px_minmax(0,1fr)_72px] items-center text-left outline-noite sm:grid-cols-[96px_minmax(0,1fr)_110px]" aria-label={`${alcance[etapa]} chegaram em ${NOME_ETAPA[etapa]}. Ver candidaturas`}>
              <span className="text-[15px] font-semibold sm:text-base">{NOME_ETAPA[etapa]}</span>
              <m.span aria-hidden className="block h-full py-[3px]" initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 26, delay: i * 0.08 }}>
                <span style={{ clipPath: fatia(i, ETAPAS_FUNIL.length) }} className={cn('block h-full bg-noite transition-colors group-hover:bg-sol group-focus-visible:bg-sol', alcance[etapa] === 0 && 'opacity-25')} />
              </m.span>
              <span className="text-right">
                <m.span key={alcance[etapa]} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="block text-[26px] leading-none font-bold tracking-tight tabular-nums sm:text-[34px]">{inteiro.format(alcance[etapa])}</m.span>
                {anterior > 0 && <span className="mt-1 block text-[13px]">{porcento.format(alcance[etapa] / anterior)}<span className="max-sm:sr-only"> passam</span></span>}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
