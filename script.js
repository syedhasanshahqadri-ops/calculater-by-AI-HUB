class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
        this.history = JSON.parse(localStorage.getItem('calc_history')) || [];
        this.updateHistoryDisplay();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.unaryOperation = undefined;
        this.resetScreen = false;
    }

    delete() {
        if (this.resetScreen) return;
        if (this.currentOperand === '0' || this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.resetScreen) {
            this.currentOperand = '';
            this.resetScreen = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = `${this.currentOperand} ${this.getSymbol(operation)}`;
        this.currentOperand = '';
    }

    getSymbol(op) {
        switch(op) {
            case 'add': return '+';
            case 'subtract': return '-';
            case 'multiply': return '×';
            case 'divide': return '÷';
            case 'pow': return '^';
            default: return '';
        }
    }

    compute() {
        let computation;

        if (this.unaryOperation) {
            const current = parseFloat(this.currentOperand);
            if (isNaN(current)) return;
            computation = this.calculateUnary(this.unaryOperation, current);
            if (computation === null) return;

            const record = `${this.unaryOperation}(${current}) = ${computation}`;
            this.history.unshift(record);
            if (this.history.length > 10) this.history.pop();
            localStorage.setItem('calc_history', JSON.stringify(this.history));
            this.updateHistoryDisplay();

            this.currentOperand = computation.toString();
            this.previousOperand = '';
            this.unaryOperation = undefined;
            this.resetScreen = true;
            return;
        }

        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case 'add':
                computation = prev + current;
                break;
            case 'subtract':
                computation = prev - current;
                break;
            case 'multiply':
                computation = prev * current;
                break;
            case 'divide':
                if (current === 0) {
                    alert("Cannot divide by zero");
                    this.clear();
                    return;
                }
                computation = prev / current;
                break;
            case 'pow':
                computation = Math.pow(prev, current);
                break;
            default:
                return;
        }

        const historyRecord = `${this.previousOperand} ${current} = ${computation}`;
        this.history.unshift(historyRecord);
        if (this.history.length > 10) this.history.pop();
        localStorage.setItem('calc_history', JSON.stringify(this.history));
        this.updateHistoryDisplay();

        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.resetScreen = true;
    }

    handleScientific(action) {
        if (action === 'pi' || action === 'e') {
            const val = action === 'pi' ? Math.PI : Math.E;
            this.currentOperand = val.toString();
            return;
        }

        let current = parseFloat(this.currentOperand);
        if (isNaN(current) || this.currentOperand === '0') {
            this.unaryOperation = action;
            this.currentOperand = '';
            return;
        }

        let computation = this.calculateUnary(action, current);
        if (computation === null) return;

        const record = `${action}(${current}) = ${computation}`;
        this.history.unshift(record);
        if (this.history.length > 10) this.history.pop();
        localStorage.setItem('calc_history', JSON.stringify(this.history));
        this.updateHistoryDisplay();

        this.currentOperand = computation.toString();
        this.resetScreen = true;
    }

    calculateUnary(action, current) {
        switch(action) {
            case 'sin':
                return Math.sin(current * (Math.PI / 180));
            case 'cos':
                return Math.cos(current * (Math.PI / 180));
            case 'tan':
                return Math.tan(current * (Math.PI / 180));
            case 'sqrt':
                if (current < 0) { alert("Invalid input"); return null; }
                return Math.sqrt(current);
            case 'square':
                return Math.pow(current, 2);
            case 'log':
                if (current <= 0) { alert("Invalid input"); return null; }
                return Math.log10(current);
            case 'ln':
                if (current <= 0) { alert("Invalid input"); return null; }
                return Math.log(current);
            default:
                return null;
        }
    }

    percent() {
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (current / 100).toString();
    }

    updateDisplay() {
        this.currentOperandElement.innerText = this.currentOperand;
        if (this.unaryOperation) {
            this.previousOperandElement.innerText = `${this.unaryOperation}(`;
        } else {
            this.previousOperandElement.innerText = this.previousOperand;
        }
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        this.history.forEach(item => {
            const div = document.createElement('div');
            div.classList.add('history-item');
            div.innerText = item;
            historyList.appendChild(div);
        });
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('calc_history');
        this.updateHistoryDisplay();
    }
}

const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);

document.querySelectorAll('.number').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.getAttribute('data-number'));
        calculator.updateDisplay();
    });
});

document.querySelectorAll('.operator').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.getAttribute('data-action'));
        calculator.updateDisplay();
    });
});

document.querySelector('[data-action="calculate"]').addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

document.querySelector('[data-action="clear"]').addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

document.querySelector('[data-action="delete"]').addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

document.querySelector('[data-action="percent"]').addEventListener('click', () => {
    calculator.percent();
    calculator.updateDisplay();
});

document.querySelectorAll('.sci-btn').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.getAttribute('data-action');
        if(action === 'pow') {
            calculator.chooseOperation('pow');
        } else {
            calculator.handleScientific(action);
        }
        calculator.updateDisplay();
    });
});

const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (currentTheme === 'dark') {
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

// PWA Install Prompt Logic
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