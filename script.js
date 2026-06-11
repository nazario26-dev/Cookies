const cookieBtn = document.getElementById('cookieBtn'); // Busca o botão principal de coleta.
const scoreEl = document.getElementById('score'); // Busca o elemento que mostra a pontuação.
const levelLabel = document.getElementById('levelLabel'); // Busca o texto do nível atual.
const playerNameInput = document.getElementById('playerName'); // Busca o campo de nome do jogador.
const saveNameBtn = document.getElementById('saveNameBtn'); // Busca o botão para salvar o nome.
const themeBtn = document.getElementById('themeBtn'); // Busca o botão para trocar o tema.
const clearBtn = document.getElementById('clearBtn'); // Busca o botão para apagar os cookies.
const statusMessage = document.getElementById('statusMessage'); // Busca a área de mensagens do jogo.

const COOKIE_KEYS = { // Armazena os nomes usados nos cookies.
  score: 'cookieQuestScore', // Nome do cookie da pontuação.
  name: 'cookieQuestName', // Nome do cookie do jogador.
  theme: 'cookieQuestTheme', // Nome do cookie do tema.
};

function setCookie(name, value, days = 7) { // Cria ou atualiza um cookie com validade.
  const expires = new Date(Date.now() + days * 864e5).toUTCString(); // Calcula a data de expiração.
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`; // Grava o cookie no navegador.
}

function getCookie(name) { // Lê o valor bruto de um cookie.
  return document.cookie // Pega todos os cookies do navegador.
    .split('; ') // Divide a string em itens separados.
    .find((row) => row.startsWith(`${name}=`)) // Procura a chave desejada.
    ?.split('=')[1]; // Retorna o valor encontrado.
}

function readCookieValue(name) { // Decodifica um cookie salvo.
  const raw = getCookie(name); // Obtém o valor bruto.
  return raw ? decodeURIComponent(raw) : ''; // Converte de volta para texto.
}

function updateScoreDisplay(score) { // Atualiza a pontuação e o nível exibido.
  scoreEl.textContent = score; // Escreve a pontuação na tela.
  if (score >= 50) { // Se chegou ao nível mestre.
    levelLabel.textContent = 'Nível mestre dos cookies'; // Mostra o texto de nível alto.
  } else if (score >= 20) { // Se está no nível gourmet.
    levelLabel.textContent = 'Nível gourmet'; // Mostra o texto intermediário.
  } else if (score >= 5) { // Se está no nível curioso.
    levelLabel.textContent = 'Nível curioso'; // Mostra o texto inicial avançado.
  } else { // Se ainda está no começo.
    levelLabel.textContent = 'Nível inicial'; // Mostra o nível base.
  }
}

function saveScore(score) { // Salva a pontuação em cookie.
  setCookie(COOKIE_KEYS.score, String(score), 30); // Guarda a pontuação por 30 dias.
}

function updateMissionStatus(score, name, theme, hasThemePreference = false) { // Atualiza as missões do jogo.
  const mission1 = document.getElementById('mission1'); // Busca a missão 1.
  const mission2 = document.getElementById('mission2'); // Busca a missão 2.
  const mission3 = document.getElementById('mission3'); // Busca a missão 3.

  mission1.classList.toggle('complete', score > 0); // Marca a missão 1 como concluída se houver cliques.
  mission1.classList.toggle('active', score < 5); // Mantém a missão 1 ativa até o quinto clique.

  mission2.classList.toggle('active', score >= 5 && !name); // Ativa a missão 2 quando há pontuação suficiente e sem nome.
  mission2.classList.toggle('complete', Boolean(name)); // Marca a missão 2 como concluída quando o nome existe.

  mission3.classList.toggle('active', Boolean(name) && !hasThemePreference); // Ativa a missão 3 quando o nome existe e o tema ainda não foi salvo.
  mission3.classList.toggle('complete', hasThemePreference); // Marca a missão 3 como concluída quando o tema está salvo.
}

function loadState() { // Carrega o estado salvo ao abrir a página.
  const savedScore = Number(readCookieValue(COOKIE_KEYS.score) || 0); // Lê a pontuação salva.
  const savedName = readCookieValue(COOKIE_KEYS.name) || ''; // Lê o nome salvo.
  const savedTheme = readCookieValue(COOKIE_KEYS.theme) || 'dark'; // Lê o tema salvo ou usa o padrão escuro.
  const hasThemePreference = Boolean(readCookieValue(COOKIE_KEYS.theme)); // Verifica se existe tema salvo.

  updateScoreDisplay(savedScore); // Atualiza a tela com a pontuação lida.
  updateMissionStatus(savedScore, savedName, savedTheme, hasThemePreference); // Atualiza o estado das missões.
  playerNameInput.value = savedName; // Preenche o campo com o nome salvo.
  document.documentElement.setAttribute('data-theme', savedTheme); // Aplica o tema lido ao HTML.

  if (savedName) { // Se há nome salvo.
    statusMessage.textContent = `Bem-vindo de volta, ${savedName}! Seu progresso foi carregado do cookie.`; // Exibe mensagem de boas-vindas.
  } else { // Se não há nome salvo.
    statusMessage.textContent = 'Clique nos cookies, salve seu nome e veja o navegador lembrar tudo.'; // Exibe mensagem inicial.
  }
}

cookieBtn.addEventListener('click', () => { // Escuta o clique no botão do cookie.
  const currentScore = Number(readCookieValue(COOKIE_KEYS.score) || 0) + 1; // Soma 1 ponto ao contador atual.
  const savedName = readCookieValue(COOKIE_KEYS.name) || ''; // Lê o nome salvo.
  const savedTheme = readCookieValue(COOKIE_KEYS.theme) || 'dark'; // Lê o tema salvo.
  const hasThemePreference = Boolean(readCookieValue(COOKIE_KEYS.theme)); // Verifica se o tema existe.

  saveScore(currentScore); // Salva a nova pontuação no cookie.
  updateScoreDisplay(currentScore); // Atualiza a pontuação na tela.
  updateMissionStatus(currentScore, savedName, savedTheme, hasThemePreference); // Atualiza as missões.

  if (currentScore >= 5) { // Se atingiu o limite da missão 2.
    statusMessage.textContent = 'Missão 2 desbloqueada: salve seu nome para o cookie lembrar quem você é.'; // Mostra a dica da próxima etapa.
  } else { // Se ainda não atingiu a meta.
    statusMessage.textContent = 'Cookie registrado com sucesso! Cada clique aumenta sua pontuação.'; // Confirma o clique.
  }
});

saveNameBtn.addEventListener('click', () => { // Escuta o clique em salvar nome.
  const name = playerNameInput.value.trim(); // Pega e limpa o texto digitado.
  if (!name) { // Se o nome estiver vazio.
    statusMessage.textContent = 'Digite um nome para salvar no cookie.'; // Mostra aviso para preencher.
    return; // Cancela a ação.
  }

  const currentScore = Number(readCookieValue(COOKIE_KEYS.score) || 0); // Lê a pontuação atual.
  const savedTheme = readCookieValue(COOKIE_KEYS.theme) || 'dark'; // Lê o tema atual.
  const hasThemePreference = Boolean(readCookieValue(COOKIE_KEYS.theme)); // Verifica tema salvo.

  setCookie(COOKIE_KEYS.name, name, 30); // Salva o nome no cookie por 30 dias.
  updateMissionStatus(currentScore, name, savedTheme, hasThemePreference); // Atualiza o estado das missões.
  statusMessage.textContent = `Nome salvo: ${name}. Agora o cookie lembra seu perfil.`; // Confirma o salvamento.
});

themeBtn.addEventListener('click', () => { // Escuta o clique no botão de tema.
  const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; // Alterna entre claro e escuro.
  const currentScore = Number(readCookieValue(COOKIE_KEYS.score) || 0); // Lê a pontuação atual.
  const savedName = readCookieValue(COOKIE_KEYS.name) || ''; // Lê o nome salvo.

  document.documentElement.setAttribute('data-theme', currentTheme); // Troca o tema no documento.
  setCookie(COOKIE_KEYS.theme, currentTheme, 30); // Salva a preferência no cookie.
  updateMissionStatus(currentScore, savedName, currentTheme, true); // Atualiza as missões com tema definido.
  statusMessage.textContent = `Tema alterado para ${currentTheme === 'light' ? 'claro' : 'escuro'}. O cookie guardou essa preferência.`; // Mostra a confirmação.
});

clearBtn.addEventListener('click', () => { // Escuta o clique em limpar cookies.
  document.cookie.split(';').forEach((cookie) => { // Percorre todos os cookies atuais.
    const eqPos = cookie.indexOf('='); // Encontra a posição do sinal de igual.
    const name = eqPos > -1 ? cookie.slice(0, eqPos).trim() : cookie.trim(); // Extrai o nome do cookie.
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`; // Invalida o cookie.
  });

  updateScoreDisplay(0); // Reinicia a pontuação na tela.
  updateMissionStatus(0, '', 'dark', false); // Reinicia as missões.
  playerNameInput.value = ''; // Limpa o campo de nome.
  document.documentElement.setAttribute('data-theme', 'dark'); // Volta o tema para o padrão escuro.
  statusMessage.textContent = 'Cookies limpos. O jogo voltou ao estado inicial.'; // Informa que o reset foi feito.
});

loadState(); // Carrega o estado inicial ao abrir a página.
