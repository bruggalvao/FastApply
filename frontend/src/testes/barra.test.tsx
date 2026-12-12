import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { domMax, LazyMotion } from 'motion/react'
import { Barra } from '@/componentes/Barra'
import { useAparencia } from '@/estado/aparencia'
import { useLoja } from '@/estado/loja'

const montar = () => render(<LazyMotion features={domMax} strict><Barra rota="hoje" /></LazyMotion>)
const salvo = () => JSON.parse(localStorage.getItem('fastapply:aparencia') ?? '{}')

beforeAll(() => {
  window.matchMedia = ((media: string) => ({ matches: true, media, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  useAparencia.setState({ tema: null, recolhida: false })
})

describe('barra lateral', () => {
  it('recolhe, expande e lembra da escolha', async () => {
    montar()
    await userEvent.click(screen.getByRole('button', { name: 'Recolher menu' }))
    expect(screen.getByRole('button', { name: 'Expandir menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(salvo().recolhida).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Expandir menu' }))
    expect(salvo().recolhida).toBe(false)
  })
  it('só mostra o nome da tela na dica quando está recolhida', async () => {
    montar()
    const agenda = screen.getByRole('link', { name: 'Agenda' })
    await userEvent.hover(agenda)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    await userEvent.unhover(agenda)
    fireEvent.click(screen.getByRole('button', { name: 'Recolher menu' }))
    await userEvent.hover(agenda)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Agenda')
    await userEvent.unhover(agenda)
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument())
  })
  it('a dica do usuário mostra nome, cargo e nota', async () => {
    montar()
    const { nome, cargo } = useLoja.getState().perfil
    await userEvent.hover(screen.getByRole('link', { name: `${nome}, abrir perfil` }))
    const dica = within(screen.getByRole('tooltip'))
    expect(dica.getByText(nome)).toBeInTheDocument()
    expect(dica.getByText(cargo)).toBeInTheDocument()
    expect(dica.getByText('Nota de ATS')).toBeInTheDocument()
  })
  it('troca o tema partindo do sistema e guarda', async () => {
    montar()
    await userEvent.click(screen.getByRole('button', { name: 'Usar tema claro' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(salvo().tema).toBe('light')
    await userEvent.click(screen.getByRole('button', { name: 'Usar tema escuro' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
  it('ignora preferência estragada no navegador', async () => {
    localStorage.setItem('fastapply:aparencia', '{"tema":"roxo","recolhida":"sim"}')
    vi.resetModules()
    const { useAparencia: nova } = await import('@/estado/aparencia')
    expect(nova.getState()).toMatchObject({ tema: null, recolhida: false })
  })
})
