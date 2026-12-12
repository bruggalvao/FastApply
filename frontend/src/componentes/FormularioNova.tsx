import { useState } from 'react'
import { PLATAFORMAS, type Plataforma } from '@/dominio/tipos'
import { useLoja } from '@/estado/loja'
import { useTela } from '@/estado/tela'
import { SegmentedPicker } from './fluid/segmented-picker/SegmentedPicker'
import { SpringButton } from './fluid/spring-button/SpringButton'

const OPCOES = PLATAFORMAS.map((value) => ({ value, label: value }))

export function FormularioNova() {
  const adicionar = useLoja((s) => s.adicionar)
  const fechar = useTela((s) => s.fechar)
  const [empresa, setEmpresa] = useState('')
  const [cargo, setCargo] = useState('')
  const [plataforma, setPlataforma] = useState<Plataforma>('LinkedIn')
  const [tentou, setTentou] = useState(false)
  const falta = { empresa: empresa.trim() === '', cargo: cargo.trim() === '' }

  return (
    <form
      noValidate
      className="grid gap-5 p-6 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault()
        setTentou(true)
        if (falta.empresa || falta.cargo) return
        adicionar({ empresa: empresa.trim(), cargo: cargo.trim(), plataforma })
        fechar()
      }}
    >
      <h2 id="titulo-modal" className="text-2xl font-bold">Nova candidatura</h2>
      <label className="grid gap-2 text-sm font-medium">
        Empresa
        <input id="nova-empresa" autoFocus className="campo" value={empresa} onChange={(e) => setEmpresa(e.target.value)} aria-invalid={tentou && falta.empresa} aria-describedby="erro-empresa" />
        <span id="erro-empresa" className="text-[13px] text-brasa empty:hidden">{tentou && falta.empresa ? 'Escreva o nome da empresa.' : ''}</span>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Cargo
        <input id="nova-cargo" className="campo" value={cargo} onChange={(e) => setCargo(e.target.value)} aria-invalid={tentou && falta.cargo} aria-describedby="erro-cargo" />
        <span id="erro-cargo" className="text-[13px] text-brasa empty:hidden">{tentou && falta.cargo ? 'Escreva o cargo.' : ''}</span>
      </label>
      <SegmentedPicker label="Plataforma" value={plataforma} onChange={setPlataforma} options={OPCOES} />
      <div className="flex justify-end gap-2">
        <SpringButton type="button" variant="quiet" onClick={fechar}>Cancelar</SpringButton>
        <SpringButton type="submit">Adicionar</SpringButton>
      </div>
    </form>
  )
}
