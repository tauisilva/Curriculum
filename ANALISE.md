# Relatório de Análise Técnica — CV Builder & Exporter

Análise estática e arquitetural do editor de currículos em **React 19 + TypeScript 6 + Vite 8 + Tailwind CSS 4**, com exportação em PDF A4 via impressão nativa do navegador (`window.print()`).

---

## 1. Estrutura de `src/`

```text
src/
├── App.tsx                         # Shell principal: layout responsivo, auto-fit de zoom, histórico, persistência e tema escuro
├── index.css                       # Import do Tailwind 4, variante dark, simulação da folha A4 e regras @media print
├── main.tsx                        # Ponto de entrada React 19 (createRoot + StrictMode)
├── components/
│   ├── Navbar.tsx                  # Barra superior: modo de visualização, zoom, tema claro/escuro, undo/redo, JSON, reset e imprimir
│   ├── ResumeEditor.tsx            # Container de edição em <fieldset>s empilháveis, colapsáveis e reordenáveis
│   ├── ResumePreview.tsx           # Folha A4 (#resume-to-print) com os 6 templates, medição de páginas e marcadores de quebra
│   └── editor/
│       ├── EducationTab.tsx        # Formulários de Formação Acadêmica (EducationTab) e Seções Extras com opção de lista (CustomTab)
│       ├── ExperienceTab.tsx       # Acordeão de experiências profissionais e CRUD/reordenação de bullets
│       ├── JsonTab.tsx             # Editor textual de JSON com validação, cópia, importação e exportação
│       ├── PersonalTab.tsx         # Campos de dados pessoais/links (PersonalTab) e resumo profissional (SummaryTab)
│       ├── PhotoUpload.tsx         # Upload, recorte/compressão via Canvas, visibilidade, formato e tamanho da foto
│       ├── SectionsTab.tsx         # Seletor de idioma (PT/EN), ordem global das seções, títulos customizados e visibilidade
│       ├── SkillsTab.tsx           # CRUD e reordenação de categorias de habilidades técnicas
│       ├── ThemeTab.tsx            # Seletor dos 6 layouts, alinhamento, cores pastel/Hex, fontes, tamanhos e densidade
│       ├── shared.ts               # Interface TabProps e tokens de classes Tailwind reutilizados nos formulários
│       └── ui.tsx                  # Primitivas acessíveis: TextField, TextAreaField, OptionGroup, ToggleRow, ItemToolbar, AddButton
├── data/
│   ├── initialResume.ts            # Estado inicial padrão (currículo de exemplo e configurações default de tema)
│   └── sectionTitles.ts            # Dicionário PT/EN de títulos padrão, ordem default das seções e helper getSectionTitle
├── hooks/
│   └── useHistory.ts               # Hook genérico de undo/redo com janela de agrupamento (700 ms) e atalhos Ctrl+Z / Ctrl+Y
├── types/
│   └── resume.ts                   # Contratos TypeScript do domínio (ResumeData, PersonalInfo, ThemeSettings e unions)
└── utils/
    └── resume.ts                   # Normalização/migração de dados, sanitização de URLs e Hex, export/import JSON e Canvas de foto
```

---

## 2. Modelo de Dados, Persistência e Validação

### 2.1. Interface principal (`src/types/resume.ts`)

O estado completo do currículo é representado por `ResumeData` (`src/types/resume.ts:102-113`), que agrega conteúdo, idioma, metadados de seções e aparência visual no mesmo objeto:

```ts
// src/types/resume.ts:102-113
export interface ResumeData {
  personalInfo: PersonalInfo
  summary: string
  skillCategories: SkillCategory[]
  experiences: ExperienceItem[]
  education: EducationItem[]
  customSections: CustomSectionItem[]
  language: ResumeLanguage
  sections: Record<SectionKey, SectionSettings>
  sectionOrder: OrderableSectionKey[]
  theme: ThemeSettings
}
```

Pontos relevantes da modelagem:
- **Identificadores estáveis em listas:** `SkillCategory`, `BulletItem`, `ExperienceItem`, `EducationItem` e `CustomSectionItem` possuem `id: string` gerado via `crypto.randomUUID()` com fallback criptográfico em `crypto.getRandomValues` (`src/utils/resume.ts:27-33`).
- **Foto embutida no estado:** `PersonalInfo.photo` (`src/types/resume.ts:14`) armazena um Data URL `image/jpeg` (recortado em quadrado central de até `480×480px` com qualidade `0.88` em `processPhotoFile`, `src/utils/resume.ts:289-336`), permitindo que o backup `.json` e o `localStorage` sejam autocontidos.
- **Ordem e visibilidade desacopladas do conteúdo:** `sections` controla título customizado e flag `hidden` das 4 seções fixas (`summary`, `skills`, `experience`, `education`), enquanto `sectionOrder` define a sequência das 5 seções de conteúdo (`SectionKey | 'custom'`).

### 2.2. Persistência no `localStorage` (`src/App.tsx`)

- **Leitura inicial:** ocorre no *lazy initializer* de `useHistory` (`src/App.tsx:22-33`) lendo a chave `cv_builder_user_data_v2` e passando o resultado por `normalizeResume(...)`. Em caso de JSON corrompido ou retorno `null`, faz fallback para `initialResume`.
- **Gravação com debounce e flush:** alterações disparam um `setTimeout` de `250ms` (`src/App.tsx:96-111`) para evitar serializar strings Base64 a cada tecla, acompanhado de um listener `pagehide` (`src/App.tsx:113-126`) que garante gravação imediata ao fechar ou recarregar a aba. Falhas de cota (`QuotaExceededError`) ativam `storageWarning` e exibem um `<output>` de alerta (`src/App.tsx:167-175`).
- **Preferência de UI separada:** o tema escuro da interface é salvo à parte em `cv_builder_ui_theme` (`src/App.tsx:12, 84-91` e `index.html:8-14`), não poluindo o JSON do currículo.

### 2.3. Exportação e Importação em JSON

- **Exportação (`src/utils/resume.ts:242-257`):** `exportResumeJson` serializa `ResumeData` com indentação de 2 espaços em um `Blob` (`application/json;charset=utf-8`), gera URL temporária via `URL.createObjectURL`, dispara download com nome sanitizado (`curriculo_<nome>.json`) e revoga o Object URL imediatamente.
- **Importação por arquivo (`src/utils/resume.ts:260-281`):** `readResumeJsonFile` lê o arquivo via `FileReader.readAsText(..., 'UTF-8')`, faz `JSON.parse` e valida/normaliza com `normalizeResume`, sendo compartilhada entre `Navbar.tsx:64-75` e `JsonTab.tsx:69-82`.
- **Edição/colagem direta (`src/components/editor/JsonTab.tsx:40-54`):** permite editar ou colar JSON bruto em uma `<textarea>` e aplicar ao estado global via `normalizeResume(JSON.parse(text))`, integrando a operação à pilha de `undo/redo`.

### 2.4. Há validação ou versionamento do schema?

- **Validação: Sim, manual e defensiva (sem biblioteca declarativa como Zod/Valibot).**
  `normalizeResume` (`src/utils/resume.ts:196-239`) exige que a raiz e `personalInfo` sejam objetos planos (`!Array.isArray`), coage strings/booleanos com `asString`/`asBoolean`, valida todos os 13 enums de `ThemeSettings` via `asEnum` (`src/utils/resume.ts:147-173`), normaliza cores `#rgb`/`#rrggbb` em `normalizeHexColor` (`src/utils/resume.ts:59-69`), descarta fotos que não comecem com `data:image/` (`src/utils/resume.ts:130`), e reconstrói `sectionOrder` sem duplicatas ou chaves faltantes (`src/utils/resume.ts:175-190`).
  - *Limitação da validação atual:* `normalizeResume` é **permissiva/silenciosa** — se o usuário colar no `JsonTab` um campo com typo (ex.: `"layoutTemplate": "clasic"`), nenhum aviso é emitido; o valor é silenciosamente substituído pelo default (`"classic"`).
- **Versionamento do schema: Parcial / implícito.**
  - No `localStorage`, há versionamento na chave (`cv_builder_user_data_v2`, `src/App.tsx:11`), mas sem rotina de migração automática a partir de uma eventual `v1`.
  - No payload JSON exportado **não existe campo `schemaVersion`**. A compatibilidade retroativa é feita por *duck typing* em `normalizeBullets` (`src/utils/resume.ts:85-90`), que aceita tanto o formato legado `string[]` quanto o formato atual `{ id, text }[]`.

---

## 3. Exportação de PDF e CSS de Impressão

A geração do PDF não usa bibliotecas client-side de rasterização (`html2canvas`/`jsPDF`), mas sim o motor vetorial nativo do navegador acionado em `Navbar.tsx:53-58` (`setTimeout(() => window.print(), 50)`), o que mantém texto selecionável, links clicáveis e compatibilidade com sistemas ATS.

### 3.1. Configuração de `@page` e supressão de cabeçalhos/rodapés do navegador

Em `src/index.css:98-102` e `147-160`, a margem de `@page` é zerada e transferida para o `padding` da folha `.resume-paper` com `box-decoration-break: clone`:

```css
/* src/index.css:98-102 */
@media print {
  @page {
    size: A4 portrait;
    margin: 0;
  }
```

```css
/* src/index.css:147-160 */
  .resume-paper,
  #resume-to-print {
    width: 100% !important;
    max-width: 100% !important;
    min-height: auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 12mm 15mm !important;
    -webkit-box-decoration-break: clone !important;
    box-decoration-break: clone !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    background: #ffffff !important;
  }
```

- **Por que funciona:** `@page { margin: 0 }` elimina a área onde Chrome/Edge imprimem data, título e URL do site por padrão, enquanto `padding: 12mm 15mm` iguala a área útil impressa (`180mm × 273mm`) à exibida no preview (`src/index.css:71-78`). `box-decoration-break: clone` repete o `padding` superior e inferior nos fragmentos caso o currículo ocupe 2+ páginas.
- **Limpeza de wrappers e zoom:** `src/index.css:119-144` oculta `.no-print` e reseta `height: auto !important; transform: none !important; overflow: visible !important` nos containers `.app-shell` até `.a4-preview-container > div > div`, anulando o `transform: scale(...)` do auto-fit usado no modo Lado a Lado (`src/App.tsx:178-209`).

### 3.2. Cores de fundo e transparências

- **Forçar impressão de backgrounds:** `src/index.css:114-115` aplica `-webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;` em `html, body, #root`, preservando fundos pastel do template `banner` (`src/components/ResumePreview.tsx:1029-1033`), badges de seção (`src/components/ResumePreview.tsx:230-239`) e chips de tags (`src/components/ResumePreview.tsx:522-527`).
- **Cálculo de alfa:** as cores translúcidas concatenam sufixos hexadecimais de 2 dígitos (`12`, `15`, `25`, `30`, `35`, `40`) sobre `theme.primaryColor`, que é previamente sanitizado para `#rrggbb` por `normalizeHexColor` (`src/components/ResumePreview.tsx:30-33`).

### 3.3. Fontes tipográficas

- As 5 famílias (`Inter`, `Roboto`, `Outfit`, `Merriweather`, `JetBrains Mono`) são carregadas via Google Fonts em `index.html:15-17` e aplicadas com classes arbitrárias Tailwind em `src/components/ResumePreview.tsx:125-131`:
  ```ts
  // src/components/ResumePreview.tsx:125-131
  const fontStyle = {
    sans: 'font-["Inter",sans-serif]',
    roboto: 'font-["Roboto",sans-serif]',
    outfit: 'font-["Outfit",sans-serif]',
    serif: 'font-["Merriweather",serif]',
    mono: 'font-["JetBrains_Mono",monospace]',
  }[theme.fontFamily || "sans"];
  ```
- *Ponto de atenção:* no `index.html:17`, `Merriweather` só importa os pesos `400`, `700` e `300 italic`, enquanto títulos usam `font-extrabold` (`800`) ou `font-black` (`900`) (`ResumePreview.tsx:766, 1266`), fazendo o navegador sintetizar ou cair para `700`. Além disso, se `window.print()` for acionado antes do carregamento da fonte remota (ou offline), o PDF cai silenciosamente para a fonte de fallback do sistema.

### 3.4. Quebras de página (reais e simuladas)

- **No PDF impresso (`src/index.css:162-174`):**
  - `.section-title` usa `break-after: avoid; page-break-after: avoid;` para evitar títulos órfãos no fim da folha.
  - `.page-break-avoid` (`break-inside: avoid`) protege itens individuais de experiência (`ResumePreview.tsx:916`), formação (`ResumePreview.tsx:625, 659, 695`), resumo, habilidades e seções extras, enquanto a `<section>` de experiência em si **não** usa `page-break-avoid` para permitir que a lista de cargos flua entre as páginas 1 e 2 sem deixar grandes blocos em branco.
- **Simulação visual no preview (`src/components/ResumePreview.tsx:38-86`):**
  - Um `ResizeObserver` calcula `a4HeightPx = el.clientWidth * (297 / 210)` e `pages = Math.max(1, Math.ceil((el.scrollHeight - 4) / a4HeightPx))`, desenhando faixas tracejadas `.no-print` posicionadas em `top: pageIndex * pageMetrics.pageHeightPx` e disparando o alerta `<output>` em `src/App.tsx:178-190`.

---

## 4. Acessibilidade (a11y) e UX do Editor

- **Associação de labels e grupos semânticos:**
  - `TextField`, `TextAreaField` e `ToggleRow` (`src/components/editor/ui.tsx:126-188, 257-282`) geram IDs únicos com `useId()` e vinculam `<label htmlFor={id}>` ao respectivo `<input>`/`<textarea>` (mesmo quando `hideLabel` aplica `sr-only`).
  - Seletores de escolha única usam `OptionGroup` com `<fieldset>`, `<legend>` e `aria-pressed={selected}` nos botões (`src/components/editor/ui.tsx:191-254`).
  - As 9 seções do editor são `<fieldset>`s reais com `<legend className="sr-only">` e botão cabeçalho com `aria-expanded` + `aria-controls` (`src/components/ResumeEditor.tsx:197-226`).
  - Mensagens dinâmicas usam `role="alert"` para erros (`PhotoUpload.tsx:130`, `JsonTab.tsx:146`) e `<output>` para status não intrusivos (`App.tsx:168, 179`, `JsonTab.tsx:153`).
- **Teclado e atalhos:**
  - `useUndoRedoShortcuts` (`src/hooks/useHistory.ts:81-108`) suporta `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` e `Ctrl/Cmd+Y`, respeitando `data-native-undo="true"` na `<textarea>` de JSON (`src/components/editor/JsonTab.tsx:164`) para não sequestrar o undo nativo do texto em edição.
  - **Lacuna de teclado em inputs comuns:** nos demais `<input>` e `<textarea>` do formulário, `Ctrl+Z` é interceptado pelo `useUndoRedoShortcuts` global (`e.preventDefault()`). Funciona bem porque cada alteração já está em `useHistory`, mas impede o comportamento nativo do cursor (o cursor pula para o fim do valor restaurado pelo React).
- **Foco e feedback:**
  - Todos os campos possuem `focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500` (`src/components/editor/shared.ts:9-10`).
  - **Lacunas de gestão de foco:**
    1. Os botões da `Navbar`, do cabeçalho dos `<fieldset>`s em `ResumeEditor.tsx` e das setas `↑`/`↓` não declaram estilo explícito de `focus-visible:ring-2`, dependendo do outline padrão do navegador.
    2. Ao clicar em **"Adicionar Marcador"** (`ExperienceTab.tsx:111-121`), **"Adicionar Categoria"** (`SkillsTab.tsx:15-16`) ou **"Adicionar Cargo"** (`ExperienceTab.tsx:20-30`), o foco não é movido automaticamente para o novo campo criado.
    3. Quando um item ou seção é movido com `↑` até o índice `0` (ou `↓` até o último índice), o botão clicado recebe `disabled` (`ResumeEditor.tsx:231`, `ui.tsx:60`, `ExperienceTab.tsx:147`), fazendo o navegador **perder o foco** para `document.body` e interrompendo a navegação contínua por teclado.
    4. `Navbar.tsx:73, 79-85` ainda usa `alert()` e `window.confirm()` bloqueantes para erro de importação JSON e confirmação de reset.
- **Reordenação de bullets, itens e seções:**
  - Feita por botões `↑` e `↓` (`moveItem` em `src/utils/resume.ts:36-43`) tanto para seções (`ResumeEditor.tsx:228-254`, `SectionsTab.tsx:128-145`), quanto para categorias/cargos/formação/extras (`ItemToolbar`, `ui.tsx:55-109`) e bullets individuais (`ExperienceTab.tsx:144-162`). É acessível para leitores de tela (`aria-label` contextual como `"Mover marcador 2 para cima"`), embora não ofereça *drag-and-drop* nem atalho `Alt+↑/↓` dentro do textarea do bullet.

---

## 5. Qualidade de Código, Tipagem e Verificação (`lint` / `tsc`)

### 5.1. Tamanho dos módulos e responsabilidades

Os 21 arquivos em `src/` somam **4.641 linhas**. O editor está bem particionado (módulos entre 65 e 283 linhas), mas a visualização concentra quase um terço do projeto em um único componente:

| Arquivo | Linhas | Observação |
| --- | ---: | --- |
| `src/components/ResumePreview.tsx` | **1.308** | Monolítico: medição A4, contatos, skills, formação, cabeçalhos e 6 templates no mesmo componente |
| `src/utils/resume.ts` | 337 | Coeso, mas mistura normalização de schema, I/O de arquivo JSON e processamento Canvas de imagem |
| `src/components/editor/ui.tsx` | 283 | Primitivas reutilizáveis de formulário (bem dimensionado) |
| `src/components/ResumeEditor.tsx` | 280 | Orquestrador dos 9 `<fieldset>`s |
| `src/components/editor/ThemeTab.tsx` | 252 | Controles visuais do tema |
| `src/components/Navbar.tsx` | 245 | Barra de ações superior |

### 5.2. Duplicação residual

1. **Renderização de contatos (`ResumePreview.tsx:314-563`):** `renderContacts` tem ~250 linhas porque repete os mesmos 6 campos (`location`, `phone`, `email`, `linkedin`, `github`, `portfolio`), ícones e âncoras duas vezes — uma para `orientation === "stacked"` (`324-419`) e outra para `inlineItems` (`422-562`). Uma única lista de descritores `{ key, icon, label, href }` eliminaria metade desse bloco.
2. **Fallback de `sectionOrder` repetido em 3 componentes:** a expressão `data.sectionOrder?.length === DEFAULT_SECTION_ORDER.length ? data.sectionOrder : DEFAULT_SECTION_ORDER` aparece repetida em `ResumeEditor.tsx:154-156`, `SectionsTab.tsx:37-39` e `ResumePreview.tsx:824-827`, mesmo `normalizeResume` já garantindo o tamanho do array.
3. **Estilos de cabeçalho dos templates:** os blocos de `<h1>` (`fullName`) + `<p>` (`roleTitle`) repetem a mesma estrutura condicional em `renderClassicHeader` (3 vezes: `split`, `left`, `center` em `ResumePreview.tsx:737-821`), `renderSidebarTemplate`, `renderBannerTemplate`, `renderEditorialTemplate` e `renderMinimalTemplate`.

### 5.3. Organização de estado e memória

- **Duplo `ResizeObserver` na folha A4:** `ResumePreview.tsx:38-60` observa `paperRef` para calcular `pages` e `pageHeightPx`, enquanto `App.tsx:56-74` cria **outro** `ResizeObserver` observando `previewHostRef` e `paperBoxRef` para calcular `fitScale` e altura escalada. Além disso, o `useEffect` de `ResumePreview.tsx:60` tem `[onPagesChange, data]` como dependências, recriando e desconectando o `ResizeObserver` a **cada caractere digitado** no currículo.
- **Retenção de fotos em `useHistory`:** `useHistory` (`src/hooks/useHistory.ts:23`) mantém até `limit = 100` snapshots completos de `ResumeData`. Como `personalInfo.photo` guarda ~40–80 KB em Base64, referências idênticas de string são compartilhadas em memória pelo JS engine enquanto a foto não muda, mas múltiplas trocas de foto acumulam buffers antigos na pilha `past`.

### 5.4. Uso de `any`

- **Zero ocorrências** do tipo `any` em todo o diretório `src/` (dados externos entram como `unknown` em `normalizeResume`, `src/utils/resume.ts:196`, e são estreitados com *type guards* `isObject`, `asString`, `asBoolean` e `asEnum`).

### 5.5. Saída do Linter (`npm run lint`) e TypeScript (`npx tsc -b`)

**`npm run lint` (`oxlint` v1.81.0):**
```text
> curriculum@0.0.0 lint
> oxlint

Found 0 warnings and 0 errors.
Finished in 26ms on 21 files with 116 rules using 16 threads.
```

**`npx tsc -b` (TypeScript ~6.0.2 com `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`):**
```text
(sem saída — código de saída 0, zero erros de compilação)
```

---

## 6. Build e Deploy

### 6.1. `vite.config.ts`

```ts
// vite.config.ts:6-9
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
```

- O uso de `base: './'` gera caminhos relativos (`./assets/...`) no `dist/index.html`, permitindo publicar o bundle tanto em subdiretório do GitHub Pages (`https://<usuario>.github.io/Curriculum/`) quanto em domínio raiz ou abertura local sem precisar acoplar o nome do repositório na configuração. Como a aplicação é uma SPA sem roteamento por URL (`react-router`), caminhos relativos funcionam sem quebrar sub-rotas.
- *Detalhe menor no `index.html`:* `index.html:5` define um favicon inline `data:image/svg+xml,...`, deixando o arquivo `public/favicon.svg` (9,5 KB) sem uso.

### 6.2. GitHub Actions (`.github/workflows/deploy.yml`)

- **Gatilhos e segurança:** dispara em `push` na branch `main` e `workflow_dispatch` (`deploy.yml:3-7`), com permissões mínimas OIDC (`contents: read`, `pages: write`, `id-token: write` em `deploy.yml:10-13`) e controle de concorrência `cancel-in-progress: true` (`deploy.yml:16-18`).
- **Pipeline (`deploy.yml:27-52`):** `checkout@v4` → `setup-node@v4` (Node 20 + cache `npm`) → `npm ci` → `npm run build` (que roda `tsc -b && vite build`) → `configure-pages@v5` → `upload-pages-artifact@v3` (`./dist`) → `deploy-pages@v4`.
- **Pontos de atenção no CI:**
  1. **Versão do Node.js:** o workflow fixa `node-version: 20` (`deploy.yml:33`), enquanto o projeto usa `vite: ^8.3.0` e `@types/node: ^24.13.3` (`package.json:17, 25`). O Vite 8 requer Node `>= 20.19.0 || >= 22.12.0` (Node 22 LTS é mais seguro contra futuras quebras de engine).
  2. **Linter fora do CI:** o job executa `npm run build`, mas **não executa `npm run lint`** (`oxlint` leva ~26 ms e deveria rodar antes do build).

---

## 7. Lista Priorizada de Melhorias

### 🔴 Alto Impacto

1. **Quebrar `ResumePreview.tsx` (1.308 linhas) em subcomponentes por domínio e template**
   - **Arquivo afetado:** `src/components/ResumePreview.tsx` (e nova pasta `src/components/preview/`).
   - **Sugestão concreta:** extrair `PreviewContacts.tsx` (unificando `stacked` e `inline` a partir de um único array de itens de contato), `PreviewSkills.tsx`, `PreviewEducation.tsx`, `PreviewHeader.tsx` e 1 arquivo por template (ou um componente parametrizado para os layouts de 1 coluna `classic`/`banner`/`minimal`/`timeline`), reduzindo `ResumePreview.tsx` para ~120 linhas focadas no container A4 e medição de páginas.

2. **Não recriar o `ResizeObserver` da folha A4 a cada tecla digitada + aguardar fontes**
   - **Arquivo afetado:** `src/components/ResumePreview.tsx:38-60` e `src/components/Navbar.tsx:53-58`.
   - **Sugestão concreta:**
     - Remover `data` do array de dependências do `useEffect` que instancia o `ResizeObserver` (`ResumePreview.tsx:60`) — o `ResizeObserver` já dispara automaticamente quando o DOM interno muda de altura; caso estilos sem mudança de `border-box` alterem `scrollHeight`, chamar `measure()` em um `useLayoutEffect` leve separado sem desconectar o observer, e recalcular após `document.fonts?.ready`.
     - Em `Navbar.tsx:53-58`, aguardar `await document.fonts?.ready` antes de `window.print()` para garantir que fontes do Google Fonts nunca saiam com fallback no PDF.

3. **Avisar campos inválidos/desconhecidos ao aplicar JSON manualmente e adicionar `schemaVersion`**
   - **Arquivos afetados:** `src/types/resume.ts`, `src/utils/resume.ts:196-239` e `src/components/editor/JsonTab.tsx:40-54`.
   - **Sugestão concreta:** incluir `schemaVersion: 1` em `ResumeData` e criar uma variante `parseResumeWithWarnings(raw): { data: ResumeData | null; warnings: string[] }` para uso no `JsonTab`, informando ao usuário quando um enum inválido (ex.: `"layoutTemplate": "clasic"`) foi revertido para o valor padrão em vez de sobrescrever silenciosamente.

### 🟡 Médio Impacto

4. **Preservar foco ao mover itens/seções até os extremos da lista e focar novos campos criados**
   - **Arquivos afetados:** `src/components/ResumeEditor.tsx:228-254`, `src/components/editor/ui.tsx:55-82` e `src/components/editor/ExperienceTab.tsx:111-162`.
   - **Sugestão concreta:** ao mover um item com `↑`/`↓`, manter o foco no par de botões (ou usar `aria-disabled="true"` em vez de `disabled` nativo para não expulsar o foco para `<body>`), e usar um `ref` para focar automaticamente o `<textarea>` recém-criado ao clicar em **"+ Adicionar Marcador"**.

5. **Substituir `alert()` e `window.confirm()` bloqueantes na `Navbar`**
   - **Arquivo afetado:** `src/components/Navbar.tsx:74, 79-85`.
   - **Sugestão concreta:** trocar o `window.confirm` do botão **Restaurar Modelo Padrão** por um `<dialog>` nativo de confirmação (ou aplicar direto via `onDataChange(initialResume)` exibindo um toast *"Modelo restaurado — clique em Desfazer (Ctrl+Z) para reverter"*, já que `useHistory` permite desfazer o reset com 1 clique).

6. **Adicionar `npm run lint` e atualizar Node para 22 LTS no GitHub Actions**
   - **Arquivo afetado:** `.github/workflows/deploy.yml:30-41`.
   - **Sugestão concreta:** atualizar `node-version: 22` e inserir o passo `- name: Lint` com `run: npm run lint` imediatamente antes de `npm run build`.

7. **Completar pesos da fonte `Merriweather` para evitar falso negrito no PDF**
   - **Arquivo afetado:** `index.html:17`.
   - **Sugestão concreta:** incluir o peso `900` (`Merriweather:ital,wght@0,400;0,700;0,900;1,300`) ou limitar o peso do `<h1>` quando `theme.fontFamily === 'serif'` para `font-bold` (`700`), evitando síntese artificial de negrito na exportação em PDF.

### 🟢 Baixo Impacto

8. **Padronizar estilos `focus-visible` nos botões de comando e acordeões**
   - **Arquivos afetados:** `src/index.css:19-31`, `src/components/Navbar.tsx` e `src/components/ResumeEditor.tsx:205`.
   - **Sugestão concreta:** adicionar em `@layer base` no `src/index.css` uma regra global `button:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 2px; }` para navegação por `Tab` consistente nos temas claro e escuro.

9. **Unificar ou remover `public/favicon.svg` duplicado**
   - **Arquivos afetados:** `index.html:5` e `public/favicon.svg`.
   - **Sugestão concreta:** apontar `<link rel="icon" type="image/svg+xml" href="./favicon.svg" />` no `index.html` (aproveitando `base: './'`) ou remover `public/favicon.svg` se a preferência for manter o SVG inline.

10. **Permitir recorte/enquadramento manual opcional no upload de foto**
    - **Arquivos afetados:** `src/utils/resume.ts:289-336` e `src/components/editor/PhotoUpload.tsx`.
    - **Sugestão concreta:** adicionar controles simples de *offset* vertical/zoom (`offsetY` de `-1` a `1`) antes de desenhar no Canvas, evitando cortar o topo da cabeça em fotos retrato verticais onde o rosto não está exatamente no centro geométrico.
