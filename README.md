# CV Builder — Gerador e Editor de Currículo A4

Aplicação web em **React 19 + TypeScript + Vite + Tailwind CSS 4** para criar, personalizar e exportar currículos profissionais em **PDF (formato A4)** diretamente no navegador, sem servidor e com dados salvos localmente.

![Preview do CV Builder](./public/og-image.svg)

---

## Funcionalidades

- **6 modelos A4 prontos para impressão:** Clássico, Barra lateral, Tech Minimalista, Banner Pastel, Editorial 2 Colunas e Linha do Tempo.
- **Vários currículos salvos:** crie, duplique, renomeie e alterne entre perfis diferentes no `localStorage` (com migração automática de backups antigos).
- **Foto de perfil opcional:** upload com recorte quadrado automático e compressão JPEG leve, escolha de formato (círculo, arredondado, quadrado), tamanho (`PP`, `P`, `M`, `G`) e opção de ocultar sem apagar.
- **Seções flexíveis:** reordene seções (`Resumo`, `Habilidades`, `Experiência`, `Formação`, `Extras`), oculte qualquer bloco, edite títulos e alterne títulos padrão entre **Português** e **English**.
- **Seções extras como lista:** marque qualquer seção extra para converter linhas em marcadores `•`.
- **Desfazer / Refazer (`Ctrl+Z` / `Ctrl+Y`):** histórico com agrupamento inteligente de digitação.
- **Backup e edição em JSON:** importe/exporte arquivos `.json` (com validação de schema e avisos) ou cole/edite o JSON diretamente no editor.
- **Exportação fiel em PDF A4:** fontes embutidas localmente (`@fontsource/*`), `@page { size: A4 portrait; margin: 0 }` com supressão de cabeçalhos/rodapés do navegador, indicador visual de quebra de página e alerta quando passar de 1 folha.
- **Tema claro e escuro + Mobile-first:** preview A4 escalado fielmente em telas pequenas e barra inferior dedicada.

---

## Uso Local

### Pré-requisitos
- **Node.js 22+ / 24 LTS**

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:5173` no navegador.

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite |
| `npm run lint` | Executa o `oxlint` em `src/` |
| `npm test` | Executa a suíte de testes unitários com Vitest |
| `npm run build` | Verifica tipos (`tsc -b`) e gera o bundle de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |

---

## Exportando o PDF

Clique em **Exportar PDF** (ou `Ctrl+P` / `Cmd+P`), selecione **Salvar como PDF**, formato **A4**, layout **Retrato** e mantenha **Gráficos de segundo plano** ativado para preservar cores, tags e divisores.

---

## Licença

Distribuído sob a licença [MIT](./LICENSE).
