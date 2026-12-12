# FastApply

Acha vagas remotas, adapta o currículo para cada uma, se candidata e mostra tudo num portal.

## O que tem aqui

| Pasta | O que é | Estado |
|---|---|---|
| [`frontend/`](frontend) | Portal de acompanhamento: candidaturas, fila do robô, agenda, análises, mentor, integrações e nota de ATS do currículo | Protótipo, com dados de exemplo |
| [`apply_automation/`](apply_automation) | Robô que busca vagas, adapta o currículo em LaTeX e envia a candidatura | Funciona pela linha de comando |
| [`backend/`](backend) | API que vai ligar o portal ao robô | Ainda não começou |

O portal e o robô **ainda não conversam**. No portal, o robô, o Google Agenda e o Mentor IA são simulados.

## Rodar o portal

Precisa de Node 22 ou mais novo.

```sh
cd frontend
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

| Comando | Faz |
|---|---|
| `npm run dev` | Sobe o portal e atualiza a tela a cada mudança |
| `npm test` | Roda os testes |
| `npm run build` | Confere os tipos e gera a versão final em `dist/` |

Feito com React, TypeScript, Vite, Tailwind, Motion, Zustand e componentes do [Fluid UI](https://fluidui.willradoux.com/).

## Rodar o robô

Ele precisa de mais coisas instaladas (navegador, compilador de LaTeX e um agente de código). O passo a passo está em [`apply_automation/README.md`](apply_automation/README.md).

Currículo, respostas e logins ficam em `apply_automation/dados/`, fora do git. Nunca suba essa pasta nem o `.env`.

## Como contribuir

Quem é contribuidor pode fazer push direto na `main`. Antes de subir, rode `npm test` na pasta em que mexeu.

Se preferir abrir um PR, coloque a label do seu squad e espere **2 aprovações** antes do merge. Isso é um combinado do time: o GitHub não bloqueia.

| Squad | Label |
|---|---|
| IA | `squad: IA` |
| Backend | `squad: backend` |
| Frontend | `squad: frontend` |
