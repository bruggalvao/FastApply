import { useTela } from '@/estado/tela'
import { DetalheCandidatura } from './DetalheCandidatura'
import { FormularioNova } from './FormularioNova'
import { MorphDialog } from './fluid/morph-dialog/MorphDialog'

const TAMANHO = {
  candidatura: 'w-[min(860px,100%)] h-[min(720px,100%)]',
  nova: 'w-[min(480px,100%)]',
} as const

export function Modais() {
  const { modal, aberto, origem, fechar } = useTela()
  return (
    <MorphDialog open={aberto} onClose={fechar} from={origem?.isConnected ? origem : null} labelledBy="titulo-modal" className={`bg-cartao rounded-[28px] ${modal ? TAMANHO[modal.tipo] : ''}`}>
      {modal?.tipo === 'candidatura' && <DetalheCandidatura key={modal.id} id={modal.id} />}
      {modal?.tipo === 'nova' && aberto && <FormularioNova />}
    </MorphDialog>
  )
}
