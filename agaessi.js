/* ==========================================================================
   AGAESSI — ASSISTENTE VIRTUAL DA HARD SYSTEM SANTOS (HSS)

   Como responde (modo atual: SÓ RESPOSTAS AUTOMÁTICAS, sem IA):
     - Mensagens digitadas e botões de atalho usam as palavras-chave e as
       respostas prontas de ASSUNTOS. Não precisa de servidor nem de API.
     - Quando o assunto pede, mostra o botão do WhatsApp com a mensagem já
       preenchida (encaminhamento para a equipe).

   IA desligada: CONFIG.usarIA = false. O código da IA continua no arquivo
   (e em api/ e agaessi-servidor/) só para o caso de ligar no futuro.

   Para incluir numa página:
     no <head>:          <link rel="stylesheet" href="agaessi.css">
     antes do </body>:   <script src="agaessi.js" defer></script>

   O que você costuma editar fica no começo deste arquivo:
     1. CONFIG    — telefone, e-mail, horário, tempos
     2. ATALHOS   — botões de atalho
     3. ASSUNTOS  — palavras-chave e respostas prontas
   ========================================================================== */

(function () {
  'use strict';

  /* ========================================================================
     1. CONFIGURAÇÕES GERAIS
     ======================================================================== */
  var CONFIG = {
    nome: 'Agaessi',
    subtitulo: 'Assistente virtual HSS',

    whatsappNumero: '551333947707',              // só números: 55 + DDD + telefone
    telefoneExibido: '(13) 3394-7707',
    telefoneLink: '+551333947707',               // usado no link tel:
    email: 'contato@hsstecnologia.com.br',

    // Horário de atendimento (horário de Brasília)
    // Dias: 0 = domingo, 1 = segunda ... 6 = sábado
    diasDeAtendimento: [1, 2, 3, 4, 5],
    abre: '08:00',
    fecha: '18:00',
    fusoHorario: 'America/Sao_Paulo',

    // Mensagem padrão do WhatsApp (quando o assunto não tem uma própria)
    whatsappPadrao: 'Olá! Vim pelo site e gostaria de falar com a equipe da HSS.',

    boasVindas: 'Olá! Eu sou o Agaessi, assistente virtual da Hard System Santos 🤖\n\n' +
                'Escolha um assunto abaixo ou digite a sua dúvida sobre automação e TI:',

    textoBalao: 'Precisa de ajuda? Fale com o Agaessi!',
    segundosAteBalao: 5,                         // tempo até o balãozinho aparecer

    tempoDigitando: 1000,                        // "digitando..." das respostas prontas (1000 = 1 s)
    limiteCaracteres: 300,                       // tamanho máximo da mensagem do cliente

    // Inteligência artificial (Claude): DESLIGADA no momento.
    // Para ligar no futuro: true + configurar agaessi-servidor (ver INSTALAR.md)
    usarIA: false,                               // false = só respostas automáticas
    apiUrl: 'api/agaessi.php',                   // endereço do backend no servidor do site
    tempoLimiteIA: 60000,                        // espera máxima pela IA (60000 = 60 s)
    mensagensDeContexto: 12                      // quantas mensagens anteriores a IA recebe
  };


  /* ========================================================================
     2. BOTÕES DE ATALHO
     rotulo:  texto do botão
     assunto: "id" do assunto (lista abaixo) que o botão responde.
              Pode ser uma lista para responder mais de um assunto seguido.
     ======================================================================== */
  var ATALHOS = [
    { rotulo: 'Automação residencial',  assunto: 'residencial' },
    { rotulo: 'Automação empresarial',  assunto: 'empresarial' },
    { rotulo: 'Suporte em TI',          assunto: 'ti' },
    { rotulo: 'Cabeamento e redes',     assunto: ['cabeamento', 'redes'] },
    { rotulo: 'Pedir orçamento',        assunto: 'orcamento' },
    { rotulo: 'Falar com um atendente', assunto: 'atendente' }
  ];


  /* ========================================================================
     3. ASSUNTOS: PALAVRAS-CHAVE E RESPOSTAS

     Como o robô escolhe a resposta:
     - A mensagem e as palavras-chave são comparadas em minúsculas e sem
       acentos (pode escrever as palavras com ou sem acento aqui).
     - Palavras de até 3 letras ("ti", "pc", "oi", "luz") só contam como
       palavra inteira: "ti" não é encontrado dentro de "tipo" ou "ativo".
     - Palavras maiores contam no começo de uma palavra: "computador" também
       encontra "computadores", mas "cabo" não é encontrado em "acabou".
     - Vence o assunto com MAIS palavras encontradas. No empate, vence o que
       tem palavras mais longas (mais específicas) e, depois, o que vem
       primeiro nesta lista.
     - prioridade: 'baixa' (agradecimento) e 'minima' (saudação) só são
       usadas se nenhum assunto normal for encontrado. Assim,
       "oi, quero um orçamento" responde sobre orçamento.

     Campos de cada assunto:
       id          nome interno (usado nos ATALHOS)
       palavras    lista de palavras-chave
       resposta    texto da resposta (\n = quebra de linha).
                   Também pode ser uma função que devolve o texto.
       whatsapp    mensagem já preenchida no WhatsApp (se mostrar o botão)
       mostrarWhatsApp  true = mostra o botão verde "Falar no WhatsApp"
       mostrarAtalhos   true = mostra os botões de atalho depois
       mostrarContatos  true = mostra telefone e e-mail clicáveis
     ======================================================================== */
  var ASSUNTOS = [

    // 1. Automação residencial
    {
      id: 'residencial',
      palavras: ['residencial', 'casa', 'residência', 'casa inteligente', 'iluminação',
                 'luz', 'luzes', 'cortina', 'persiana', 'alexa', 'google home',
                 'assistente de voz', 'smart', 'automação', 'automatizar', 'climatização',
                 'ar condicionado', 'som', 'home theater', 'cinema', 'apartamento'],
      resposta: 'A HSS transforma a sua casa numa casa inteligente 🏠✨\n\n' +
                'Automatizamos iluminação, cortinas e persianas, climatização, assistentes de voz ' +
                '(Alexa e Google Home) e câmeras, tudo controlado pelo celular ou por comando de voz.\n\n' +
                'Quer um orçamento sem compromisso? Fale com a nossa equipe pelo WhatsApp:',
      whatsapp: 'Olá! Vim pelo site e gostaria de um orçamento de automação residencial.',
      mostrarWhatsApp: true
    },

    // 2. Automação empresarial
    {
      id: 'empresarial',
      palavras: ['empresarial', 'empresa', 'comercial', 'escritório', 'loja', 'indústria',
                 'corporativo'],
      resposta: 'Também automatizamos empresas, escritórios, lojas e indústrias 🏢\n\n' +
                'Controle de iluminação, controle de acesso, climatização e monitoramento, ' +
                'com foco em conforto, segurança e economia de energia.\n\n' +
                'Que tal agendar uma visita técnica? É só chamar no WhatsApp:',
      whatsapp: 'Olá! Vim pelo site e gostaria de agendar uma visita técnica de automação empresarial.',
      mostrarWhatsApp: true
    },

    // 3. Segurança
    {
      id: 'seguranca',
      palavras: ['câmera', 'cftv', 'segurança', 'alarme', 'controle de acesso', 'fechadura',
                 'interfone', 'monitoramento'],
      resposta: 'Cuidamos da segurança do seu imóvel 🔒\n\n' +
                'Instalamos câmeras (CFTV), alarmes, controle de acesso, fechaduras inteligentes ' +
                'e interfones, tudo integrado à automação para você acompanhar pelo celular.\n\n' +
                'Peça o seu orçamento pelo WhatsApp:',
      whatsapp: 'Olá! Vim pelo site e gostaria de um orçamento de câmeras e segurança.',
      mostrarWhatsApp: true
    },

    // 4. Suporte em TI
    {
      id: 'ti',
      palavras: ['ti', 'suporte', 'computador', 'notebook', 'pc', 'servidor', 'manutenção',
                 'formatar', 'formatação', 'lento', 'lentidão', 'vírus', 'impressora',
                 'backup', 'técnico',
                 // programas e problemas comuns (palavras genéricas como "senha",
                 // "sistema" ou "instalar" ficam de fora: puxariam para TI perguntas
                 // de Wi-Fi, alarme, câmeras etc.)
                 'excel', 'word', 'powerpoint', 'office', 'outlook', 'windows', 'programa',
                 'software', 'planilha', 'antivírus', 'travando', 'travou', 'erro',
                 'tela azul', 'licença', 'ativação'],
      resposta: 'Nosso suporte em TI resolve para você 💻\n\n' +
                'Fazemos manutenção de computadores e notebooks, formatação, remoção de vírus, ' +
                'configuração de impressoras, backup e suporte a servidores, para casas e empresas.\n\n' +
                'Fale com um técnico pelo WhatsApp:',
      whatsapp: 'Olá! Vim pelo site e preciso de suporte em TI.',
      mostrarWhatsApp: true
    },

    // 5. Cabeamento estruturado
    {
      id: 'cabeamento',
      palavras: ['cabeamento', 'cabo', 'rack', 'ponto de rede', 'fibra', 'patch panel',
                 'infraestrutura'],
      resposta: 'Fazemos cabeamento estruturado completo 🔌\n\n' +
                'Passagem de cabos, pontos de rede, fibra óptica, patch panels e organização ' +
                'de racks, para empresas e residências, com uma instalação limpa e organizada.\n\n' +
                'Podemos agendar uma visita técnica. Chame no WhatsApp:',
      whatsapp: 'Olá! Vim pelo site e gostaria de agendar uma visita técnica de cabeamento estruturado.',
      mostrarWhatsApp: true
    },

    // 6. Redes e Wi-Fi
    {
      id: 'redes',
      palavras: ['rede', 'wifi', 'wi-fi', 'internet', 'roteador', 'switch', 'sinal',
                 'firewall', 'vpn', 'conexão'],
      resposta: 'Internet lenta ou Wi-Fi que não chega a todos os cômodos? 📶\n\n' +
                'Fazemos projetos de rede, melhoria de sinal Wi-Fi, instalação e configuração ' +
                'de roteadores e switches, e segurança de rede (firewall e VPN).\n\n' +
                'Fale com a nossa equipe:',
      whatsapp: 'Olá! Vim pelo site e gostaria de ajuda com a minha rede / Wi-Fi.',
      mostrarWhatsApp: true
    },

    // 6b. Painéis de LED
    {
      id: 'led',
      palavras: ['led', 'painel de led', 'painéis', 'painel', 'telão', 'fachada', 'vitrine'],
      resposta: 'Instalamos painéis de LED sob medida, indoor e outdoor 🖥️\n\n' +
                'Para área da piscina, espaço gourmet e cobertura, ou para fachadas, vitrines, ' +
                'lojas e salas de reunião, com imagem nítida mesmo no sol e resistência à maresia.\n\n' +
                'Fale com a nossa equipe:',
      whatsapp: 'Olá! Vim pelo site e gostaria de um orçamento de painel de LED.',
      mostrarWhatsApp: true
    },

    // 6c. Projeto executivo / arquitetos e construtoras
    {
      id: 'projeto',
      palavras: ['projeto', 'projeto executivo', 'obra', 'arquiteto', 'arquiteta',
                 'arquitetura', 'construtora', 'reforma', 'parceria'],
      resposta: 'Fazemos o projeto executivo de tecnologia da sua obra 📐\n\n' +
                'Cada ponto de rede, cena de luz, cabo e o lugar do rack já ficam definidos ' +
                'antes de as paredes fecharem. Trabalhamos junto com arquitetos e construtoras, ' +
                'como um único fornecedor para rede, automação e segurança.\n\n' +
                'Vamos conversar? Chame no WhatsApp:',
      whatsapp: 'Olá! Vim pelo site e gostaria de falar sobre projeto executivo de tecnologia para uma obra.',
      mostrarWhatsApp: true
    },

    // 7. Orçamento (NUNCA informar preços aqui)
    {
      id: 'orcamento',
      palavras: ['orçamento', 'preço', 'valor', 'quanto custa', 'custo', 'cotação', 'visita'],
      resposta: 'Cada projeto é único, então o valor depende do que você precisa ' +
                '(tamanho do local, equipamentos e serviços) 📋\n\n' +
                'O orçamento é feito pela nossa equipe, sem compromisso. É só chamar no ' +
                'WhatsApp e contar um pouco sobre o seu projeto:',
      whatsapp: 'Olá! Vim pelo site e gostaria de solicitar um orçamento.',
      mostrarWhatsApp: true
    },

    // 8. Horário
    {
      id: 'horario',
      // ("funciona" ficou de fora: "meu PC não funciona" não é pergunta de horário)
      palavras: ['horário', 'funcionamento', 'aberto', 'abre', 'fecha', 'sábado', 'domingo',
                 'expediente', 'que horas', 'feriado'],
      resposta: 'Atendemos de segunda a sexta, das 08h00 às 18h00.'
    },

    // 9. Contato (mostra telefone e e-mail clicáveis)
    {
      id: 'contato',
      palavras: ['telefone', 'contato', 'e-mail', 'email', 'número', 'ligar'],
      resposta: 'Você pode falar com a gente por aqui:',
      mostrarContatos: true,
      mostrarWhatsApp: true
    },

    // 9b. Endereço
    {
      id: 'endereco',
      palavras: ['endereço', 'onde fica', 'onde vocês ficam', 'localização', 'localizacao',
                 'loja física', 'santos'],
      resposta: 'Estamos na Av. Senador Pinheiro Machado, 30 – 65, Vila Matias, Santos – SP 📍\n\n' +
                'Para visitas técnicas e orçamentos, fale antes com a nossa equipe:',
      whatsapp: 'Olá! Vim pelo site e gostaria de falar com a equipe da HSS.',
      mostrarWhatsApp: true
    },

    // 10. Falar com atendente (a resposta muda conforme o horário)
    {
      id: 'atendente',
      palavras: ['atendente', 'humano', 'pessoa', 'falar com', 'whatsapp', 'zap'],
      resposta: function () {
        if (estaNoHorario()) {
          return 'Nossa equipe está disponível agora! 🙋\n\n' +
                 'Clique no botão abaixo para falar com um atendente pelo WhatsApp:';
        }
        return 'No momento estamos fora do horário de atendimento ' +
               '(segunda a sexta, das 08h00 às 18h00) 🌙\n\n' +
               'Mas você pode deixar a sua mensagem no WhatsApp: a nossa equipe ' +
               'responde no próximo dia útil.';
      },
      whatsapp: 'Olá! Vim pelo site e gostaria de falar com um atendente.',
      mostrarWhatsApp: true
    },

    // 11. Saudação (prioridade mínima)
    {
      id: 'saudacao',
      prioridade: 'minima',
      palavras: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'opa', 'e aí'],
      resposta: 'Olá! 😊 Que bom ter você por aqui. Sobre qual assunto você quer falar?',
      mostrarAtalhos: true
    },

    // 12. Agradecimento / despedida (prioridade baixa)
    {
      id: 'agradecimento',
      prioridade: 'baixa',
      palavras: ['obrigado', 'obrigada', 'valeu', 'agradeço', 'tchau', 'até mais'],
      resposta: 'Eu que agradeço o contato! 😊\n\n' +
                'A equipe da Hard System Santos está à disposição. Se precisar de mais ' +
                'alguma coisa, é só chamar.'
    }
  ];

  // 13. Quando nenhuma palavra-chave é encontrada
  var NAO_ENTENDEU = {
    id: 'nao-entendeu',
    resposta: 'Desculpe, não encontrei esse assunto por aqui 🤔\n\n' +
              'Eu atendo apenas dúvidas sobre automação e TI da Hard System Santos. ' +
              'Escolha um dos assuntos abaixo ou fale direto com a nossa equipe:',
    mostrarWhatsApp: true,
    mostrarAtalhos: true
  };


  /* ========================================================================
     DAQUI PARA BAIXO É O FUNCIONAMENTO DO CHAT
     (normalmente não precisa mexer)
     ======================================================================== */

  // Evita carregar o chat duas vezes se o script for incluído repetido
  if (window.__agaessiCarregado) return;
  window.__agaessiCarregado = true;

  var PESO_PRIORIDADE = { normal: 2, baixa: 1, minima: 0 };


  /* ---------- Texto: minúsculas, sem acentos, só letras e números ---------- */
  function normalizar(texto) {
    return String(texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')     // tira os acentos
      .replace(/[^a-z0-9]+/g, ' ')         // pontuação e hífens viram espaço
      .trim();
  }

  // Prepara as palavras-chave uma vez só (já normalizadas)
  ASSUNTOS.forEach(function (assunto) {
    assunto._palavras = assunto.palavras
      .map(normalizar)
      .filter(function (p, i, lista) { return p && lista.indexOf(p) === i; });
  });


  /* ---------- Escolhe o assunto da mensagem ---------- */
  function encontrarAssunto(mensagem) {
    // Espaços nas pontas para comparar palavras inteiras
    var texto = ' ' + normalizar(mensagem) + ' ';
    var melhor = null;

    ASSUNTOS.forEach(function (assunto) {
      var pontos = 0;
      var letras = 0;

      assunto._palavras.forEach(function (palavra) {
        var achou = palavra.length <= 3
          ? texto.indexOf(' ' + palavra + ' ') !== -1   // curta: palavra inteira
          : texto.indexOf(' ' + palavra) !== -1;        // longa: começo de palavra
        if (achou) {
          pontos++;
          letras += palavra.length;
        }
      });

      if (!pontos) return;

      var candidato = {
        assunto: assunto,
        peso: PESO_PRIORIDADE[assunto.prioridade || 'normal'],
        pontos: pontos,
        letras: letras
      };

      // Compara: prioridade > quantidade de palavras > tamanho das palavras
      if (!melhor ||
          candidato.peso > melhor.peso ||
          (candidato.peso === melhor.peso && candidato.pontos > melhor.pontos) ||
          (candidato.peso === melhor.peso && candidato.pontos === melhor.pontos &&
           candidato.letras > melhor.letras)) {
        melhor = candidato;
      }
    });

    return melhor ? melhor.assunto : NAO_ENTENDEU;
  }

  function assuntoPorId(id) {
    for (var i = 0; i < ASSUNTOS.length; i++) {
      if (ASSUNTOS[i].id === id) return ASSUNTOS[i];
    }
    return NAO_ENTENDEU;
  }


  /* ---------- Horário de Brasília ---------- */
  function minutos(hhmm) {
    var p = hhmm.split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function estaNoHorario() {
    var dia, hora, minuto;
    try {
      var partes = new Intl.DateTimeFormat('en-US', {
        timeZone: CONFIG.fusoHorario,
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hourCycle: 'h23'
      }).formatToParts(new Date());
      var valores = {};
      partes.forEach(function (p) { valores[p.type] = p.value; });
      dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(valores.weekday);
      hora = Number(valores.hour) % 24;
      minuto = Number(valores.minute);
    } catch (erro) {
      // Navegador muito antigo: usa o relógio do próprio aparelho
      var agora = new Date();
      dia = agora.getDay();
      hora = agora.getHours();
      minuto = agora.getMinutes();
    }
    var agoraMin = hora * 60 + minuto;
    return CONFIG.diasDeAtendimento.indexOf(dia) !== -1 &&
           agoraMin >= minutos(CONFIG.abre) &&
           agoraMin < minutos(CONFIG.fecha);
  }


  /* ---------- Ícones (SVG fixos, sem texto do cliente) ---------- */
  var ICONE_ROBO =
    '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<circle cx="16" cy="3.6" r="1.8" fill="currentColor" stroke="none"/>' +
    '<path d="M16 5.5v3"/>' +
    '<rect x="6" y="8.5" width="20" height="16" rx="5"/>' +
    '<circle cx="12" cy="15.5" r="2.1" fill="currentColor" stroke="none"/>' +
    '<circle cx="20" cy="15.5" r="2.1" fill="currentColor" stroke="none"/>' +
    '<path d="M12.5 20.2q3.5 2.4 7 0"/>' +
    '<path d="M3 14v5M29 14v5"/>' +
    '<path d="M11 28.5h10"/>' +
    '</svg>';

  var ICONE_FECHAR =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" ' +
    'stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<path d="M6 6l12 12M18 6L6 18"/></svg>';

  var ICONE_ENVIAR =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';

  var ICONE_WHATSAPP =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/>' +
    '<path d="M9.2 9.3c.3 2.3 2.2 4.3 4.6 4.8l1.1-1.1 1.8.8-.4 1.6c-3.6.4-7.6-3.4-7.3-7.2l1.6-.4.8 1.8z"/>' +
    '</svg>';


  /* ---------- Atalho para criar elementos ---------- */
  function criar(tag, classe, texto) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto != null) el.textContent = texto;   // sempre textContent: nunca vira HTML
    return el;
  }


  /* ======================================================================
     MONTAGEM DO CHAT NA PÁGINA
     ====================================================================== */
  var raiz = criar('div', 'agaessi');

  // Botão flutuante
  var lancador = criar('button', 'agaessi-lancador');
  lancador.type = 'button';
  lancador.setAttribute('aria-label', 'Abrir o chat com o ' + CONFIG.nome + ', assistente virtual');
  lancador.setAttribute('aria-expanded', 'false');
  lancador.setAttribute('aria-controls', 'agaessi-janela');
  var iconeRobo = criar('span', 'agaessi-lancador__robo');
  iconeRobo.innerHTML = ICONE_ROBO;
  var iconeFecharLancador = criar('span', 'agaessi-lancador__fechar');
  iconeFecharLancador.innerHTML = ICONE_FECHAR;
  lancador.appendChild(iconeRobo);
  lancador.appendChild(iconeFecharLancador);

  // Balãozinho "Precisa de ajuda?"
  var balao = criar('div', 'agaessi-balao');
  var balaoTexto = criar('button', 'agaessi-balao__texto', CONFIG.textoBalao);
  balaoTexto.type = 'button';
  balaoTexto.tabIndex = -1;                       // fica fora do Tab enquanto escondido
  var balaoFechar = criar('button', 'agaessi-balao__fechar');
  balaoFechar.type = 'button';
  balaoFechar.tabIndex = -1;
  balaoFechar.setAttribute('aria-label', 'Fechar aviso');
  balaoFechar.innerHTML = ICONE_FECHAR;
  balao.appendChild(balaoTexto);
  balao.appendChild(balaoFechar);

  // Janela
  var janela = criar('div', 'agaessi-janela');
  janela.id = 'agaessi-janela';
  janela.setAttribute('role', 'dialog');
  janela.setAttribute('aria-label', 'Chat com o ' + CONFIG.nome);

  // Cabeçalho
  var cabecalho = criar('div', 'agaessi-cabecalho');
  var avatar = criar('div', 'agaessi-avatar');
  avatar.innerHTML = ICONE_ROBO;
  var textos = criar('div', 'agaessi-cabecalho__textos');
  textos.appendChild(criar('span', 'agaessi-cabecalho__nome', CONFIG.nome));
  textos.appendChild(criar('span', 'agaessi-cabecalho__subtitulo', CONFIG.subtitulo));
  var botaoFechar = criar('button', 'agaessi-cabecalho__fechar');
  botaoFechar.type = 'button';
  botaoFechar.setAttribute('aria-label', 'Fechar o chat');
  botaoFechar.innerHTML = ICONE_FECHAR;
  cabecalho.appendChild(avatar);
  cabecalho.appendChild(textos);
  cabecalho.appendChild(botaoFechar);

  // Mensagens (aria-live: leitores de tela anunciam as respostas)
  var areaMensagens = criar('div', 'agaessi-mensagens');
  areaMensagens.setAttribute('role', 'log');
  areaMensagens.setAttribute('aria-live', 'polite');

  // Campo de texto + enviar
  var rodape = criar('div', 'agaessi-rodape');
  var formulario = criar('form', 'agaessi-formulario');
  formulario.setAttribute('autocomplete', 'off');
  var rotuloCampo = criar('label', 'agaessi-oculto', 'Digite a sua mensagem');
  rotuloCampo.htmlFor = 'agaessi-campo';
  var campo = criar('input', 'agaessi-campo');
  campo.type = 'text';
  campo.id = 'agaessi-campo';
  campo.placeholder = 'Digite a sua mensagem...';
  campo.maxLength = CONFIG.limiteCaracteres;
  campo.setAttribute('enterkeyhint', 'send');
  var botaoEnviar = criar('button', 'agaessi-enviar');
  botaoEnviar.type = 'submit';
  botaoEnviar.setAttribute('aria-label', 'Enviar mensagem');
  botaoEnviar.innerHTML = ICONE_ENVIAR;
  formulario.appendChild(rotuloCampo);
  formulario.appendChild(campo);
  formulario.appendChild(botaoEnviar);
  rodape.appendChild(formulario);
  // Aviso embaixo do campo: só aparece se a IA for ligada no futuro
  if (CONFIG.usarIA) {
    rodape.appendChild(criar('p', 'agaessi-aviso', 'Assistente com IA · pode cometer erros. Orçamentos com a equipe.'));
  }

  janela.appendChild(cabecalho);
  janela.appendChild(areaMensagens);
  janela.appendChild(rodape);

  raiz.appendChild(janela);
  raiz.appendChild(balao);
  raiz.appendChild(lancador);
  document.body.appendChild(raiz);


  /* ======================================================================
     MENSAGENS
     ====================================================================== */
  function rolarParaFim() {
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
  }

  function adicionar(elemento) {
    areaMensagens.appendChild(elemento);
    rolarParaFim();
    return elemento;
  }

  // Mensagem do cliente: SEMPRE com textContent (evita injeção de código)
  function mensagemCliente(texto) {
    adicionar(criar('p', 'agaessi-msg agaessi-msg--cliente', texto));
  }

  // Balão de texto do robô
  function mensagemRobo(texto) {
    return adicionar(criar('div', 'agaessi-msg agaessi-msg--robo', texto));
  }

  // Botão verde do WhatsApp com mensagem já preenchida
  function botaoWhatsApp(mensagem) {
    var link = criar('a', 'agaessi-whatsapp');
    link.href = 'https://wa.me/' + CONFIG.whatsappNumero +
                '?text=' + encodeURIComponent(mensagem || CONFIG.whatsappPadrao);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML = ICONE_WHATSAPP;
    link.appendChild(document.createTextNode('Falar no WhatsApp'));
    adicionar(link);
  }

  // Botões de atalho
  function botoesAtalho() {
    var grupo = criar('div', 'agaessi-atalhos');
    ATALHOS.forEach(function (atalho) {
      var botao = criar('button', 'agaessi-atalho', atalho.rotulo);
      botao.type = 'button';
      botao.addEventListener('click', function () {
        mensagemCliente(atalho.rotulo);
        var ids = [].concat(atalho.assunto);
        ids.forEach(function (id, i) {
          // O rótulo entra no histórico da IA uma vez só, antes da 1ª resposta
          responder(assuntoPorId(id), i === 0 ? atalho.rotulo : null);
        });
      });
      grupo.appendChild(botao);
    });
    adicionar(grupo);
  }

  // Telefone e e-mail clicáveis (tel: e mailto:)
  function listaContatos(balaoRobo) {
    var lista = criar('div', 'agaessi-contatos');

    var linhaTel = criar('span', null, '📞 ');
    var tel = criar('a', 'agaessi-link', CONFIG.telefoneExibido);
    tel.href = 'tel:' + CONFIG.telefoneLink;
    linhaTel.appendChild(tel);

    var linhaEmail = criar('span', null, '✉️ ');
    var email = criar('a', 'agaessi-link', CONFIG.email);
    email.href = 'mailto:' + CONFIG.email;
    linhaEmail.appendChild(email);

    var linhaHorario = criar('span', null, '🕗 Seg. a sex., das ' +
      CONFIG.abre.replace(':', 'h') + ' às ' + CONFIG.fecha.replace(':', 'h'));

    lista.appendChild(linhaTel);
    lista.appendChild(linhaEmail);
    lista.appendChild(linhaHorario);
    balaoRobo.appendChild(lista);
  }

  // Mostra a resposta completa de um assunto
  function mostrarResposta(assunto) {
    var texto = typeof assunto.resposta === 'function' ? assunto.resposta() : assunto.resposta;
    var balaoRobo = mensagemRobo(texto);
    if (assunto.bloqueio) balaoRobo.classList.add('agaessi-msg--bloqueio');
    if (assunto.mostrarContatos) listaContatos(balaoRobo);
    if (assunto.mostrarWhatsApp) botaoWhatsApp(assunto.whatsapp);
    if (assunto.mostrarAtalhos) botoesAtalho();
    rolarParaFim();
  }


  /* ---------- Histórico da conversa (enviado à IA como contexto) ----------
     Cada pergunta entra junto com a sua resposta, na ordem certa,
     mesmo que o cliente mande várias mensagens seguidas. */
  var historico = [];

  function registrar(textoCliente, assunto) {
    var resposta = typeof assunto.resposta === 'function' ? assunto.resposta() : assunto.resposta;
    if (textoCliente) historico.push({ papel: 'cliente', texto: textoCliente });
    historico.push({ papel: 'agaessi', texto: resposta });
    if (historico.length > 40) historico = historico.slice(-40);
    return resposta;
  }


  /* ---------- "digitando..." + fila de respostas ----------
     As respostas entram numa fila: se o cliente mandar várias mensagens
     seguidas, o robô responde uma de cada vez, na ordem. */
  var fila = Promise.resolve();

  // Põe uma tarefa na fila. Se ela der erro, a fila continua andando.
  function enfileirar(tarefa) {
    fila = fila.then(tarefa).catch(function (erro) {
      if (window.console) console.error('[Agaessi]', erro);
    });
  }

  function esperar(ms) {
    return new Promise(function (ok) { setTimeout(ok, ms); });
  }

  function mostrarDigitando() {
    var digitando = criar('div', 'agaessi-digitando');
    var pontos = criar('span', 'agaessi-digitando__pontos');
    pontos.setAttribute('aria-hidden', 'true');
    pontos.appendChild(criar('span'));
    pontos.appendChild(criar('span'));
    pontos.appendChild(criar('span'));
    digitando.appendChild(pontos);
    digitando.appendChild(criar('span', null, CONFIG.nome + ' está digitando...'));
    return adicionar(digitando);
  }

  // Mostra a resposta e guarda pergunta + resposta no histórico.
  // A resposta é calculada uma vez só (o horário pode mudar entre chamadas).
  function exibir(assunto, textoCliente) {
    var texto = registrar(textoCliente, assunto);
    mostrarResposta({
      resposta: texto,
      whatsapp: assunto.whatsapp,
      mostrarWhatsApp: assunto.mostrarWhatsApp,
      mostrarContatos: assunto.mostrarContatos,
      mostrarAtalhos: assunto.mostrarAtalhos,
      bloqueio: assunto.bloqueio
    });
  }

  // Resposta pronta (botões de atalho e plano B sem IA)
  function responder(assunto, textoCliente) {
    enfileirar(function () {
      var digitando = mostrarDigitando();

      // Cerca de 1 segundo, com uma pequena variação para parecer natural
      var tempo = CONFIG.tempoDigitando * (0.85 + Math.random() * 0.3);
      return esperar(tempo).then(function () {
        digitando.remove();
        exibir(assunto, textoCliente);
      });
    });
  }


  /* ---------- Inteligência artificial ----------
     Envia a mensagem para api/agaessi.php. O servidor guarda a chave da
     API e fala com o Claude; o navegador nunca vê a chave. */
  function perguntarIA(texto) {
    var controle = typeof AbortController === 'function' ? new AbortController() : null;
    var cronometro = controle ? setTimeout(function () { controle.abort(); }, CONFIG.tempoLimiteIA) : null;
    var parar = function () { if (cronometro) clearTimeout(cronometro); };

    return fetch(CONFIG.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      signal: controle ? controle.signal : undefined,
      body: JSON.stringify({
        mensagem: texto,
        historico: historico.slice(-CONFIG.mensagensDeContexto)
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (dados) { parar(); return dados || {}; },
            function () { parar(); return {}; });   // sem rede, tempo esgotado ou resposta inválida
  }

  // Converte a resposta do servidor num "assunto" que o chat sabe mostrar.
  // Devolve null quando a IA não respondeu (aí o chat usa as palavras-chave).
  function assuntoDaIA(dados) {
    if (dados.ok && typeof dados.resposta === 'string' && dados.resposta) {
      // Pergunta fora de automação/TI: mensagem de bloqueio + atalhos
      if (dados.foraDoAssunto === true) {
        return { resposta: dados.resposta, bloqueio: true, mostrarAtalhos: true };
      }
      return {
        resposta: dados.resposta,
        mostrarWhatsApp: dados.mostrarWhatsApp === true,
        whatsapp: dados.mensagemWhatsApp || undefined,
        mostrarContatos: dados.mostrarContatos === true
      };
    }
    if (dados.erro === 'limite' && typeof dados.mensagem === 'string') {
      return { resposta: dados.mensagem, mostrarWhatsApp: true };
    }
    return null;
  }

  function responderComIA(texto) {
    enfileirar(function () {
      var digitando = mostrarDigitando();
      return perguntarIA(texto).then(function (dados) {
        digitando.remove();
        exibir(assuntoDaIA(dados) || encontrarAssunto(texto), texto);
      });
    });
  }


  /* ---------- Envio pelo campo de texto (botão ou Enter) ---------- */
  formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();
    var texto = campo.value.trim().slice(0, CONFIG.limiteCaracteres);
    if (!texto) return;
    campo.value = '';
    mensagemCliente(texto);
    if (CONFIG.usarIA && typeof fetch === 'function') {
      responderComIA(texto);
    } else {
      responder(encontrarAssunto(texto), texto);
    }
  });


  /* ======================================================================
     ABRIR, FECHAR E BALÃOZINHO
     ====================================================================== */
  var jaAbriu = false;
  var CHAVE_BALAO = 'agaessi-balao-fechado';

  function telaPequena() {
    return window.matchMedia('(max-width: 600px)').matches;
  }

  function esconderBalao() {
    balao.classList.remove('agaessi-balao--visivel');
    balaoTexto.tabIndex = -1;
    balaoFechar.tabIndex = -1;
  }

  function abrir() {
    esconderBalao();
    raiz.classList.add('agaessi--aberto');
    document.body.classList.add('agaessi-travado');
    lancador.setAttribute('aria-expanded', 'true');
    lancador.setAttribute('aria-label', 'Fechar o chat');

    // Na primeira vez: boas-vindas + atalhos
    if (!jaAbriu) {
      jaAbriu = true;
      mostrarResposta({ resposta: CONFIG.boasVindas, mostrarAtalhos: true });
    }

    // No computador já deixa o cursor no campo (no celular abriria o teclado)
    if (!telaPequena()) {
      setTimeout(function () { campo.focus(); }, 60);
    } else {
      botaoFechar.focus();
    }
  }

  function fechar() {
    raiz.classList.remove('agaessi--aberto');
    document.body.classList.remove('agaessi-travado');
    lancador.setAttribute('aria-expanded', 'false');
    lancador.setAttribute('aria-label', 'Abrir o chat com o ' + CONFIG.nome + ', assistente virtual');
    lancador.focus();
  }

  function estaAberto() {
    return raiz.classList.contains('agaessi--aberto');
  }

  lancador.addEventListener('click', function () {
    if (estaAberto()) fechar(); else abrir();
  });
  botaoFechar.addEventListener('click', fechar);
  balaoTexto.addEventListener('click', abrir);
  balaoFechar.addEventListener('click', function () {
    esconderBalao();
    try { sessionStorage.setItem(CHAVE_BALAO, '1'); } catch (e) { /* modo privado */ }
  });

  // Tecla Esc fecha o chat
  document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && estaAberto()) fechar();
  });

  // Mostra o balãozinho depois de alguns segundos
  // (não mostra se o chat já foi aberto ou se o aviso foi fechado nesta visita)
  var balaoJaFechado = false;
  try { balaoJaFechado = sessionStorage.getItem(CHAVE_BALAO) === '1'; } catch (e) { /* ignora */ }

  if (!balaoJaFechado) {
    setTimeout(function () {
      if (jaAbriu || estaAberto()) return;
      balao.classList.add('agaessi-balao--visivel');
      balaoTexto.tabIndex = 0;
      balaoFechar.tabIndex = 0;
    }, CONFIG.segundosAteBalao * 1000);
  }

})();
