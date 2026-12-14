# HSS Tecnologia Integrada — Site institucional

Site da **HSS Tecnologia Integrada**, empresa de Santos/SP especializada em automação residencial e empresarial, Wi-Fi de alta performance, cabeamento estruturado, painéis de LED e suporte de TI.

**🔗 Site no ar:** [hss-projeto.vercel.app](https://hss-projeto.vercel.app)

![Página de Automação Inteligente](docs/preview-automacao.jpg)

<p align="center">
  <img src="docs/preview-ti.jpg" alt="Página de TI Corporativo" width="68%">
  &nbsp;
  <img src="docs/preview-celular.jpg" alt="Versão para celular" width="24%">
</p>

---

## Sobre o projeto

Um site de página única com **dois públicos**: quem quer automatizar a casa e empresas que precisam de TI. Os botões **Automação inteligente** e **TI Corporativo** trocam todo o conteúdo, com menu, seções e contato próprios, sem recarregar a página.

Foi feito em **HTML, CSS e JavaScript puros**, sem frameworks, sem etapa de build e sem dependências. Basta abrir o `index.html`.

### Destaques

- **Duas páginas em um só HTML.** A troca entre Automação e TI tem uma transição animada (um painel com grade e um feixe cobre varre a tela). Links diretos como `/#corporativo` ou `/#corp-contato` já abrem na página certa.
- **Cabeçalho inteligente.** Menu em cápsula de vidro com um indicador que desliza até o item ativo. Ele vira painel de tela cheia no celular, e o botão de troca de página só aparece depois que os botões do topo saem da tela.
- **Quem Somos animado.** O título se "decodifica" letra a letra, como num terminal. Os números são contados quando aparecem na tela, sobre uma imagem de fundo com zoom lento.
- **Agaessi, o assistente virtual.** Um chat próprio que responde por palavras-chave sobre os serviços e leva o visitante ao WhatsApp com a mensagem já escrita. Ele sabe o horário de atendimento.
- **Formulários sem servidor.** Os campos são validados no navegador, e o envio abre o WhatsApp da empresa com nome, telefone e serviço já preenchidos.
- **Responsivo**, com testes de 360px (celular) a telas grandes.
- **Acessível:** HTML semântico, `aria-label` e `aria-current` no menu, navegação por teclado (ESC fecha menus), foco visível e respeito a `prefers-reduced-motion`.
- **Leve:** imagens otimizadas e carregadas sob demanda (`loading="lazy"`), e o fundo do Quem Somos só é baixado quando a seção se aproxima.

## Tecnologias

| | |
|---|---|
| **Estrutura** | HTML5 semântico |
| **Estilo** | CSS3: variáveis, Flexbox, Grid, `clamp()`, `:has()`, `backdrop-filter`, animações |
| **Interação** | JavaScript puro (ES5+): `IntersectionObserver`, `matchMedia`, `history.replaceState` |
| **Fontes** | Sora, Inter e JetBrains Mono (Google Fonts) |
| **Hospedagem** | Vercel (deploy automático a cada push na `main`) |

## Estrutura

```
├── index.html           # As duas páginas (Automação e TI) e os scripts do site
├── styles.css           # Todos os estilos, em seções numeradas
├── agaessi.js           # Assistente virtual (chat)
├── agaessi.css          # Estilos do assistente
├── favicon.ico          # Ícone da aba (logo HSS)
├── img/                 # Fotos e logo, otimizadas para a web
├── quem-somos/          # Redireciona o endereço antigo /quem-somos para a seção
└── docs/                # Imagens deste README
```

## Como rodar localmente

Não precisa instalar nada: abra o `index.html` no navegador.

Para testar como no servidor, com os links `#` e o redirecionamento de `/quem-somos`, use qualquer servidor estático:

```bash
npx serve .
# ou
python -m http.server 8000
```

## Deploy

O repositório é publicado pela **Vercel** sem nenhuma configuração extra: ela serve os arquivos da raiz como site estático. Cada push na branch `main` gera um novo deploy em cerca de 1 a 2 minutos.

---

© HSS Tecnologia Integrada. Textos, fotos e marca pertencem à HSS Tecnologia Integrada.
