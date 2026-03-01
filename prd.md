# PRD — HydroBar
**Water Reminder App for macOS**
**Version:** 1.0  
**Stack:** Tauri 2 + React + TypeScript  
**Status:** Draft

---

## 1. Visão Geral

HydroBar é um app minimalista de lembrete de hidratação que vive na menu bar do macOS. O objetivo é ser discreto, rápido de interagir e eficaz em manter o usuário hidratado durante o dia de trabalho, sem atrapalhar o fluxo.

---

## 2. Problema

Pessoas que trabalham no computador por longas horas frequentemente esquecem de beber água. Apps de hidratação existentes são pesados, intrusivos ou exigem muita interação para registrar um simples copo d'água.

---

## 3. Objetivos do Produto

- Registrar ingestão de água com o mínimo de cliques possível
- Enviar lembretes em intervalos configuráveis
- Mostrar progresso diário de forma visual e não-intrusiva
- Persistir dados e configurações entre sessões
- Funcionar de forma passiva em background, abrindo apenas quando necessário

---

## 4. Público-Alvo

Usuário primário: desenvolvedor/profissional que passa o dia no Mac e quer uma ferramenta discreta para cuidar da hidratação.

---

## 5. Funcionalidades

### 5.1 Menu Bar Icon

- Ícone de gota d'água na menu bar do macOS (ícone SVG monocromático, compatível com light/dark mode do sistema)
- O ícone exibe o percentual do progresso diário ao lado ou como badge (ex: `💧 60%`)
- Clique simples abre o Popover
- Clique com botão direito (ou segurar) abre Context Menu com ações rápidas:
  - "Bebi agora" (registra uma porção padrão)
  - "Pausar lembretes" com submenu: 15 min / 30 min / 1h / 2h
  - "Configurações"
  - "Quit HydroBar"

### 5.2 Popover Principal

Abre ancorado ao ícone da menu bar (estilo Fantastical). Dimensões: ~320×480px. Tema dark fixo.

**Seção: Progresso do Dia**
- Barra de progresso circular ou linear com % e quantidade (ex: `1.200ml / 2.000ml`)
- Quantidade restante para a meta (ex: "Faltam 800ml")
- Indicador de status: No prazo / Atrasado / Meta atingida

**Seção: Registrar Ingestão**
- Botões rápidos de porção pré-definida: `150ml` `200ml` `300ml` `500ml`
- Input numérico manual para quantidade customizada (ml ou copos)
- Toggle de unidade: `ml` ↔ `Copos`
- Botão principal: **"Bebi água"** — registra e fecha o popover

**Seção: Próximo Lembrete**
- Contador regressivo até o próximo lembrete (ex: "Próximo lembrete em 18 min")
- Botão para pausar os lembretes com duração selecionável

**Seção: Histórico Rápido**
- Lista dos últimos 5 registros do dia com horário e quantidade
- Link "Ver histórico completo" que abre a tela de histórico

### 5.3 Tela de Histórico

Acessível via popover, abre em janela separada ou expande o popover.

- Abas: **Hoje** / **7 dias** / **30 dias**
- Visualização **Hoje:** timeline dos registros com horário e quantidade
- Visualização **Semanal/Mensal:** gráfico de barras com meta diária como linha de referência
- Total consumido por período
- Dias em que a meta foi atingida (streak)

### 5.4 Sistema de Lembretes

- Intervalo configurável: 15 / 20 / 30 / 45 / 60 / 90 / 120 minutos
- Notificação nativa do macOS via `@tauri-apps/plugin-notification`
- Mensagem da notificação: variável, com frases diferentes para não ser repetitivo (ex: "Hora de se hidratar! 💧", "Beba um copo de água agora ☀️")
- Botão de ação direto na notificação: **"Bebi!"** — registra porção padrão sem abrir o app
- Som ao receber notificação: som padrão do sistema (configurável para ligar/desligar)
- Lembretes pausam automaticamente fora do horário de trabalho configurado (ex: 08h–20h)
- Pausa manual com timer: 15 min / 30 min / 1h / 2h — após o tempo, lembretes retomam automaticamente

### 5.5 Configurações

Acessível via popover ou context menu. Painel dedicado dentro do popover ou janela separada pequena.

| Configuração | Tipo | Padrão |
|---|---|---|
| Meta diária | Input numérico (ml ou copos) | 2.000ml |
| Unidade padrão | Toggle ml / Copos | ml |
| Tamanho do copo | Input numérico (ml) | 250ml |
| Porção padrão (botão rápido) | Select | 200ml |
| Intervalo de lembretes | Select | 30 min |
| Horário ativo (início) | Time picker | 08:00 |
| Horário ativo (fim) | Time picker | 20:00 |
| Som ao notificar | Toggle | Ativado |
| Abrir no login | Toggle | Ativado |
| Resetar dados | Botão destrutivo | — |

### 5.6 Autostart

- Usa `@tauri-apps/plugin-autostart` para iniciar o app quando o Mac for ligado/logado
- Configurável via toggle nas Settings
- App inicia minimizado (apenas menu bar, sem janela)

---

## 6. Design System

### Cores
```
Background principal:   #0f0f0f
Background secundário:  #1a1a1a
Background card:        #222222
Border sutil:           #2a2a2a
Texto primário:         #f5f5f5
Texto secundário:       #888888
Accent (azul água):     #3b82f6
Accent hover:           #2563eb
Sucesso (meta atingida):#22c55e
Alerta (atrasado):      #f59e0b
Erro / Destrutivo:      #ef4444
```

### Tipografia
- Fonte: SF Pro (nativa macOS) via `font-family: -apple-system`
- Tamanho base: 13px (padrão macOS)
- Hierarquia: Regular / Medium / Semibold apenas

### Componentes UI
- Bordas arredondadas: `8px` nos cards, `6px` nos inputs
- Sem sombras excessivas — separação por cor de background
- Transições suaves: `150ms ease` nos interativos
- Tailwind CSS para estilização

### Ícone da Menu Bar
- SVG de gota d'água, traço fino, monocromático
- Adapta automaticamente ao light/dark mode do macOS via `Template Image`
- Tamanho: 18×18px

---

## 7. Arquitetura Técnica

### Stack
- **Tauri 2.x** — shell nativo macOS
- **React 18 + TypeScript** — UI (strict mode, sem `any`)
- **Tailwind CSS** — estilização
- **Zustand** — gerenciamento de estado global
- **Recharts** — gráficos do histórico

### Plugins Tauri
```toml
tauri-plugin-notification = "2"
tauri-plugin-store = "2"
tauri-plugin-autostart = "2"
```

### Persistência
Tudo salvo via `@tauri-apps/plugin-store` em arquivo JSON local:
- `settings.json` — preferências do usuário
- `history.json` — registros de ingestão (estrutura: `{ date, entries: [{ time, amount_ml }] }`)

### Estrutura de Pastas
```
src/
├── components/
│   ├── Popover/
│   │   ├── ProgressSection.tsx
│   │   ├── QuickLogSection.tsx
│   │   ├── NextReminderSection.tsx
│   │   └── RecentLogsSection.tsx
│   ├── History/
│   │   ├── HistoryView.tsx
│   │   ├── DayTimeline.tsx
│   │   └── WeeklyChart.tsx
│   └── Settings/
│       └── SettingsView.tsx
├── store/
│   ├── useHydrationStore.ts
│   └── useSettingsStore.ts
├── hooks/
│   ├── useReminder.ts
│   └── usePersistence.ts
├── utils/
│   ├── hydration.ts
│   └── date.ts
└── App.tsx
```

---

## 8. Fluxos Principais

### Fluxo 1: Registrar água via popover
1. Usuário clica no ícone da menu bar
2. Popover abre com progresso do dia visível
3. Clica em botão rápido (ex: 200ml) ou digita valor customizado
4. Clica em "Bebi água"
5. Progresso atualiza animado, popover fecha

### Fluxo 2: Registrar via context menu
1. Usuário clica com botão direito no ícone
2. Seleciona "Bebi agora"
3. Registra porção padrão configurada
4. Ícone da menu bar atualiza o percentual

### Fluxo 3: Lembrete chega
1. Notificação nativa aparece com som (se ativado)
2. Usuário clica em "Bebi!" direto na notificação
3. Porção padrão é registrada, próximo timer reinicia
4. Ou usuário ignora — timer conta para o próximo intervalo

### Fluxo 4: Pausar lembretes
1. Usuário clica com botão direito no ícone → "Pausar lembretes" → "1 hora"
2. Ícone recebe indicador de pausa (ex: zzz ou cor diferente)
3. Após 1 hora, lembretes retomam automaticamente
4. Usuário pode retomar antes via context menu → "Retomar lembretes"

---

## 9. Casos de Borda

- **Virada de dia:** histórico do dia anterior é fechado à meia-noite, novo dia inicia zerado
- **App fechado/relançado:** horário do próximo lembrete é recalculado a partir do último registro
- **Meta já atingida:** lembretes continuam mas com mensagem diferente ("Meta atingida! Mas continuar hidratando é ótimo 💪")
- **Fora do horário ativo:** lembretes são suprimidos silenciosamente, retomam no horário configurado
- **Porção maior que restante para meta:** registra normalmente, progresso pode passar de 100%

---

## 10. Fora do Escopo (v1.0)

- Sincronização com Apple Health / HealthKit
- Suporte a múltiplos usuários / perfis
- Widget macOS
- Temas customizáveis (apenas dark)
- Integração com calendário para pausar em reuniões automaticamente
- Versão iOS/Android

---

## 11. Critérios de Aceite

- [ ] App inicia somente na menu bar, sem janela visível
- [ ] Popover abre e fecha ao clicar no ícone
- [ ] Progresso persiste após fechar e reabrir o app
- [ ] Notificação dispara no intervalo configurado
- [ ] Botão "Bebi!" na notificação registra sem abrir o app
- [ ] Pausa manual funciona e retoma automaticamente
- [ ] Histórico exibe dados corretos para hoje, 7 dias e 30 dias
- [ ] Autostart funciona após reiniciar o Mac (quando ativado)
- [ ] App não aparece no Dock nem no Alt+Tab
- [ ] Ícone atualiza percentual em tempo real

---

## 12. Prompt para o Claude Code

Cole este prompt para iniciar o desenvolvimento:

```
Build HydroBar — a macOS menu bar water reminder app using Tauri 2 + React 18 + TypeScript.

Follow this PRD exactly. Key requirements:

ARCHITECTURE:
- App lives ONLY in the menu bar (no Dock icon, no CMD+Tab appearance)
- Main UI is a Popover anchored to the menu bar icon (~320x480px)
- State management: Zustand
- Persistence: @tauri-apps/plugin-store (settings.json + history.json)
- Charts: Recharts

TAURI PLUGINS REQUIRED:
- @tauri-apps/plugin-notification (with action button "Bebi!")
- @tauri-apps/plugin-store
- @tauri-apps/plugin-autostart

DESIGN:
- Dark theme only: bg #0f0f0f, card #222222, accent #3b82f6, text #f5f5f5
- Tailwind CSS
- Font: -apple-system (SF Pro)
- No shadows, separation by background color
- Rounded corners: 8px cards, 6px inputs

FEATURES (implement in this order):
1. Menu bar icon with percentage badge (droplet SVG, template image for dark/light mode)
2. Popover with progress section + quick log buttons (150/200/300/500ml) + manual input
3. Unit toggle ml ↔ glasses (1 glass = configurable ml, default 250ml)
4. Reminder system with configurable interval, active hours, and pause functionality
5. Native notification with "Bebi!" action button
6. Settings panel inside popover
7. History view with Today timeline + weekly bar chart
8. Autostart on login

TYPESCRIPT: strict mode, no `any`, clean code, no comments in code (self-documenting names only).

Start with Phase 1: project structure + menu bar setup + popover shell with dark theme.
```
