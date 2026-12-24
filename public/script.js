// Логика калькулятора
const screen = document.getElementById('screen');
const historyEl = document.getElementById('history');

let current = '0';      // текущее значение на экране
let previous = null;    // первое число
let operator = null;    // выбранный оператор (+, -, *, /)
let justEvaluated = false; // только что нажато "="

const MAX_LENGTH = 12;

function formatNumber(value) {
  if (value === 'Error') return 'Ошибка';
  const num = Number(value);
  if (!isFinite(num)) return 'Ошибка';
  // Ограничиваем длину вывода
  let str = String(value);
  if (str.length > MAX_LENGTH) {
    str = num.toPrecision(8).replace(/(?:\.0+|(\.\d*?)0+)e/, 'e');
  }
  return str;
}

function updateDisplay() {
  screen.value = formatNumber(current);
}

function updateHistory(text) {
  historyEl.textContent = text || '\u00A0';
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  justEvaluated = false;
  updateHistory('');
  updateDisplay();
  document.querySelectorAll('.btn-operator').forEach((b) => b.classList.remove('active'));
}

function inputDigit(digit) {
  if (current === 'Ошибка') clearAll();
  if (justEvaluated) {
    current = digit;
    justEvaluated = false;
    updateHistory('');
  } else if (current === '0') {
    current = digit;
  } else if (current.replace(/[.-]/g, '').length < MAX_LENGTH) {
    current += digit;
  }
  updateDisplay();
}

function inputDot() {
  if (justEvaluated) {
    current = '0.';
    justEvaluated = false;
    updateHistory('');
  } else if (!current.includes('.')) {
    current += '.';
  }
  updateDisplay();
}

function toggleSign() {
  if (current !== '0' && current !== 'Ошибка') {
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
    updateDisplay();
  }
}

function percent() {
  if (current !== 'Ошибка') {
    current = String(Number(current) / 100);
    updateDisplay();
  }
}

function compute(a, op, b) {
  a = Number(a);
  b = Number(b);
  let result;
  switch (op) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) return 'Error';
      result = a / b;
      break;
    default: return b;
  }
  // Избавляемся от погрешностей float
  return String(Math.round(result * 1e10) / 1e10);
}

function setOperator(op) {
  if (current === 'Ошибка') return;
  if (operator !== null && !justEvaluated) {
    const result = compute(previous, operator, current);
    if (result === 'Error') {
      current = 'Ошибка';
      previous = null;
      operator = null;
      updateHistory('');
      updateDisplay();
      return;
    }
    previous = result;
    current = result;
  } else {
    previous = current;
  }
  operator = op;
  justEvaluated = false;
  current = '0';
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  updateHistory(`${formatNumber(previous)} ${symbols[op]}`);
  updateDisplay();

  document.querySelectorAll('.btn-operator').forEach((b) => {
    b.classList.toggle('active', b.dataset.operator === op);
  });
}

function equals() {
  if (operator === null || previous === null || current === 'Ошибка') return;
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  const result = compute(previous, operator, current);
  updateHistory(`${formatNumber(previous)} ${symbols[operator]} ${formatNumber(current)} =`);
  current = result === 'Error' ? 'Ошибка' : result;
  previous = null;
  operator = null;
  justEvaluated = true;
  updateDisplay();
  document.querySelectorAll('.btn-operator').forEach((b) => b.classList.remove('active'));
}

// Обработчики кликов
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  if (btn.dataset.digit !== undefined) {
    inputDigit(btn.dataset.digit);
  } else if (btn.dataset.operator !== undefined) {
    setOperator(btn.dataset.operator);
  } else if (btn.dataset.action === 'clear') {
    clearAll();
  } else if (btn.dataset.action === 'dot') {
    inputDot();
  } else if (btn.dataset.action === 'equals') {
    equals();
  } else if (btn.dataset.action === 'sign') {
    toggleSign();
  } else if (btn.dataset.action === 'percent') {
    percent();
  }
});

// Поддержка клавиатуры
document.addEventListener('keydown', (e) => {
  if (/^[0-9]$/.test(e.key)) inputDigit(e.key);
  else if (e.key === '.') inputDot();
  else if (['+', '-', '*', '/'].includes(e.key)) setOperator(e.key);
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); }
  else if (e.key === 'Escape') clearAll();
  else if (e.key === 'Backspace') {
    if (current !== 'Ошибка' && !justEvaluated) {
      current = current.length > 1 ? current.slice(0, -1) : '0';
      if (current === '-') current = '0';
      updateDisplay();
    }
  }
});

updateDisplay();

/* ============ ПЕРЕКЛЮЧАТЕЛЬ ТЕМЫ (солнце/луна) ============ */
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme'); // 'light' | 'dark' | null
if (savedTheme === 'light') {
  document.body.classList.add('light');
}
themeToggle.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  themeToggle.setAttribute('aria-label', isLight ? 'Включить тёмную тему' : 'Включить светлую тему');
});
//test