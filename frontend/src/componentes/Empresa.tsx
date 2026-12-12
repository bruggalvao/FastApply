import { cn } from '@/lib/cn'

const CORES = ['#ffce00', '#00a9d5', '#8fdcf0', '#ffe680', '#e3e3e3', '#b8b8b8', '#5cc8e4', '#fff0b3']

function corDe(nome: string) {
  let soma = 0
  for (let i = 0; i < nome.length; i++) soma = (soma * 31 + nome.charCodeAt(i)) >>> 0
  return CORES[soma % CORES.length]
}

export function LogoEmpresa({ nome, className }: { nome: string; className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-[13px] text-[17px] font-bold text-noite', className)} style={{ background: corDe(nome) }}>
      {nome.charAt(0)}
    </span>
  )
}
