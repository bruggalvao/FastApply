import { Animado } from '@/componentes/icones/Animado'
import { SearchIcon } from '@/componentes/icones/search'
import { lazy, Suspense, useDeferredValue, useMemo, useState } from 'react'
import { SegmentedPicker } from '@/componentes/fluid/segmented-picker/SegmentedPicker'
import { Lista } from '@/componentes/Lista'
import { filtrar } from '@/dominio/funil'
import { ETAPAS, type Etapa, NOME_ETAPA, PLATAFORMAS } from '@/dominio/tipos'
import { useLoja } from '@/estado/loja'
import { useTela } from '@/estado/tela'

const Quadro = lazy(() => import('@/componentes/Quadro'))
const VISOES = [{ value: 'quadro', label: 'Quadro' }, { value: 'lista', label: 'Lista' }] as const
type Visao = (typeof VISOES)[number]['value']

export default function Candidaturas() {
  const candidaturas = useLoja((s) => s.candidaturas)
  const { etapa, filtrarEtapa } = useTela()
  const [visao, setVisao] = useState<Visao>(etapa === 'todas' ? 'quadro' : 'lista')
  const [busca, setBusca] = useState('')
  const [plataforma, setPlataforma] = useState('todas')
  const termo = useDeferredValue(busca)
  const filtradas = useMemo(() => filtrar(candidaturas, { busca: termo, etapa: visao === 'lista' ? etapa : 'todas', plataforma }), [candidaturas, termo, etapa, plataforma, visao])

  return (
    <div className="flex h-full min-h-[460px] flex-col px-4 pt-3 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[clamp(28px,4vw,40px)] leading-tight font-bold">Candidaturas <span className="text-apagado tabular-nums">{filtradas.length}</span></h1>
        <SegmentedPicker label="Visão" value={visao} onChange={setVisao} options={[...VISOES]} />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <label data-animar className="relative min-w-[200px] flex-1">
          <span className="sr-only">Buscar empresa ou cargo</span>
          <Animado icone={SearchIcon} className="absolute top-[15px] left-4 size-[18px] text-apagado" />
          <input id="busca-candidaturas" type="search" className="campo pl-11!" placeholder="Empresa ou cargo" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        {visao === 'lista' && (
          <select id="filtro-etapa" aria-label="Etapa" className="campo w-auto! max-sm:flex-1" value={etapa} onChange={(e) => filtrarEtapa(e.target.value as Etapa | 'todas')}>
            <option value="todas">Toda etapa</option>
            {ETAPAS.map((e) => <option key={e} value={e}>{NOME_ETAPA[e]}</option>)}
          </select>
        )}
        <select id="filtro-plataforma" aria-label="Plataforma" className="campo w-auto! max-sm:flex-1" value={plataforma} onChange={(e) => setPlataforma(e.target.value)}>
          <option value="todas">Todo site</option>
          {PLATAFORMAS.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      {filtradas.length === 0 ? (
        <div className="grid flex-1 place-content-center gap-2 text-center"><p className="text-xl font-bold">Nada por aqui</p><p className="text-apagado">Tente outra palavra ou tire um filtro.</p></div>
      ) : (
        <Suspense fallback={null}>{visao === 'quadro' ? <Quadro candidaturas={filtradas} /> : <Lista candidaturas={filtradas} />}</Suspense>
      )}
    </div>
  )
}
