import { Animado } from '@/componentes/icones/Animado'
import { UploadIcon } from '@/componentes/icones/upload'
import * as m from 'motion/react-m'
import { type DragEvent, useDeferredValue, useRef, useState } from 'react'
import { Pagina } from '@/componentes/Etiquetas'
import { ProgressRing } from '@/componentes/fluid/progress-ring/ProgressRing'
import { SpringButton } from '@/componentes/fluid/spring-button/SpringButton'
import { faixaDaNota } from '@/dominio/ats'
import { useAts } from '@/estado/ats'
import { useLoja } from '@/estado/loja'
import { irPara } from '@/estado/rota'

const TAMANHO_MAXIMO = 300_000

export default function Perfil() {
  const perfil = useLoja((s) => s.perfil)
  const { salvarPerfil, avisar } = useLoja.getState()
  const [nome, setNome] = useState(perfil.nome)
  const [cargo, setCargo] = useState(perfil.cargo)
  const [tex, setTex] = useState(perfil.tex)
  const [sobre, setSobre] = useState(false)
  const arquivo = useRef<HTMLInputElement>(null)
  const numeros = useRef<HTMLPreElement>(null)
  const ats = useAts(useDeferredValue(tex))
  const mudou = nome !== perfil.nome || cargo !== perfil.cargo || tex !== perfil.tex

  const ler = async (escolhido: File | undefined) => {
    if (!escolhido) return
    if (!escolhido.name.toLowerCase().endsWith('.tex')) return avisar({ texto: 'Só aceito arquivo .tex' })
    if (escolhido.size > TAMANHO_MAXIMO) return avisar({ texto: 'Arquivo grande demais' })
    setTex((await escolhido.text()).replace(/\r\n/g, '\n'))
  }
  const soltar = (e: DragEvent) => {
    e.preventDefault()
    setSobre(false)
    void ler(e.dataTransfer.files[0])
  }

  return (
    <Pagina titulo="Perfil" texto="O robô usa este currículo como base para cada vaga." acao={<SpringButton disabled={!mudou} onClick={() => salvarPerfil({ nome, cargo, tex })}>{mudou ? 'Salvar' : 'Tudo salvo'}</SpringButton>}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid content-start gap-4">
          <section className="cartao grid gap-4 p-6 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">Nome<input id="perfil-nome" autoComplete="name" className="campo" value={nome} onChange={(e) => setNome(e.target.value)} /></label>
            <label className="grid gap-2 text-sm font-medium">Cargo que você busca<input id="perfil-cargo" className="campo" value={cargo} onChange={(e) => setCargo(e.target.value)} /></label>
          </section>
          <section className="cartao overflow-hidden" onDragOver={(e) => { e.preventDefault(); setSobre(true) }} onDragLeave={() => setSobre(false)} onDrop={soltar}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
              <div><label htmlFor="curriculo-tex" className="text-xl font-bold tracking-tight">Currículo em LaTeX</label><p id="ajuda-tex" className="text-sm text-apagado">Cole o código .tex ou solte o arquivo aqui.</p></div>
              <input ref={arquivo} id="arquivo-tex" aria-label="Arquivo .tex" type="file" accept=".tex" className="hidden" onChange={(e) => { void ler(e.target.files?.[0]); e.target.value = '' }} />
              <SpringButton variant="quiet" className="flex items-center gap-2" onClick={() => arquivo.current?.click()}><Animado icone={UploadIcon} className="size-4" />Abrir .tex</SpringButton>
            </div>
            <div className={`flex h-[560px] border-t-2 font-mono text-[13px] leading-[1.65] transition-colors ${sobre ? 'border-sol bg-sol/15' : 'border-linha'}`}>
              <pre ref={numeros} aria-hidden className="w-12 shrink-0 overflow-hidden pt-4 pb-12 pr-3 text-right text-apagado select-none">{Array.from({ length: tex.split('\n').length }, (_, i) => i + 1).join('\n')}</pre>
              <textarea id="curriculo-tex" aria-describedby="ajuda-tex" spellCheck={false} wrap="off" maxLength={TAMANHO_MAXIMO} value={tex} onChange={(e) => setTex(e.target.value)} onScroll={(e) => { if (numeros.current) numeros.current.scrollTop = e.currentTarget.scrollTop }} placeholder={'\\documentclass{article}\n\\begin{document}\n...'} className="min-w-0 flex-1 resize-none bg-transparent py-4 pr-4 outline-none" />
            </div>
          </section>
        </div>

        <section className="cartao self-start p-6" aria-label="Nota de ATS">
          <div className="tom-marca flex items-center gap-5">
            <ProgressRing label="ATS" value={ats.nota} size={136} locale="pt-BR" />
            <div><h2 className="text-2xl leading-tight font-bold">{ats.vazio ? 'Sem currículo ainda' : faixaDaNota(ats.nota)}</h2><p className="mt-1 text-sm text-apagado">{ats.vazio ? 'Cole o .tex e a nota aparece.' : 'Muda na hora, enquanto você escreve.'}</p></div>
          </div>
          <ul className="mt-6 grid gap-5">
            {ats.criterios.map((c) => (
              <li key={c.id}>
                <div className="mb-1.5 flex justify-between gap-3 text-[15px] font-semibold"><span>{c.nome}</span><span className="tabular-nums">{c.pontos}<span className="text-apagado">/{c.maximo}</span></span></div>
                <div className="h-2 overflow-hidden rounded-full bg-suave"><m.div className={`h-full origin-left rounded-full ${c.pontos === c.maximo ? 'bg-marca' : 'bg-sol'}`} initial={{ scaleX: 0 }} animate={{ scaleX: c.pontos / c.maximo }} /></div>
                <p className="mt-1.5 text-sm text-apagado">{c.dica}</p>
              </li>
            ))}
          </ul>
          {!ats.vazio && <SpringButton className="mt-6 w-full" onClick={() => { if (mudou) salvarPerfil({ nome, cargo, tex }); irPara('mentor') }}>{mudou ? 'Salvar e falar com o mentor' : 'Falar com o mentor'}</SpringButton>}
          <p className="mt-4 text-[13px] text-apagado">É uma estimativa nossa. Cada empresa usa um robô diferente.</p>
        </section>
      </div>
    </Pagina>
  )
}
