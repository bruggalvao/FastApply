import { useMemo, useState } from 'react'
import { Pagina } from '@/componentes/Etiquetas'
import { DotGrid } from '@/componentes/fluid/dot-grid/DotGrid'
import { RankList } from '@/componentes/fluid/rank-list/RankList'
import { SegmentedPicker } from '@/componentes/fluid/segmented-picker/SegmentedPicker'
import { SpringBars } from '@/componentes/fluid/spring-bars/SpringBars'
import { StatCounter } from '@/componentes/fluid/stat-counter/StatCounter'
import { enviosPorDia, resumo, taxaPorAderencia, taxaPorPlataforma } from '@/dominio/funil'
import { useLoja } from '@/estado/loja'
import { diasEntre } from '@/lib/datas'

const SEMANAS = 17
const PERIODOS = [{ value: '30', label: '30 dias' }, { value: '60', label: '60 dias' }, { value: 'tudo', label: 'Tudo' }] as const
type Periodo = (typeof PERIODOS)[number]['value']
const PORCENTO: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 }
const PORCENTO_FINO: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 }
const media = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const porcento = new Intl.NumberFormat('pt-BR', PORCENTO)

export default function Analises() {
  const candidaturas = useLoja((s) => s.candidaturas)
  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const recorte = useMemo(() => (periodo === 'tudo' ? candidaturas : candidaturas.filter((c) => diasEntre(c.enviadaEm, Date.now()) < Number(periodo))), [candidaturas, periodo])
  const numeros = useMemo(() => resumo(recorte), [recorte])
  const plataformas = useMemo(() => taxaPorPlataforma(recorte), [recorte])
  const aderencias = useMemo(() => taxaPorAderencia(recorte), [recorte])
  const envios = useMemo(() => enviosPorDia(candidaturas, SEMANAS), [candidaturas])
  const maiorDia = Math.max(...envios)
  const maiorTaxa = Math.max(...aderencias.map((a) => a.value))
  const melhor = plataformas.reduce((a, b) => (b.value > a.value ? b : a))

  return (
    <Pagina titulo={melhor.value > 0 ? `${melhor.label} é onde mais te chamam` : 'Ainda sem respostas neste período'} texto={melhor.value > 0 ? `${porcento.format(melhor.value)} das candidaturas de lá passam para a triagem.` : undefined} acao={<SegmentedPicker label="Período" value={periodo} onChange={setPeriodo} options={[...PERIODOS]} />}>
      <div className="grid grid-cols-2 gap-3 tom-marca lg:grid-cols-4 [&>*]:min-w-0! max-sm:[&>*]:p-4!">
        <StatCounter label="Enviadas" value={numeros.enviadas} locale="pt-BR" />
        <StatCounter label="Viram triagem" value={numeros.taxaTriagem} format={PORCENTO_FINO} locale="pt-BR" />
        <StatCounter label="Viram técnica" value={numeros.taxaTecnica} format={PORCENTO_FINO} locale="pt-BR" />
        <StatCounter label="Dias até responder" value={numeros.diasAteResposta} locale="pt-BR" />
      </div>
      <div className="tom-marca mt-4 grid gap-4 lg:grid-cols-2 [&>*]:w-full!">
        <RankList label="Quem mais chama para triagem" items={plataformas} format={PORCENTO} locale="pt-BR" />
        <div className="cartao p-6 [&>*]:w-full! [&>*]:p-0!">
          <h2 className="text-sm font-medium tracking-normal text-apagado">Chance de triagem pela nota da vaga</h2>
          <SpringBars label="Chance de triagem pela nota da vaga" data={aderencias} max={maiorTaxa || 1} format={PORCENTO} locale="pt-BR" />
        </div>
      </div>
      <div className="tom-marca mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] [&>figure]:w-full!">
        <DotGrid label={`Envios por dia, últimas ${SEMANAS} semanas`} values={envios} summary={`Maior dia: ${maiorDia} envios`} />
        <section className="flex flex-col justify-end rounded-3xl bg-marca p-6 text-noite">
          <p className="text-[88px] leading-none font-bold tracking-tighter tabular-nums">{maiorDia}</p>
          <h2 className="mt-2 text-xl font-bold">envios no seu maior dia</h2>
          <p className="mt-1">A média é {media.format(envios.reduce((soma, n) => soma + n, 0) / envios.length)} por dia.</p>
        </section>
      </div>
    </Pagina>
  )
}
