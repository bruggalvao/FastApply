import { Animado } from '@/componentes/icones/Animado'
import { PlusIcon } from '@/componentes/icones/plus'
import { BotaoTema } from './BotaoTema'
import { useTela } from '@/estado/tela'
import { Busca } from './Busca'
import { SpringButton } from './fluid/spring-button/SpringButton'

export function Topo() {
  const abrir = useTela((s) => s.abrir)
  return (
    <header className="relative z-20 flex items-center gap-3 px-4 py-3 lg:col-start-2 lg:px-8">
      <Busca />
      <span className="ml-auto hidden text-sm text-apagado md:block">Dados de exemplo</span>
      <BotaoTema className="rounded-full bg-cartao lg:hidden" />
      <SpringButton onClick={(e) => abrir({ tipo: 'nova' }, e.currentTarget)} aria-label="Nova candidatura" className="flex shrink-0 items-center gap-2">
        <Animado icone={PlusIcon} className="size-[18px]" />
        <span className="hidden sm:inline">Nova candidatura</span>
      </SpringButton>
    </header>
  )
}
