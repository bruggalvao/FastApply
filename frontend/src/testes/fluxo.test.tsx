import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { domMax, LazyMotion } from 'motion/react'
import { fatia, Fluxo } from '@/componentes/Fluxo'
import { useTela } from '@/estado/tela'

const montar = (alcance: Parameters<typeof Fluxo>[0]['alcance']) => render(<LazyMotion features={domMax} strict><Fluxo alcance={alcance} /></LazyMotion>)

describe('funil', () => {
  it('cada fatia começa onde a anterior termina', () => {
    expect(fatia(0, 2)).toBe('polygon(0% 0, 100% 0, 81% 100%, 19% 100%)')
    expect(fatia(1, 2)).toBe('polygon(19% 0, 81% 0, 62% 100%, 38% 100%)')
  })
  it('mostra as etapas em ordem, com quantos passam, e abre a etapa', async () => {
    montar({ enviada: 200, triagem: 50, tecnica: 10, final: 5, oferta: 1 })
    const etapas = screen.getAllByRole('button')
    expect(etapas).toHaveLength(5)
    expect(etapas[0]).not.toHaveTextContent('%')
    expect(etapas[1]).toHaveTextContent('25%')
    await userEvent.click(etapas[1])
    expect(useTela.getState().etapa).toBe('triagem')
  })
  it('aguenta tudo zerado', () => {
    montar({ enviada: 0, triagem: 0, tecnica: 0, final: 0, oferta: 0 })
    expect(screen.queryByText(/NaN|%/)).not.toBeInTheDocument()
  })
})
