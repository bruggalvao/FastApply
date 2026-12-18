import { useDesktop } from '@/estado/largura'
import { useTela } from '@/estado/tela'
import { Avisos } from './Avisos'
import { DetalheCandidatura } from './DetalheCandidatura'
import { FormularioNova } from './FormularioNova'
import { FolhaPendencias } from './mobile/FolhaPendencias'
import { MorphDialog } from './fluid/morph-dialog/MorphDialog'

/* O CSS do MorphDialog fica fora das camadas do Tailwind e vence as classes comuns; por isso o ! no mobile. */
const TAMANHO = {
  candidatura: 'w-[min(712px,100%)] h-full justify-self-end max-lg:w-full! max-lg:rounded-none! max-lg:bg-superficie-fundo!',
  nova: 'w-[min(520px,100%)] max-lg:w-full! max-lg:min-h-[64%] max-lg:self-end max-lg:rounded-t-[32px]! max-lg:rounded-b-none!',
  pendencias: 'w-[min(520px,100%)] max-lg:w-full! max-lg:self-end max-lg:rounded-t-[32px]! max-lg:rounded-b-none!',
} as const

export function Modais() {
  const { modal, aberto, origem, fechar } = useTela()
  const desktop = useDesktop()
  const folha = !desktop && (modal?.tipo === 'nova' || modal?.tipo === 'pendencias')
  const deOnde = folha ? new DOMRect(0, innerHeight, innerWidth, 1) : origem?.isConnected ? origem : null
  return (
    <MorphDialog
      open={aberto}
      onClose={fechar}
      from={deOnde}
      labelledBy="titulo-modal"
      className={`bg-superficie-cartao rounded-[32px] ${modal ? TAMANHO[modal.tipo] : ''}`}
    >
      {modal?.tipo === 'candidatura' && <DetalheCandidatura key={modal.id} id={modal.id} />}
      {modal?.tipo === 'nova' && aberto && <FormularioNova />}
      {modal?.tipo === 'pendencias' && <FolhaPendencias />}
      {/* Com um modal aberto, o navegador trava o que está fora dele. Aqui dentro, o Desfazer continua respondendo. */}
      {!desktop && aberto && <Avisos />}
    </MorphDialog>
  )
}
