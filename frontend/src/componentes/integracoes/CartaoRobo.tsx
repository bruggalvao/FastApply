import { Minus } from 'lucide-react'
import { Animado } from '@/componentes/icones/Animado'
import { PlusIcon } from '@/componentes/icones/plus'
import * as m from 'motion/react-m'
import { useEffect, useMemo, useState } from 'react'
import { type Conta, CONTAS_DO_ROBO, type ContaDoRobo, enviadasHojePorPlataforma, gerarCodigo, TETO_SEGURO, VALIDADE_DO_CODIGO } from '@/dominio/robo'
import { useIntegracoes } from '@/estado/integracoes'
import { useLoja } from '@/estado/loja'
import { hora } from '@/lib/datas'
import { LogoEmpresa } from '../Empresa'
import { SpringButton } from '../fluid/spring-button/SpringButton'
import { SpringSwitch } from '../fluid/spring-switch/SpringSwitch'
import { Comando } from './Comando'
import { Desconectar } from './Desconectar'

const PERFIL_NAVEGADOR: Record<ContaDoRobo, string> = { LinkedIn: 'linkedin', Gupy: 'gupy' }
const BOTAO_TETO = 'grid size-11 place-items-center rounded-full bg-cartao disabled:opacity-40'

export function CartaoRobo() {
  const conectado = useIntegracoes((s) => s.roboConectado)
  return <section className="cartao flex flex-col gap-5 p-6" aria-labelledby="titulo-robo">{conectado ? <Conectado /> : <Parear />}</section>
}

function Conectado() {
  const { contas, ultimoSinal, desconectarRobo } = useIntegracoes()
  const { candidaturas, roboLigado, alternarRobo } = useLoja()
  const enviadas = useMemo(() => enviadasHojePorPlataforma(candidaturas), [candidaturas])
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 id="titulo-robo" className="text-2xl font-bold">Robô de candidatura</h2><p className="text-apagado">Último sinal às {hora(ultimoSinal)}. Roda às 9h e às 19h.</p></div>
        <SpringSwitch label={roboLigado ? 'Enviando' : 'Em pausa'} checked={roboLigado} onChange={alternarRobo} />
      </div>
      <div>
        <h3 className="font-semibold">Contas que ele usa</h3>
        <p className="mb-3 text-sm text-apagado">O limite por dia protege sua conta de bloqueio. O máximo é {TETO_SEGURO}.</p>
        <ul className="grid gap-2">{CONTAS_DO_ROBO.map((conta) => <LinhaConta key={conta} conta={conta} dados={contas[conta]} enviadas={enviadas.get(conta) ?? 0} />)}</ul>
        <p className="mt-3 text-sm text-apagado">Ashby, Greenhouse e Lever não pedem login.</p>
      </div>
      <Desconectar aviso="O robô para de enviar e some daqui. Suas candidaturas ficam salvas." onConfirmar={desconectarRobo} />
    </>
  )
}

function LinhaConta({ conta, dados: { logada, teto }, enviadas }: { conta: ContaDoRobo; dados: Conta; enviadas: number }) {
  const { mudarTeto, religarConta } = useIntegracoes.getState()
  return (
    <m.li layout className="rounded-2xl bg-suave p-4">
      <div className="flex flex-wrap items-center gap-3">
        <LogoEmpresa nome={conta} />
        <div className="min-w-[110px] flex-1">
          <p className="font-semibold">{conta}</p>
          <p className={logada ? 'text-sm text-apagado' : 'text-sm font-semibold text-brasa'}>{logada ? `${enviadas} de ${teto} hoje` : 'O login venceu'}</p>
        </div>
        {logada && (
          <div role="group" aria-label={`Limite por dia: ${conta}`} className="flex items-center gap-1">
            <button type="button" aria-label="Diminuir" disabled={teto === 0} onClick={() => mudarTeto(conta, teto - 1)} className={BOTAO_TETO}><Minus className="size-4" /></button>
            <m.output key={teto} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-9 text-center text-lg font-bold tabular-nums">{teto}</m.output>
            <button type="button" aria-label="Aumentar" disabled={teto === TETO_SEGURO} onClick={() => mudarTeto(conta, teto + 1)} className={BOTAO_TETO}><Animado icone={PlusIcon} className="size-4" /></button>
          </div>
        )}
      </div>
      {!logada && (
        <div className="mt-4 grid gap-3">
          <p className="text-sm">As vagas da {conta} estão esperando. Rode isto na máquina do robô e entre na sua conta. A senha nunca passa por aqui.</p>
          <Comando texto={`sh navegador/tela-remota.sh ${PERFIL_NAVEGADOR[conta]}`} />
          <SpringButton className="justify-self-start" onClick={() => religarConta(conta)}>Já entrei</SpringButton>
        </div>
      )}
    </m.li>
  )
}

const novoConvite = () => ({ codigo: gerarCodigo(), venceEm: Date.now() + VALIDADE_DO_CODIGO })

function Parear() {
  const conectar = useIntegracoes((s) => s.conectarRobo)
  const [convite, setConvite] = useState(novoConvite)
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(relogio)
  }, [])
  const segundos = Math.max(0, Math.ceil((convite.venceEm - agora) / 1000))
  const venceu = segundos === 0
  const renovar = () => {
    setAgora(Date.now())
    setConvite(novoConvite())
  }
  return (
    <>
      <div><h2 id="titulo-robo" className="text-2xl font-bold">Conecte seu robô</h2><p className="mt-1 text-apagado">Ele roda na sua máquina e liga para cá. Você não abre porta nenhuma.</p></div>
      <div className="rounded-3xl bg-suave p-6 text-center">
        <p className="text-sm text-apagado">Código de conexão</p>
        <m.p key={convite.codigo} initial={{ opacity: 0, y: 12 }} animate={{ opacity: venceu ? 0.35 : 1, y: 0 }} className="my-2 font-mono text-[clamp(28px,5vw,44px)] leading-none font-medium">{convite.codigo}</m.p>
        {venceu ? <SpringButton variant="quiet" onClick={renovar}>Gerar outro código</SpringButton> : <p className="text-sm text-apagado tabular-nums">Vale por {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, '0')} e só uma vez</p>}
      </div>
      <div className="grid gap-2"><p className="font-semibold">Rode na pasta do robô</p><Comando texto={`node portal/conectar.mjs ${convite.codigo}`} /><p className="text-[13px] text-apagado">Protótipo: este comando ainda vai ser criado.</p></div>
      <SpringButton disabled={venceu} onClick={conectar}>Simular a conexão</SpringButton>
    </>
  )
}
