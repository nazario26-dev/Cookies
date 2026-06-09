const cookieBtn = document.getElementById('cookieBtn');
const scoreEl = document.getElementById('score');
const levelLabel = document.getElementById('levelLabel');
const playerNameInput = document.getElementById('playerName');
const saveNameBtn = document.getElementById('saveNameBtn');
const themeBtn = document.getElementById('themeBtn');
const clearBtn = document.getElementById('clearBtn');
const statusMessage = document.getElementById('statusMessage');

const COOKIE_KEYS = {
  score: 'cookieQuestScore',
  name: 'cookieQuestName',
  theme: 'cookieQuestTheme',
};

function setCookie(name, value, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

function getCookie(name) {
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

function readCookieValue(name) {
  const raw = getCookie(name);
  return raw ? decodeURIComponent(raw) : '';
}

function updateScoreDisplay(score) {
  scoreEl.textContent = score;
  if (score >= 50) {
    levelLabel.textContent = 'Nível mestre dos cookies';
  } else if (score >= 20) {
    levelLabel.textContent = 'Nível gourmet';
  } else if (score >= 5) {
    levelLabel.textContent = 'Nível curioso';
  } else {
    levelLabel.textContent = 'Nível inicial';
  }
}

function saveScore(score) {
  setCookie(COOKIE_KEYS.score, String(score), 30);
}

function updateMissionStatus(score, name, theme, hasThemePreference = false) {
  const mission1 = document.getElementById('mission1');
  const mission2 = document.getElementById('mission2');
  const mission3 = document.getElementById('mission3');

  mission1.classList.toggle('complete', score > 0);
  mission1.classList.toggle('active', score < 5);

  mission2.classList.toggle('active', score >= 5 && !name);
  mission2.classList.toggle('complete', Boolean(name));

  mission3.classList.toggle('active', Boolean(name) && !hasThemePreference);
  mission3.classList.toggle('complete', hasThemePreference);
}

function loadState() {
  const savedScore = Number(readCookieValue(COOKIE_KEYS.score) || 0);
  const savedName = readCookieValue(COOKIE_KEYS.name) || '';
  const savedTheme = readCookieValue(COOKIE_KEYS.theme) || 'dark';
  const hasThemePreference = Boolean(readCookieValue(COOKIE_KEYS.theme));

  updateScoreDisplay(savedScore);
  updateMissionStatus(savedScore, savedName, savedTheme, hasThemePreference);
  playerNameInput.value = savedName;
  document.documentElement.setAttribute('data-theme', savedTheme);

  if (savedName) {
    statusMessage.textContent = `Bem-vindo de volta, ${savedName}! Seu progresso foi carregado do cookie.`;
  } else {
    statusMessage.textContent = 'Clique nos cookies, salve seu nome e veja o navegador lembrar tudo.';
  }
}

cookieBtn.addEventListener('click', () => {
  const currentScore = Number(readCookieValue(COOKIE_KEYS.score) || 0) + 1;
  const savedName = readCookieValue(COOKIE_KEYS.name) || '';
  const savedTheme = readCookieValue(COOKIE_KEYS.theme) || 'dark';
  const hasThemePreference = Boolean(readCookieValue(COOKIE_KEYS.theme));

  saveScore(currentScore);
  updateScoreDisplay(currentScore);
  updateMissionStatus(currentScore, savedName, savedTheme, hasThemePreference);

  if (currentScore >= 5) {
    statusMessage.textContent = 'Missão 2 desbloqueada: salve seu nome para o cookie lembrar quem você é.';
  } else {
    statusMessage.textContent = 'Cookie registrado com sucesso! Cada clique aumenta sua pontuação.';
  }
});

saveNameBtn.addEventListener('click', () => {
  const name = playerNameInput.value.trim();
  if (!name) {
    statusMessage.textContent = 'Digite um nome para salvar no cookie.';
    return;
  }

  const currentScore = Number(readCookieValue(COOKIE_KEYS.score) || 0);
  const savedTheme = readCookieValue(COOKIE_KEYS.theme) || 'dark';
  const hasThemePreference = Boolean(readCookieValue(COOKIE_KEYS.theme));

  setCookie(COOKIE_KEYS.name, name, 30);
  updateMissionStatus(currentScore, name, savedTheme, hasThemePreference);
  statusMessage.textContent = `Nome salvo: ${name}. Agora o cookie lembra seu perfil.`;
});

themeBtn.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  const currentScore = Number(readCookieValue(COOKIE_KEYS.score) || 0);
  const savedName = readCookieValue(COOKIE_KEYS.name) || '';

  document.documentElement.setAttribute('data-theme', currentTheme);
  setCookie(COOKIE_KEYS.theme, currentTheme, 30);
  updateMissionStatus(currentScore, savedName, currentTheme, true);
  statusMessage.textContent = `Tema alterado para ${currentTheme === 'light' ? 'claro' : 'escuro'}. O cookie guardou essa preferência.`;
});

clearBtn.addEventListener('click', () => {
  document.cookie.split(';').forEach((cookie) => {
    const eqPos = cookie.indexOf('=');
    const name = eqPos > -1 ? cookie.slice(0, eqPos).trim() : cookie.trim();
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  });

  updateScoreDisplay(0);
  updateMissionStatus(0, '', 'dark', false);
  playerNameInput.value = '';
  document.documentElement.setAttribute('data-theme', 'dark');
  statusMessage.textContent = 'Cookies limpos. O jogo voltou ao estado inicial.';
});

loadState();
