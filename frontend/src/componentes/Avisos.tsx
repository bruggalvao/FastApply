import { useEffect, useMemo, useRef } from 'react'
import { useDesktop } from '@/estado/largura'
import { useLoja } from '@/estado/loja'
import { IslandToast } from './fluid/island-toast/IslandToast'
import { Aviso } from './ui/Aviso'

const DURACAO_DO_AVISO = 4500

export function Avisos() {
  const aviso = useLoja((s) => s.aviso)
  const avisar = useLoja((s) => s.avisar)
  const desktop = useDesktop()
  const camada = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aviso) return
    const el = camada.current
    if (el?.matches(':popover-open')) el.hidePopover()
    el?.showPopover()
    const relogio = setTimeout(() => avisar(null), DURACAO_DO_AVISO)
    return () => clearTimeout(relogio)
  }, [aviso, avisar])

  const desfazer = useMemo(() => {
    const voltar = aviso?.desfazer
    if (!voltar) return undefined
    return () => {
      voltar()
      avisar(null)
    }
  }, [aviso, avisar])
  const acao = useMemo(
    () =>
      desfazer && (
        <button type="button" className="-mr-3 min-h-9 rounded-full px-3 font-semibold underline underline-offset-4" onClick={desfazer}>
          Desfazer
        </button>
      ),
    [desfazer],
  )

  return (
    <div id="avisos" ref={camada} popover="manual">
      {desktop ? (
        <IslandToast message={aviso?.texto ?? null} action={acao} />
      ) : (
        aviso && <Aviso texto={aviso.texto} acao={desfazer && { nome: 'Desfazer', aoClicar: desfazer }} />
      )}
    </div>
  )
}
