class AdvancedCalculator {
    constructor(expressionElement, currentElement) {
        this.expressionElement = expressionElement;
        this.currentElement = currentElement;
        this.clear();
        this.history = JSON.parse(localStorage.getItem('calc_history_adv')) || [];
        this.ans = 0;
        this.shiftActive = false;
        this.replayIndex = -1;
        this.updateHistoryDisplay();
    }

    clear() {
        this.currentExpression = '';
        this.displayExpression = '';
        this.lastResult = '0';
        this.isResultShown = false;
        this.replayIndex = -1;
        this.updateDisplay();
    }

    delete() {
        if (this.isResultShown) {
            this.clear();
            return;
        }
        this.currentExpression = this.currentExpression.slice(0, -1);
        this.displayExpression = this.displayExpression.slice(0, -1);
        this.updateDisplay();
    }

    appendInput(val, displayVal = val) {
        if (this.isResultShown) {
            if (!isNaN(val) || val === '.') {
                this.currentExpression = '';
                this.displayExpression = '';
            } else {
                this.currentExpression = this.lastResult;
                this.displayExpression = this.lastResult;
            }
            this.isResultShown = false;
        }
        this.currentExpression += val;
        this.displayExpression += displayVal;
        this.updateDisplay();
    }

    appendFunction(funcName, displayLabel = funcName) {
        if (this.isResultShown) {
            this.currentExpression = this.lastResult;
            this.displayExpression = this.lastResult;
            this.isResultShown = false;
        }
        this.currentExpression += funcName;
        this.displayExpression += displayLabel;
        this.updateDisplay();
    }

    factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        let res = 1;
        for (let i = 2; i <= n; i++) res *= i;
        return res;
    }

    nCr(n, r) {
        if (r < 0 || r > n) return 0;
        return this.factorial(n) / (this.factorial(r) * this.factorial(n - r));
    }

    nPr(n, r) {
        if (r < 0 || r > n) return 0;
        return this.factorial(n) / this.factorial(n - r);
    }

    formatFraction(decimal) {
        if (isNaN(decimal)) return "Math Error";
        let tolerance = 1.0E-6;
        let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
        let b = decimal;
        do {
            let a = Math.floor(b);
            let aux = h1; h1 = a * h1 + h2; h2 = aux;
            aux = k1; k1 = a * k1 + k2; k2 = aux;
            b = 1 / (b - a);
        } while (Math.abs(decimal - h1 / k1) > decimal * tolerance && k1 < 1000);
        if (k1 === 1) return h1.toString();
        return `${h1} / ${k1}`;
    }

    formatENG(num) {
        if (num === 0) return "0";
        let exponent = Math.floor(Math.log10(Math.abs(num)) / 3) * 3;
        let mantissa = num / Math.pow(10, exponent);
        return `${mantissa.toFixed(4)} × 10^${exponent}`;
    }

    formatDMS(decimal) {
        let degrees = Math.floor(decimal);
        let minutesDecimal = (decimal - degrees) * 60;
        let minutes = Math.floor(minutesDecimal);
        let seconds = ((minutesDecimal - minutes) * 60).toFixed(2);
        return `${degrees}° ${minutes}' ${seconds}"`;
    }

    calculate() {
        if (!this.currentExpression) return;
        try {
            let expr = this.currentExpression
                .replace(/×/g, '*')
                .replace(/÷/g, '/')
                .replace(/π/g, 'Math.PI')
                .replace(/e/g, 'Math.E')
                .replace(/Ans/g, this.ans);

            // Handle trigonometric functions (converting degrees to radians)
            expr = expr.replace(/sin\(/g, 'Math.sin((Math.PI/180)*')
                       .replace(/cos\(/g, 'Math.cos((Math.PI/180)*')
                       .replace(/tan\(/g, 'Math.tan((Math.PI/180)*')
                       .replace(/asin\(/g, '(180/Math.PI)*Math.asin(')
                       .replace(/acos\(/g, '(180/Math.PI)*Math.acos(')
                       .replace(/atan\(/g, '(180/Math.PI)*Math.atan(')
                       .replace(/sqrt\(/g, 'Math.sqrt(')
                       .replace(/cbrt\(/g, 'Math.cbrt(')
                       .replace(/log\(/g, 'Math.log10(')
                       .replace(/ln\(/g, 'Math.log(')
                       .replace(/square\(/g, 'Math.pow(') // handled specially or via pow
                       .replace(/\^/g, '**');

            // Custom combinatorial parser helper for nCr / nPr
            expr = expr.replace(/nCr\(([^,]+),([^)]+)\)/g, (match, n, r) => this.nCr(eval(n), eval(r)))
                       .replace(/nPr\(([^,]+),([^)]+)\)/g, (match, n, r) => this.nPr(eval(n), eval(r)));

            let result = Function(`"use strict"; return (${expr})`)();
            if (isNaN(result) || !isFinite(result)) {
                throw new Error("Math Error");
            }

            this.ans = result;
            this.lastResult = result.toString();

            const record = `${this.displayExpression} = ${this.lastResult}`;
            this.history.unshift(record);
            if (this.history.length > 15) this.history.pop();
            localStorage.setItem('calc_history_adv', JSON.stringify(this.history));
            this.updateHistoryDisplay();

            this.expressionElement.innerText = this.displayExpression + ' =';
            this.currentElement.innerText = this.lastResult;
            this.currentExpression = this.lastResult;
            this.displayExpression = this.lastResult;
            this.isResultShown = true;
            this.replayIndex = -1;
        } catch (error) {
            this.currentElement.innerText = "Math Error";
            this.isResultShown = true;
        }
    }

    handleSpecialAction(action) {
        if (action === 'sd') {
            let val = parseFloat(this.currentElement.innerText);
            if (!isNaN(val)) {
                this.currentElement.innerText = this.formatFraction(val);
            }
        } else if (action === 'eng') {
            let val = parseFloat(this.currentElement.innerText);
            if (!isNaN(val)) {
                this.currentElement.innerText = this.formatENG(val);
            }
        } else if (action === 'dms') {
            let val = parseFloat(this.currentElement.innerText);
            if (!isNaN(val)) {
                this.currentElement.innerText = this.formatDMS(val);
            }
        } else if (action === 'fraction') {
            this.appendInput(' / ');
        } else if (action === 'ans') {
            this.appendInput(this.ans, 'Ans');
        } else if (action === 'replay-up') {
            if (this.history.length === 0) return;
            this.replayIndex = (this.replayIndex + 1) % this.history.length;
            let parts = this.history[this.replayIndex].split('=');
            if (parts.length > 0) {
                this.displayExpression = parts[0].trim();
                this.currentExpression = parts[0].trim();
                this.updateDisplay();
            }
        } else if (action === 'replay-down') {
            if (this.history.length === 0) return;
            this.replayIndex = (this.replayIndex - 1 + this.history.length) % this.history.length;
            let parts = this.history[this.replayIndex].split('=');
            if (parts.length > 0) {
                this.displayExpression = parts[0].trim();
                this.currentExpression = parts[0].trim();
                this.updateDisplay();
            }
        }
    }

    updateDisplay() {
        this.expressionElement.innerText = this.displayExpression;
        this.currentElement.innerText = this.currentExpression === '' ? '0' : this.currentExpression;
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        this.history.forEach(item => {
            const div = document.createElement('div');
            div.classList.add('history-item');
            div.innerText = item;
            div.addEventListener('click', () => {
                let parts = item.split('=');
                if (parts.length > 0) {
                    this.displayExpression = parts[0].trim();
                    this.currentExpression = parts[0].trim();
                    this.updateDisplay();
                    document.getElementById('history-panel').classList.add('hidden');
                }
            });
            historyList.appendChild(div);
        });
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('calc_history_adv');
        this.updateHistoryDisplay();
    }
}

const expressionElement = document.getElementById('expression-operand');
const currentElement = document.getElementById('current-operand');
const calculator = new AdvancedCalculator(expressionElement, currentElement);

// Shift toggle logic
const shiftBtn = document.getElementById('shift-btn');
shiftBtn.addEventListener('click', () => {
    calculator.shiftActive = !calculator.shiftActive;
    shiftBtn.classList.toggle('active-shift', calculator.shiftActive);
    document.querySelectorAll('.sci-btn[data-shift]').forEach(btn => {
        if (calculator.shiftActive) {
            btn.dataset.originalText = btn.innerText;
            btn.innerText = btn.getAttribute('data-shift');
        } else {
            if (btn.dataset.originalText) btn.innerText = btn.dataset.originalText;
        }
    });
});

// Event Listeners for Keypad & Controls
document.querySelectorAll('.number').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendInput(button.getAttribute('data-number'));
    });
});

document.querySelectorAll('.operator').forEach(button => {
    const action = button.getAttribute('data-action');
    if (['add', 'subtract', 'multiply', 'divide'].includes(action)) {
        const symbols = { add: '+', subtract: '-', multiply: '×', divide: '÷' };
        button.addEventListener('click', () => calculator.appendInput(symbols[action], symbols[action]));
    } else if (action === 'replay-up' || action === 'replay-down') {
        button.addEventListener('click', () => calculator.handleSpecialAction(action));
    }
});

document.querySelectorAll('.sci-btn').forEach(button => {
    const action = button.getAttribute('data-action');
    if (action === 'shift') return;

    button.addEventListener('click', () => {
        let activeAction = action;
        if (calculator.shiftActive && button.hasAttribute('data-shift')) {
            activeAction = button.getAttribute('data-shift');
        }

        switch(activeAction) {
            case 'sin': calculator.appendFunction('sin(', 'sin('); break;
            case 'cos': calculator.appendFunction('cos(', 'cos('); break;
            case 'tan': calculator.appendFunction('tan(', 'tan('); break;
            case 'asin': calculator.appendFunction('asin(', 'sin⁻¹('); break;
            case 'acos': calculator.appendFunction('acos(', 'cos⁻¹('); break;
            case 'atan': calculator.appendFunction('atan(', 'tan⁻¹('); break;
            case 'sqrt': calculator.appendFunction('sqrt(', '√('); break;
            case 'cbrt': calculator.appendFunction('cbrt(', '∛('); break;
            case 'pow': calculator.appendInput('^', '^'); break;
            case 'root': calculator.appendInput('^(1/', '^(1/'); break;
            case 'square': calculator.appendInput('^2', '²'); break;
            case 'cube': calculator.appendInput('^3', '³'); break;
            case 'log': calculator.appendFunction('log(', 'log('); break;
            case '10pow': calculator.appendInput('10^(', '10^('); break;
            case 'ln': calculator.appendFunction('ln(', 'ln('); break;
            case 'epow': calculator.appendInput('e^(', 'e^('); break;
            case 'pi': calculator.appendInput('π', 'π'); break;
            case 'e': calculator.appendInput('e', 'e'); break;
            case 'open-paren': calculator.appendInput('(', '('); break;
            case 'close-paren': calculator.appendInput(')', ')'); break;
            case 'ncr': calculator.appendFunction('nCr(', 'nCr('); break;
            case 'npr': calculator.appendFunction('nPr(', 'nPr('); break;
            default:
                calculator.handleSpecialAction(activeAction);
                break;
        }
        // Auto reset shift after one action
        if (calculator.shiftActive && action !== 'shift') {
            calculator.shiftActive = false;
            shiftBtn.classList.remove('active-shift');
            document.querySelectorAll('.sci-btn[data-shift]').forEach(btn => {
                if (btn.dataset.originalText) btn.innerText = btn.dataset.originalText;
            });
        }
    });
});

document.querySelector('[data-action="calculate"]').addEventListener('click', () => calculator.calculate());
document.querySelector('[data-action="clear"]').addEventListener('click', () => calculator.clear());
document.querySelector('[data-action="delete"]').addEventListener('click', () => calculator.delete());

// Theme, Mode & History UI Toggles
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
});

const modeToggle = document.getElementById('mode-toggle');
const scientificPanel = document.getElementById('scientific-panel');
modeToggle.addEventListener('click', () => {
    scientificPanel.classList.toggle('hidden');
});

const historyToggle = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
historyToggle.addEventListener('click', () => {
    historyPanel.classList.toggle('hidden');
});

document.getElementById('clear-history').addEventListener('click', () => {
    calculator.clearHistory();
});

// PWA Install Prompt
let deferredPrompt;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
        installBtn.classList.add('hidden');
    }
    deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
    installBtn.classList.add('hidden');
    deferredPrompt = null;
});
