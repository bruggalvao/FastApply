import { Command } from 'cmdk'
import { Animado } from '@/componentes/icones/Animado'
import { SearchIcon } from '@/componentes/icones/search'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useMemo, useRef, useState } from 'react'
import { filtrar, normalizar } from '@/dominio/funil'
import { useLoja } from '@/estado/loja'
import { irPara, type Rota } from '@/estado/rota'
import { useTela } from '@/estado/tela'
import { LogoEmpresa } from './Empresa'
import { EtiquetaEtapa } from './Etiquetas'

const MAXIMO = 6
const TELAS: [Rota, string][] = [['hoje', 'Hoje'], ['candidaturas', 'Candidaturas'], ['fila', 'Fila do robô'], ['agenda', 'Agenda'], ['analises', 'Análises'], ['mentor', 'Mentor IA'], ['integracoes', 'Integrações'], ['perfil', 'Perfil e currículo']]

export function Busca() {
  const [aberta, setAberta] = useState(false)
  const [busca, setBusca] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  const caixa = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        campo.current?.focus()
        campo.current?.select()
      }
    }
    addEventListener('keydown', atalho)
    return () => removeEventListener('keydown', atalho)
  }, [])

  const fechar = () => {
    setAberta(false)
    setBusca('')
    campo.current?.blur()
  }

  return (
    <Command
      shouldFilter={false}
      loop
      label="Buscar empresa ou tela"
      className="relative min-w-0 flex-1 sm:max-w-md"
      onKeyDown={(e) => {
        if (e.key === 'Escape') fechar()
      }}
    >
      <div ref={caixa} data-animar className="flex h-12 items-center gap-3 rounded-full bg-cartao px-4 transition-shadow focus-within:shadow-[0_0_0_2px_var(--marca)]">
        <Animado icone={SearchIcon} className="size-[18px] shrink-0 text-apagado" />
        <Command.Input
          ref={campo}
          id="busca-geral"
          value={busca}
          onValueChange={(texto) => {
            setBusca(texto)
            setAberta(true)
          }}
          onFocus={() => setAberta(true)}
          onClick={() => setAberta(true)}
          onBlur={() => setAberta(false)}
          placeholder="Buscar empresa ou tela"
          className="h-full min-w-0 flex-1 truncate bg-transparent text-base outline-none placeholder:text-apagado"
        />
        <kbd className="hidden rounded-lg bg-suave px-2 py-1 font-sans text-[13px] text-apagado sm:block">{aberta ? 'Esc' : 'Ctrl K'}</kbd>
      </div>
      <AnimatePresence>
        {aberta && (
          <m.div
            onMouseDown={(e) => e.preventDefault()}
            className="absolute top-full left-0 z-30 mt-2 w-full min-w-[calc(100vw-32px)] origin-top overflow-hidden rounded-3xl border border-linha bg-cartao p-2 shadow-2xl sm:min-w-[520px]"
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.12 } }}
          >
            <Resultados busca={busca} fechar={fechar} origem={() => caixa.current} />
          </m.div>
        )}
      </AnimatePresence>
    </Command>
  )
}

function Resultados({ busca, fechar, origem }: { busca: string; fechar(): void; origem(): HTMLElement | null }) {
  const candidaturas = useLoja((s) => s.candidaturas)
  const abrir = useTela((s) => s.abrir)
  const achadas = useMemo(() => filtrar(candidaturas, { busca, etapa: 'todas', plataforma: 'todas' }).slice(0, MAXIMO), [candidaturas, busca])
  const telas = TELAS.filter(([, nome]) => normalizar(nome).includes(normalizar(busca.trim())))
  const vazio = busca.trim() === ''

  const empresas = achadas.length > 0 && (
    <Command.Group heading={vazio ? 'Últimas candidaturas' : 'Candidaturas'}>
      {achadas.map((c) => (
        <Command.Item key={c.id} value={c.id} onSelect={() => { fechar(); abrir({ tipo: 'candidatura', id: c.id }, origem()) }}>
          <LogoEmpresa nome={c.empresa} className="size-8 rounded-[10px] text-sm" />
          <span className="min-w-0 flex-1 truncate"><b className="font-semibold">{c.empresa}</b> <span className="text-apagado">{c.cargo}</span></span>
          <EtiquetaEtapa etapa={c.etapa} />
        </Command.Item>
      ))}
    </Command.Group>
  )

  return (
    <Command.List className="max-h-[min(460px,65dvh)] overflow-y-auto">
      <Command.Empty className="py-10 text-center text-apagado">Nada com esse nome.</Command.Empty>
      {telas.length > 0 && !vazio && (
        <Command.Group heading="Telas">
          {telas.map(([rota, nome]) => <Command.Item key={rota} value={`tela-${rota}`} onSelect={() => { fechar(); irPara(rota) }}>{nome}</Command.Item>)}
        </Command.Group>
      )}
      {empresas}
    </Command.List>
  )
}
