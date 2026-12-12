import { useState } from 'react'
import { SpringButton } from '../fluid/spring-button/SpringButton'

export function Desconectar({ aviso, onConfirmar }: { aviso: string; onConfirmar(): void }) {
  const [certeza, setCerteza] = useState(false)
  if (!certeza) return <button type="button" onClick={() => setCerteza(true)} className="min-h-11 self-start text-sm font-semibold text-brasa underline underline-offset-4">Desconectar</button>
  return (
    <div className="rounded-2xl bg-brasa/10 p-4">
      <p className="mb-3">{aviso}</p>
      <div className="flex flex-wrap gap-2">
        <SpringButton className="bg-brasa! text-cartao!" onClick={onConfirmar}>Desconectar</SpringButton>
        <SpringButton variant="quiet" autoFocus onClick={() => setCerteza(false)}>Deixar ligado</SpringButton>
      </div>
    </div>
  )
}
