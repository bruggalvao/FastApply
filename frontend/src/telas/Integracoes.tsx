import { Cabos } from '@/componentes/integracoes/Cabos'
import { CartaoGoogle } from '@/componentes/integracoes/CartaoGoogle'
import { CartaoRobo } from '@/componentes/integracoes/CartaoRobo'
import { useIntegracoes } from '@/estado/integracoes'

export default function Integracoes() {
  const robo = useIntegracoes((s) => s.roboConectado)
  const google = useIntegracoes((s) => s.google.conectado)
  const titulo = robo && google ? 'Tudo ligado' : robo ? 'Falta ligar sua agenda' : google ? 'Falta ligar seu robô' : 'Ligue seu robô e sua agenda'
  return (
    <div className="mx-auto grid max-w-[1240px] gap-4 px-4 pt-1 pb-10 lg:grid-cols-2 lg:px-8">
      <section className="rounded-[32px] bg-marca p-5 text-noite sm:p-8 lg:col-span-2">
        <h1 className="mb-8 text-[clamp(30px,4.6vw,52px)] leading-[1.04] font-bold">{titulo}</h1>
        <Cabos robo={robo} google={google} />
      </section>
      <CartaoRobo />
      <CartaoGoogle />
    </div>
  )
}
