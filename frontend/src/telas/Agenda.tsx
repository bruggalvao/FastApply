import * as m from 'motion/react-m'
import { useMemo, useState } from 'react'
import { LogoEmpresa } from '@/componentes/Empresa'
import { Pagina } from '@/componentes/Etiquetas'
import { iso, SpringCalendar } from '@/componentes/fluid/spring-calendar/SpringCalendar'
import { SpringButton } from '@/componentes/fluid/spring-button/SpringButton'
import { useIntegracoes } from '@/estado/integracoes'
import { useLoja } from '@/estado/loja'
import { irPara } from '@/estado/rota'
import { useTela } from '@/estado/tela'
import { diaPorExtenso, hora, inicioDoDia } from '@/lib/datas'

export default function Agenda() {
  const entrevistas = useLoja((s) => s.entrevistas)
  const candidaturas = useLoja((s) => s.candidaturas)
  const abrir = useTela((s) => s.abrir)
  const noGoogle = useIntegracoes((s) => s.google.conectado && s.google.enviarEntrevistas)
  const [dia, setDia] = useState<Date | null>(null)
  const porId = useMemo(() => new Map(candidaturas.map((c) => [c.id, c])), [candidaturas])
  const marcados = useMemo(() => new Set(entrevistas.map((e) => iso(new Date(e.inicio)))), [entrevistas])
  const futuras = entrevistas.filter((e) => e.inicio > Date.now())
  const mostradas = dia ? entrevistas.filter((e) => inicioDoDia(e.inicio) === inicioDoDia(dia.getTime())) : futuras

  return (
    <Pagina titulo={futuras.length === 1 ? '1 conversa marcada' : `${futuras.length} conversas marcadas`} texto="O ponto azul mostra os dias com entrevista. Toque em um dia para ver só ele." acao={<SpringButton variant="quiet" onClick={() => irPara('integracoes')}>{noGoogle ? 'Indo para o Google Agenda' : 'Mandar para o Google Agenda'}</SpringButton>}>
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="grid content-start justify-items-center gap-3">
          <SpringCalendar value={dia} onChange={setDia} locale="pt-BR" weekStart={0} previousLabel="Mês anterior" nextLabel="Próximo mês" marked={marcados} />
          {dia && <SpringButton variant="quiet" onClick={() => setDia(null)}>Ver todos os dias</SpringButton>}
        </div>
        <ol className="grid content-start gap-3">
          {mostradas.length === 0 && <li className="cartao p-10 text-center"><p className="text-xl font-bold">Dia livre</p><p className="text-apagado">Nenhuma conversa marcada.</p></li>}
          {mostradas.map((e, i) => {
            const c = porId.get(e.candidaturaId)
            if (!c) return null
            const primeira = !dia && i === 0
            return (
              <m.li key={e.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <button type="button" onClick={(ev) => abrir({ tipo: 'candidatura', id: c.id }, ev.currentTarget)} className={`flex w-full flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5 ${primeira ? 'bg-marca text-noite' : 'bg-cartao'}`}>
                  <span className="w-[84px]"><b className="block text-[28px] leading-none font-bold tracking-tight tabular-nums">{hora(e.inicio)}</b><span className={`text-sm ${primeira ? '' : 'text-apagado'}`}>{e.minutos} min</span></span>
                  <LogoEmpresa nome={c.empresa} />
                  <span className="min-w-[180px] flex-1"><b className="block font-semibold">{e.titulo}, {c.empresa}</b><span className={`block text-sm ${primeira ? '' : 'text-apagado'}`}>{diaPorExtenso(e.inicio)}</span></span>
                </button>
              </m.li>
            )
          })}
        </ol>
      </div>
    </Pagina>
  )
}
