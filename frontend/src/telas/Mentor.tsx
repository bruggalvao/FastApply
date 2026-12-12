import { Animado } from '@/componentes/icones/Animado'
import { ArrowUpIcon } from '@/componentes/icones/arrow-up'
import * as m from 'motion/react-m'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Pet } from '@/componentes/fluid/pet/Pet'
import { taxaPorPlataforma } from '@/dominio/funil'
import { responderMentor, SUGESTOES } from '@/dominio/mentor'
import { useAts, useDemanda } from '@/estado/ats'
import { useLoja } from '@/estado/loja'
import { cn } from '@/lib/cn'

const TEMPO_PENSANDO = 700
const TOP_GAPS = 6
const TAMANHO_MAXIMO = 500

export default function Mentor() {
  const { recados, adicionarRecado, candidaturas, perfil } = useLoja()
  const ats = useAts(perfil.tex)
  const { total } = useDemanda()
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const conversa = useRef<HTMLDivElement>(null)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  const taxas = useMemo(() => taxaPorPlataforma(candidaturas), [candidaturas])

  useEffect(() => () => clearTimeout(relogio.current), [])
  useEffect(() => {
    conversa.current?.scrollTo?.({ top: conversa.current.scrollHeight, behavior: 'smooth' })
  }, [recados, pensando])

  const perguntar = (pergunta: string) => {
    const limpa = pergunta.trim()
    if (limpa === '' || pensando) return
    adicionarRecado('pessoa', limpa)
    setTexto('')
    setPensando(true)
    relogio.current = setTimeout(() => {
      adicionarRecado('mentor', responderMentor(limpa, { ats, taxas, totalVagas: total }))
      setPensando(false)
    }, TEMPO_PENSANDO)
  }

  return (
    <div className="mx-auto grid h-full max-w-[1240px] gap-6 px-4 pt-3 pb-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
      <section className="flex min-h-0 flex-col">
        <div className="mb-3 flex items-center gap-4">
          <div className="size-14 shrink-0"><Pet mood={pensando ? 'curious' : texto ? 'surprised' : 'idle'} follow color="var(--marca)" /></div>
          <div><h1 className="text-[clamp(26px,3.4vw,36px)] leading-tight font-bold">Mentor IA</h1><p className="text-sm text-apagado" role="status">{pensando ? 'Comparando com suas vagas' : 'Versão de teste: respostas prontas, com os números do seu currículo'}</p></div>
        </div>
        <div ref={conversa} role="log" aria-label="Conversa" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-3">
          {recados.length === 0 && (
            <div className="my-auto">
              <p className="mb-5 max-w-[26ch] text-[clamp(22px,3vw,32px)] leading-tight font-bold">Comparei seu currículo com {total} vagas. O que você quer saber?</p>
              <div className="flex flex-wrap gap-2">{SUGESTOES.map((s) => <button key={s} type="button" onClick={() => perguntar(s)} className="min-h-12 rounded-full bg-cartao px-5 font-medium transition-colors hover:bg-sol hover:text-noite">{s}</button>)}</div>
            </div>
          )}
          {recados.map((r) => (
            <m.p key={r.id} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={cn('max-w-[min(85%,60ch)] rounded-3xl px-5 py-3.5 leading-relaxed whitespace-pre-line', r.de === 'pessoa' ? 'self-end rounded-br-lg bg-marca text-noite' : 'self-start rounded-bl-lg bg-cartao')}>
              <span className="sr-only">{r.de === 'pessoa' ? 'Você: ' : 'Mentor: '}</span>{r.texto}
            </m.p>
          ))}
          {pensando && (
            <div className="flex gap-1.5 self-start rounded-3xl rounded-bl-lg bg-cartao px-5 py-5" aria-hidden>
              {[0, 1, 2].map((i) => <m.span key={i} className="size-2 rounded-full bg-apagado" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.7, repeat: Number.POSITIVE_INFINITY, delay: i * 0.12 }} />)}
            </div>
          )}
        </div>
        <form className="relative" onSubmit={(e) => { e.preventDefault(); perguntar(texto) }}>
          <label htmlFor="pergunta" className="sr-only">Sua pergunta</label>
          <input id="pergunta" autoComplete="off" maxLength={TAMANHO_MAXIMO} className="campo h-14 rounded-full! pr-16! pl-6!" placeholder="Pergunte sobre seus gaps" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button type="submit" aria-label="Enviar pergunta" disabled={texto.trim() === '' || pensando} className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-full bg-sol text-noite transition-opacity disabled:opacity-40"><Animado icone={ArrowUpIcon} className="size-5" /></button>
        </form>
      </section>

      <aside className="cartao hidden content-start p-6 lg:grid">
        <h2 className="text-xl font-bold">Seus gaps</h2>
        <p className="mt-1 mb-5 text-sm text-apagado">O que suas vagas pedem e não está no currículo.</p>
        <ul className="grid gap-1">
          {ats.lacunas.slice(0, TOP_GAPS).map((l) => (
            <li key={l.palavra}>
              <button type="button" onClick={() => perguntar(`Preciso de ${l.palavra}?`)} className="-mx-3 block w-[calc(100%+24px)] rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-suave">
                <span className="mb-1.5 flex justify-between font-semibold"><span>{l.palavra}</span><span className="tabular-nums">{Math.round(l.parte * 100)}%</span></span>
                <span className="block h-2.5 overflow-hidden rounded-full bg-suave"><m.span className="block h-full origin-left rounded-full bg-brasa" style={{ width: `${l.parte * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} /></span>
              </button>
            </li>
          ))}
        </ul>
        {ats.lacunas.length === 0 && <p>Nenhum gap. Seu currículo cobre tudo.</p>}
      </aside>
    </div>
  )
}
