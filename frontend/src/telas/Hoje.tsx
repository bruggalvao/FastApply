import { Puzzle } from 'lucide-react'
import { Animado } from '@/componentes/icones/Animado'
import { ArrowRightIcon } from '@/componentes/icones/arrow-right'
import { CalendarDaysIcon } from '@/componentes/icones/calendar-days'
import { KeyIcon } from '@/componentes/icones/key'
import { WindIcon } from '@/componentes/icones/wind'
import * as m from 'motion/react-m'
import { useMemo } from 'react'
import { LogoEmpresa } from '@/componentes/Empresa'
import { Fluxo } from '@/componentes/Fluxo'
import { ProgressRing } from '@/componentes/fluid/progress-ring/ProgressRing'
import { SpringButton } from '@/componentes/fluid/spring-button/SpringButton'
import { faixaDaNota } from '@/dominio/ats'
import { alcancePorEtapa, DIAS_SEM_RESPOSTA, enviadasNoDia, semResposta } from '@/dominio/funil'
import { CONTAS_DO_ROBO } from '@/dominio/robo'
import { useAts } from '@/estado/ats'
import { useIntegracoes } from '@/estado/integracoes'
import { META_DO_DIA, useLoja } from '@/estado/loja'
import { irPara } from '@/estado/rota'
import { useTela } from '@/estado/tela'
import { DIA, diaPorExtenso, haQuanto, hora } from '@/lib/datas'

const RECENTES = 5
const plural = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`

export default function Hoje() {
  const { candidaturas, entrevistas, pendencias, perfil, arquivar } = useLoja()
  const abrir = useTela((s) => s.abrir)
  const { contas, roboConectado } = useIntegracoes()
  const vencidas = roboConectado ? CONTAS_DO_ROBO.filter((conta) => !contas[conta].logada) : []
  const ats = useAts(perfil.tex)
  const alcance = useMemo(() => alcancePorEtapa(candidaturas), [candidaturas])
  const enviadasHoje = useMemo(() => enviadasNoDia(candidaturas), [candidaturas])
  const paradas = useMemo(() => candidaturas.filter((c) => semResposta(c)).map((c) => c.id), [candidaturas])
  const porId = useMemo(() => new Map(candidaturas.map((c) => [c.id, c])), [candidaturas])
  const agora = Date.now()
  const naSemana = entrevistas.filter((e) => e.inicio > agora && e.inicio < agora + 7 * DIA)
  const proxima = entrevistas.find((e) => e.inicio > agora)
  const empresaProxima = proxima && porId.get(proxima.candidaturaId)

  return (
    <div className="mx-auto grid max-w-[1240px] gap-4 px-4 pt-1 pb-10 lg:grid-cols-3 lg:px-8">
      <section className="grid gap-8 overflow-hidden rounded-[32px] bg-marca p-5 text-noite sm:p-8 lg:col-span-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col items-start justify-between gap-6">
        <h1 className="text-[clamp(32px,4.6vw,56px)] leading-[1.04] font-bold">
          {naSemana.length > 0 ? `Você tem ${plural(naSemana.length, 'entrevista', 'entrevistas')} nos próximos 7 dias` : 'Semana livre. Bora encher a agenda'}
        </h1>
        <SpringButton className="bg-noite! text-white!" onClick={() => irPara('agenda')}>Ver agenda</SpringButton>
        </div>
        <Fluxo alcance={alcance} />
      </section>

      <section className="cartao tom-marca flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left lg:flex-col lg:justify-center lg:text-center">
        <ProgressRing label="da meta de hoje" value={enviadasHoje} max={META_DO_DIA} size={168} locale="pt-BR" />
        <div>
          <h2 className="text-xl font-bold">{enviadasHoje >= META_DO_DIA ? 'Meta batida!' : `Faltam ${META_DO_DIA - enviadasHoje} para a meta`}</h2>
          <p className="mt-1 text-apagado">{enviadasHoje} de {META_DO_DIA} candidaturas enviadas hoje.</p>
        </div>
      </section>

      <section className="cartao p-6 lg:col-span-2">
        <h2 className="mb-4 text-xl font-bold">Precisa de você</h2>
        <ul className="grid gap-2">
          {proxima && empresaProxima && (
            <Tarefa icone={<Animado icone={CalendarDaysIcon} className="size-5" />} titulo={`${proxima.titulo} na ${empresaProxima.empresa}`} texto={`${diaPorExtenso(proxima.inicio)}, às ${hora(proxima.inicio)}`} acao="Preparar" onClick={(e) => abrir({ tipo: 'candidatura', id: proxima.candidaturaId }, e.currentTarget)} />
          )}
          {vencidas.map((conta) => <Tarefa key={conta} icone={<Animado icone={KeyIcon} className="size-5" />} titulo={`O login da ${conta} venceu`} texto="O robô parou de enviar por lá até você entrar de novo." acao="Arrumar" onClick={() => irPara('integracoes')} />)}
          {pendencias.length > 0 && (
            <Tarefa icone={<Puzzle className="size-5 shrink-0" aria-hidden />} titulo={`${plural(pendencias.length, 'vaga parou', 'vagas pararam')} no captcha`} texto="As respostas já estão prontas. Falta só o teste de humano." acao="Resolver" onClick={() => irPara('fila')} />
          )}
          {paradas.length > 0 && (
            <Tarefa icone={<Animado icone={WindIcon} className="size-5" />} titulo={`${paradas.length} sem resposta há mais de ${DIAS_SEM_RESPOSTA} dias`} texto="Arquive para ver só o que ainda está vivo." acao="Arquivar" onClick={() => arquivar(paradas)} />
          )}
        </ul>
      </section>

      <section className="cartao p-6 lg:col-span-2">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">Últimas enviadas</h2>
          <a href="#candidaturas" className="flex min-h-11 items-center gap-1.5 text-sm font-semibold">Ver todas <Animado icone={ArrowRightIcon} className="size-4" /></a>
        </div>
        <ul>
          {candidaturas.slice(0, RECENTES).map((c) => (
            <m.li key={c.id} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
              <button type="button" onClick={(e) => abrir({ tipo: 'candidatura', id: c.id }, e.currentTarget)} className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-suave">
                <LogoEmpresa nome={c.empresa} />
                <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{c.empresa}</b><span className="block truncate text-sm text-apagado">{c.cargo}</span></span>
                <span className="text-right text-sm text-apagado">{haQuanto(c.enviadaEm)}<br />{hora(c.enviadaEm)}</span>
              </button>
            </m.li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col rounded-3xl bg-[light-dark(var(--noite),var(--cartao))] p-6 text-[#f5f5f5]">
        <h2 className="text-xl font-bold">Nota de ATS</h2>
        <p className="mt-1 text-sm text-[#b5b5b5]">O quanto os robôs das empresas entendem seu currículo.</p>
        <p className="my-5 text-[72px] leading-none font-bold tracking-tighter text-sol tabular-nums">{ats.nota}</p>
        <p className="mb-5">{ats.vazio ? 'Cole seu currículo no Perfil para ver a nota.' : `${faixaDaNota(ats.nota)}.${ats.lacunas[0] ? ` O maior gap é ${ats.lacunas[0].palavra}.` : ''}`}</p>
        <SpringButton className="mt-auto bg-sol! text-noite!" onClick={() => irPara(ats.vazio ? 'perfil' : 'mentor')}>{ats.vazio ? 'Colar currículo' : 'Falar com o mentor'}</SpringButton>
      </section>
    </div>
  )
}

function Tarefa({ icone, titulo, texto, acao, onClick }: { icone: React.ReactNode; titulo: string; texto: string; acao: string; onClick: React.MouseEventHandler<HTMLButtonElement> }) {
  return (
    <m.li layout data-animar className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-suave p-4">
      {icone}
      <div className="min-w-[180px] flex-1"><p className="font-semibold">{titulo}</p><p className="text-sm text-apagado">{texto}</p></div>
      <SpringButton onClick={onClick} className="max-sm:w-full">{acao}</SpringButton>
    </m.li>
  )
}
