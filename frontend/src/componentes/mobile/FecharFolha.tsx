import { useTela } from '@/estado/tela'
import { cn } from '@/lib/cn'
import { Alca } from '../ui/Alca'

/** A alça no topo das folhas do mobile. Tocar nela fecha a folha. */
export function FecharFolha({ className }: { className?: string }) {
  const fechar = useTela((s) => s.fechar)
  return (
    <button type="button" aria-label="Fechar" onClick={fechar} className={cn('grid h-[35px] w-24 place-items-center rounded-full', className)}>
      <Alca />
    </button>
  )
}
