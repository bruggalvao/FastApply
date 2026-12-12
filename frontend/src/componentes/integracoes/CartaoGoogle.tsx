import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { type Lembrete, LEMBRETES, useIntegracoes } from '@/estado/integracoes'
import { useLoja } from '@/estado/loja'
import { hora } from '@/lib/datas'
import { MorphButton, type MorphButtonState } from '../fluid/morph-button/MorphButton'
import { SegmentedPicker } from '../fluid/segmented-picker/SegmentedPicker'
import { SpringButton } from '../fluid/spring-button/SpringButton'
import { SpringSwitch } from '../fluid/spring-switch/SpringSwitch'
import { Desconectar } from './Desconectar'

const TEMPO_SIMULADO = 1100
const TEMPO_PRONTO = 1600
const PODE = ['Criar uma agenda separada, só do FastApply', 'Colocar e mudar suas entrevistas nela', 'Avisar você antes de cada conversa']
const NOME_LEMBRETE: Record<Lembrete, string> = { '10': '10 min', '30': '30 min', '60': '1 hora' }
const OPCOES = LEMBRETES.map((value) => ({ value, label: NOME_LEMBRETE[value] }))

export function CartaoGoogle() {
  const { google, conectarGoogle, desconectarGoogle, ajustarGoogle, sincronizarGoogle } = useIntegracoes()
  const entrevistas = useLoja((s) => s.entrevistas.length)
  const [estado, setEstado] = useState<MorphButtonState>('idle')
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(relogio.current), [])

  const sincronizar = () => {
    if (estado !== 'idle') return
    setEstado('loading')
    relogio.current = setTimeout(() => {
      sincronizarGoogle()
      setEstado('done')
      relogio.current = setTimeout(() => setEstado('idle'), TEMPO_PRONTO)
    }, TEMPO_SIMULADO)
  }

  if (!google.conectado) {
    return (
      <section className="cartao flex flex-col gap-5 p-6" aria-labelledby="titulo-google">
        <div><h2 id="titulo-google" className="text-2xl font-bold">Google Agenda</h2><p className="mt-1 text-apagado">Suas {entrevistas} entrevistas vão direto para o seu celular.</p></div>
        <div>
          <h3 className="mb-3 font-semibold">O FastApply vai poder</h3>
          <ul className="grid gap-2.5">{PODE.map((item) => <li key={item} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-folha" aria-hidden />{item}</li>)}</ul>
        </div>
        <p className="rounded-2xl bg-suave p-4">Ele <b>não vê</b> seus outros compromissos.</p>
        <div className="mt-auto grid gap-2"><SpringButton onClick={conectarGoogle}>Conectar Google Agenda</SpringButton><p className="text-center text-[13px] text-apagado">Protótipo: ainda não abre o Google de verdade.</p></div>
      </section>
    )
  }

  return (
    <section className="cartao flex flex-col gap-5 p-6" aria-labelledby="titulo-google">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 id="titulo-google" className="text-2xl font-bold">Google Agenda</h2><p className="text-apagado">{google.sincronizadoEm === null ? 'Ainda não sincronizou' : `Sincronizada às ${hora(google.sincronizadoEm)} (simulação)`}</p></div>
        <MorphButton state={estado} labels={{ idle: 'Sincronizar', loading: 'Sincronizando', done: 'Pronto' }} onClick={sincronizar} />
      </div>
      <div className="grid gap-1">
        <SpringSwitch label="Mandar minhas entrevistas" checked={google.enviarEntrevistas} onChange={(enviarEntrevistas) => ajustarGoogle({ enviarEntrevistas })} className="w-full justify-between" />
        <SpringSwitch label="Achar convites de entrevista" checked={google.lerConvites} onChange={(lerConvites) => ajustarGoogle({ lerConvites })} className="w-full justify-between" />
        <p className="text-sm text-apagado">Para achar convites, o Google pede mais uma permissão: ler sua agenda.</p>
      </div>
      <div><h3 className="mb-3 font-semibold">Avisar quanto tempo antes</h3><SegmentedPicker label="Avisar quanto tempo antes" value={google.lembrete} onChange={(lembrete) => ajustarGoogle({ lembrete })} options={OPCOES} /></div>
      <Desconectar aviso="As entrevistas param de ir para o Google. As que já estão lá continuam." onConfirmar={desconectarGoogle} />
    </section>
  )
}
