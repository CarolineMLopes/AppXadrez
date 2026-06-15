# Xadrez Pro — Instruções de Instalação e Execução

## Pré-requisitos

- Node.js >= 18
- npm >= 9
- Ionic CLI: `npm install -g @ionic/cli`
- Angular CLI: `npm install -g @angular/cli`

## Instalação

```bash
# 1. Entrar na pasta do projeto
cd AppXadrez

# 2. Instalar dependências
npm install
```

## Execução no Browser (desenvolvimento)

```bash
ionic serve
# ou
npx ng serve --port 8100
```

Acesse: http://localhost:8100

## Execução no Dispositivo Android

```bash
# Adicionar plataforma Android
ionic cap add android

# Build do projeto
ionic build

# Sincronizar com Capacitor
npx cap sync android

# Abrir no Android Studio
npx cap open android
```

## Execução no Dispositivo iOS

```bash
ionic cap add ios
ionic build
npx cap sync ios
npx cap open ios
```

## Testes

```bash
# Testes unitários
ng test

# Lint
ng lint
```

## Estrutura do Projeto

```
src/
├── app/
│   ├── guards/          # Guardas de autenticação
│   ├── models/          # Interfaces TypeScript
│   ├── pages/
│   │   ├── splash/      # Tela 1 — Splash
│   │   ├── login/       # Tela 2 — Login
│   │   ├── cadastro/    # Tela 3 — Cadastro
│   │   ├── recuperar-senha/ # Tela — Esqueci Senha
│   │   ├── home/        # Tela 4 — Dashboard
│   │   ├── treinos/     # Tela 5 — Treinos
│   │   ├── partidas/    # Tela 6 — Partidas
│   │   └── perfil/      # Tela 7 — Perfil + Usuários
│   ├── services/
│   │   ├── auth.service.ts      # Autenticação
│   │   └── database.service.ts  # CRUD SQLite/localStorage
│   ├── app-routing.module.ts
│   ├── app.component.ts
│   └── app.module.ts
└── global.scss
```

## Banco de Dados

O app usa `localStorage` para persistência no browser (simulando SQLite).
Em dispositivo nativo com Capacitor, substitua o `DatabaseService` por
`@capacitor-community/sqlite` (já instalado no projeto).

### Tabelas implementadas

- **usuarios** — id, nome, email, senha, nivel, data_cadastro
- **partidas** — id, usuario_id, adversario, resultado, abertura, observacoes, data, duracao
- **treinos** — id, titulo, descricao, categoria, dificuldade, conteudo, concluido

### Operações CRUD disponíveis

Todas as tabelas possuem: Criar, Listar, Buscar, Atualizar, Remover.

## Conta de Teste

Crie uma conta pela tela de Cadastro. O app começa com 8 treinos
pré-carregados (Aberturas, Táticas, Finais, Estratégia).

## Acessibilidade implementada

- `aria-label` em todos os elementos interativos
- `role` semântico nas regiões (main, navigation, list, etc.)
- `aria-live` para mensagens de erro dinâmicas
- Foco visível (outline dourado)
- Contraste mínimo 4.5:1 (fundo escuro + texto claro)
- Tamanho mínimo de toque: 44px
- Labels em todos os campos de formulário
- Compatível com leitor de tela (VoiceOver / TalkBack)
