import { Check, X as Falta } from 'lucide-react'
import { Animado } from '@/componentes/icones/Animado'
import { XIcon } from '@/componentes/icones/x'
import { ArchiveIcon } from '@/componentes/icones/archive'
import * as m from 'motion/react-m'
import { useMemo } from 'react'
import { contemPalavra, texParaTexto } from '@/dominio/ats'
import { normalizar } from '@/dominio/funil'
import { COR_ETAPA, ETAPAS, NOME_ETAPA } from '@/dominio/tipos'
import { useLoja } from '@/estado/loja'
import { useTela } from '@/estado/tela'
import { cn } from '@/lib/cn'
import { dataCurta, haQuanto, hora } from '@/lib/datas'
import { LogoEmpresa } from './Empresa'
import { SpringButton } from './fluid/spring-button/SpringButton'

export function DetalheCandidatura({ id }: { id: string }) {
  const candidatura = useLoja((s) => s.candidaturas.find((c) => c.id === id))
  const entrevista = useLoja((s) => s.entrevistas.find((e) => e.candidaturaId === id))
  const tex = useLoja((s) => s.perfil.tex)
  const { mover, anotar, arquivar } = useLoja.getState()
  const fechar = useTela((s) => s.fechar)
  const curriculo = useMemo(() => normalizar(texParaTexto(tex)), [tex])
  if (!candidatura) return null
  const { empresa, cargo, plataforma, etapa, aderencia, salario, palavras, historico, peloRobo, notas } = candidatura

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-start gap-4 p-6 pb-5">
        <LogoEmpresa nome={empresa} className="size-14 rounded-[18px] text-2xl" />
        <div className="min-w-0 flex-1">
          <h2 id="titulo-modal" className="text-2xl leading-tight font-bold">{empresa}</h2>
          <p className="text-apagado">{cargo}</p>
        </div>
        <button type="button" aria-label="Fechar" onClick={fechar} className="grid size-11 shrink-0 place-items-center rounded-full bg-suave"><Animado icone={XIcon} className="size-5" /></button>
      </header>

      <div role="radiogroup" aria-label="Etapa" className="mx-6 flex shrink-0 gap-1 overflow-x-auto rounded-2xl bg-suave p-1">
        {ETAPAS.map((opcao) => {
          const ativa = opcao === etapa
          return (
            <button key={opcao} type="button" role="radio" aria-checked={ativa} onClick={() => mover(id, opcao)} className={cn('relative min-h-11 flex-1 rounded-xl px-3 text-sm font-semibold whitespace-nowrap transition-colors', ativa ? 'text-cartao' : 'text-apagado hover:text-tinta')}>
              {ativa && <m.span layoutId="etapa-ativa" className="absolute inset-0 rounded-xl" style={{ background: COR_ETAPA[etapa] }} />}
              <span className="relative">{NOME_ETAPA[opcao]}</span>
            </button>
          )
        })}
      </div>

      <div className="grid flex-1 gap-8 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section>
          <dl className="mb-7 grid grid-cols-2 gap-y-4 text-[15px]">
            {[['Plataforma', plataforma], ['Salário', salario ?? 'Não informado'], ['Combina com você', `${aderencia} de 10`], ['Quem enviou', peloRobo ? 'Robô' : 'Você']].map(([nome, valor]) => (
              <div key={nome}><dt className="text-[13px] text-apagado">{nome}</dt><dd className="font-semibold">{valor}</dd></div>
            ))}
          </dl>
          {palavras.length > 0 && (
            <>
              <h3 className="mb-1 font-semibold">O que a vaga pede</h3>
              <p className="mb-3 text-sm text-apagado">Comparado com o currículo do seu perfil.</p>
              <ul className="flex flex-wrap gap-2">
                {palavras.map((palavra) => {
                  const tem = contemPalavra(curriculo, palavra)
                  return (
                    <li key={palavra} className={cn('inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium', tem ? 'bg-folha/15 text-folha' : 'bg-brasa/12 text-brasa')}>
                      {tem ? <Check className="size-3.5" aria-label="Você tem" /> : <Falta className="size-3.5" aria-label="Falta" />}{palavra}
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </section>

        <section>
          <h3 className="mb-4 font-semibold">Linha do tempo</h3>
          <ol>
            {entrevista && (
              <li className="relative pb-5 pl-7">
                <span className="absolute top-1.5 left-0 size-3 rounded-full border-2 border-azul" />
                <span className="absolute top-5 bottom-0 left-[5px] w-0.5 bg-linha" />
                <p className="font-semibold text-azul">{entrevista.titulo}</p>
                <p className="text-sm text-apagado">{dataCurta(entrevista.inicio)}, às {hora(entrevista.inicio)}</p>
              </li>
            )}
            {historico.toReversed().map((passo, i) => (
              <m.li key={`${passo.etapa}${passo.em}`} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative pb-5 pl-7 last:pb-0">
                <span className="absolute top-1.5 left-0 size-3 rounded-full" style={{ background: COR_ETAPA[passo.etapa] }} />
                {i < historico.length - 1 && <span className="absolute top-5 bottom-0 left-[5px] w-0.5 bg-linha" />}
                <p className="font-semibold">{NOME_ETAPA[passo.etapa]}</p>
                <p className="text-sm text-apagado">{dataCurta(passo.em)}, {haQuanto(passo.em)}</p>
              </m.li>
            ))}
          </ol>
        </section>

        <label className="grid gap-2 font-semibold md:col-span-2">
          Suas notas
          <textarea id="notas" value={notas} onChange={(e) => anotar(id, e.target.value)} rows={3} placeholder="Com quem falou, o que perguntar, o que combinou" className="campo resize-y py-3 font-normal" />
        </label>
      </div>

      <footer className="flex justify-end px-6 pb-6">
        <SpringButton variant="quiet" className="flex items-center gap-2" onClick={() => { arquivar([id]); fechar() }}><Animado icone={ArchiveIcon} className="size-4" />Arquivar</SpringButton>
      </footer>
    </div>
  )
}
