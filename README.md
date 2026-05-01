# Cost of Living Dashboard — React Web

Frontend web do desafio técnico Tact/BCB Consultoria.  
Construído com **React + Vite + Recharts**, consome o backend Django REST API.

---

## Pré-requisitos

- Node.js 18+
- Backend Django rodando em `localhost:8000`

---

## Instalação e execução

```bash
# 1. Instale as dependências
npm install

# 2. Suba o dev server
npm run dev

# 3. Acesse em http://localhost:5173
```

> ⚠️ O backend Django precisa estar rodando em `localhost:8000`.  
> Se for outro host/porta, edite `src/services/api.js` → `BASE_URL`.

---

## Build para produção

```bash
npm run build
npm run preview   # testar o build
```

---

## Páginas

| Rota | Tela |
|------|------|
| `/` | **Dashboard** — KPIs globais, charts de países/cidades, meals mais baratos |
| `/cities` | **Cities** — grid paginado com busca e ordenação |
| `/cities/:id` | **City Detail** — breakdown completo por categoria com accordion |
| `/rankings` | **Rankings** — top 20 por qualquer métrica, com gráfico de barras |
| `/compare` | **Compare** — radar chart + tabela comparativa de até 5 cidades |
| `/affordability` | **Affordability** — índice salário/aluguel com scatter plot |

---

## Estrutura

```
src/
├── App.jsx / App.css           # Shell + roteamento
├── index.css                   # Design tokens (CSS vars) + resets globais
├── main.jsx                    # Entry point
├── services/
│   └── api.js                  # Axios — todos os endpoints
├── components/
│   ├── Sidebar.jsx/css         # Navegação lateral
│   ├── Card.jsx/css            # Container base
│   ├── SectionHeader.jsx/css   # Cabeçalho de seção
│   ├── Spinner.jsx/css         # Loading state
│   └── ErrorBox.jsx/css        # Error state com retry
└── pages/
    ├── Dashboard.jsx/css
    ├── Cities.jsx/css
    ├── CityDetail.jsx/css
    ├── Rankings.jsx/css
    ├── Compare.jsx/css
    └── Affordability.jsx/css
```

---

## Stack

- **React 18** + **React Router v6**
- **Recharts** — BarChart, AreaChart, RadarChart, ScatterChart
- **Lucide React** — ícones
- **Axios** — HTTP client
- **Vite** — bundler / dev server
- **Google Fonts** — Syne (display) + DM Sans (body) + DM Mono

---

## Design

Tema: *Editorial Data Dashboard* — dark navy (#07101F), accent cyan (#00D4FF), amber (#F5A623), green (#22D3A5).  
Tipografia: Syne (display bold) + DM Mono (números/valores).
"# cost-of-living-react" 
