import { SkipForward } from 'lucide-react'
import { Animado } from '@/componentes/icones/Animado'
import { SendIcon } from '@/componentes/icones/send'
import { AnimatePresence, useMotionValue, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useState } from 'react'
import { LogoEmpresa } from '@/componentes/Empresa'
import { Aderencia, Pagina } from '@/componentes/Etiquetas'
import { Pet } from '@/componentes/fluid/pet/Pet'
import { SpringButton } from '@/componentes/fluid/spring-button/SpringButton'
import type { Vaga } from '@/dominio/tipos'
import { useRoboAtivo } from '@/estado/integracoes'
import { useLoja } from '@/estado/loja'

const NO_BARALHO = 3
const DISTANCIA = 110
const VELOCIDADE = 600
type Destino = 'enviar' | 'pular'

function Carta({ vaga, posicao, decidir }: { vaga: Vaga; posicao: number; decidir(destino: Destino): void }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-260, 260], [-12, 12])
  const enviar = useTransform(x, [20, DISTANCIA], [0, 1])
  const pular = useTransform(x, [-DISTANCIA, -20], [1, 0])
  const naFrente = posicao === 0
  return (
    <m.article
      className="absolute inset-0 flex cursor-grab touch-pan-y flex-col rounded-[32px] border border-linha bg-cartao p-6 select-none active:cursor-grabbing sm:p-8"
      style={{ x, rotate, zIndex: NO_BARALHO - posicao }}
      initial={{ scale: 0.86, y: 54, opacity: 0 }}
      animate={{ scale: 1 - posicao * 0.05, y: posicao * 34, opacity: 1 }}
      variants={{ sair: (destino: Destino) => ({ x: destino === 'enviar' ? 560 : -560, opacity: 0, transition: { duration: 0.28 } }) }}
      exit="sair"
      drag={naFrente ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, { offset, velocity }) => {
        if (offset.x > DISTANCIA || velocity.x > VELOCIDADE) decidir('enviar')
        else if (offset.x < -DISTANCIA || velocity.x < -VELOCIDADE) decidir('pular')
      }}
      aria-hidden={!naFrente}
    >
      <m.span aria-hidden style={{ opacity: enviar }} className="absolute top-6 right-6 rounded-full bg-folha px-4 py-2 font-bold text-cartao">Enviar</m.span>
      <m.span aria-hidden style={{ opacity: pular }} className="absolute top-6 right-6 rounded-full bg-brasa px-4 py-2 font-bold text-cartao">Pular</m.span>
      <LogoEmpresa nome={vaga.empresa} className="mb-5 size-16 rounded-[20px] text-3xl" />
      <h2 className="text-[28px] leading-tight font-bold">{vaga.cargo}</h2>
      <p className="mt-1 text-lg text-apagado">{vaga.empresa}, {vaga.plataforma}</p>
      <p className="mt-4 text-[17px]">{vaga.motivo}.</p>
      <ul className="mt-4 flex flex-wrap gap-2">{vaga.palavras.map((p) => <li key={p} className="rounded-full bg-suave px-3 py-1.5 text-sm font-medium">{p}</li>)}</ul>
      <div className="mt-auto flex items-end justify-between pt-4"><span className="font-semibold">{vaga.salario ?? 'Salário não informado'}</span><span className="text-right"><b className="block text-4xl leading-none font-bold">{vaga.aderencia}</b><span className="text-[13px] text-apagado">de 10, combina</span></span></div>
    </m.article>
  )
}

export default function Fila() {
  const { fila, pendencias, enviarVaga, pularVaga, concluirPendencia } = useLoja()
  const roboAtivo = useRoboAtivo()
  const [destino, setDestino] = useState<Destino>('enviar')
  const decidir = (escolha: Destino) => {
    if (!fila[0]) return
    setDestino(escolha)
    if (escolha === 'enviar') enviarVaga(fila[0].id)
    else pularVaga(fila[0].id)
  }
  return (
    <Pagina titulo="Fila do robô" texto={roboAtivo ? 'O robô envia uma por uma. Arraste para a direita para enviar já, ou para a esquerda para pular.' : 'O robô está parado. Você ainda pode enviar na mão.'}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <div
          role="group"
          aria-label="Escolher vaga. Seta direita envia, seta esquerda pula"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return
            if (e.key === 'ArrowRight') decidir('enviar')
            if (e.key === 'ArrowLeft') decidir('pular')
          }}
          className="rounded-[32px]"
        >
          <div className="relative mb-16 h-[450px]">
            <AnimatePresence custom={destino}>
              {fila.slice(0, NO_BARALHO).map((vaga, i) => <Carta key={vaga.id} vaga={vaga} posicao={i} decidir={decidir} />)}
            </AnimatePresence>
            {fila.length === 0 && <div className="cartao grid h-full place-content-center justify-items-center gap-3 p-8 text-center"><div className="size-24"><Pet mood="happy" color="var(--marca)" /></div><h2 className="text-2xl font-bold">Fila zerada</h2><p className="text-apagado">Na próxima busca chegam vagas novas.</p></div>}
          </div>
          {fila.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              <SpringButton variant="quiet" onClick={() => decidir('pular')} className="flex items-center justify-center gap-2"><SkipForward className="size-4" aria-hidden />Pular</SpringButton>
              <SpringButton onClick={() => decidir('enviar')} className="flex items-center justify-center gap-2"><Animado icone={SendIcon} className="size-4" />Enviar agora</SpringButton>
            </div>
          )}
        </div>

        <div className="grid content-start gap-4">
          {pendencias.length > 0 && (
            <section className="rounded-3xl bg-sol p-6 text-noite">
              <h2 className="text-xl font-bold">Pararam no captcha</h2>
              <p className="mt-1 mb-4">As respostas estão prontas. Abra a vaga, passe no teste e marque aqui.</p>
              <ul className="grid gap-2">
                <AnimatePresence initial={false}>
                  {pendencias.map((p) => (
                    <m.li key={p.id} layout exit={{ opacity: 0, x: 60 }} className="flex items-center gap-3 rounded-2xl bg-white/55 p-3">
                      <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{p.empresa}</b><span className="block truncate text-sm">{p.cargo}, {p.respostas} respostas</span></span>
                      <SpringButton className="bg-noite! text-white!" onClick={() => concluirPendencia(p.id)}>Já enviei</SpringButton>
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          )}
          {fila.length > 1 && (
            <section className="cartao p-6">
              <h2 className="mb-3 text-xl font-bold">Próximas {fila.length - 1}</h2>
              <ol className="max-h-[420px] overflow-x-hidden overflow-y-auto">
                {fila.slice(1).map((v) => (
                  <m.li key={v.id} layout="position" className="flex items-center gap-3 py-2">
                    <LogoEmpresa nome={v.empresa} />
                    <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{v.empresa}</b><span className="block truncate text-sm text-apagado">{v.cargo}</span></span>
                    <Aderencia nota={v.aderencia} className="pr-2" />
                  </m.li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>
    </Pagina>
  )
}
