class Droll {
    constructor() {
        this.currentDice = 'd4';
        this.numDice = 1;
        this.modifier = 0;
        this.rollHistory = [];

        this.initializeElements();
        this.bindEvents();
        this.updateResultDetails(); // Detalhes iniciais
    }

    initializeElements() {
        this.diceSelector = document.getElementById('dice-selector');
        this.numDiceInput = document.getElementById('num-dice');
        this.modifierInput = document.getElementById('modifier');
        this.rollButton = document.getElementById('roll-button');
        this.resultElement = document.getElementById('result');
        this.resultDetailsElement = document.getElementById('result-details');
        this.historyElement = document.getElementById('history');
    }

    bindEvents() {
        // Seleção de dados
        this.diceSelector.addEventListener('click', (e) => {
            const option = e.target.closest('.dice-option');
            if (!option) return;
            this.selectDice(option.dataset.dice);
        });

        // Input de quantidade de dados
        this.numDiceInput.addEventListener('change', (e) => {
            let value = parseInt(e.target.value);
            if (isNaN(value) || value < 1) {
                value = 1;
            } else if (value > 10) {
                value = 10;
            }
            this.numDice = value;
            e.target.value = value;
            this.updateResultDetails();
        });

        // Input de modificador
        this.modifierInput.addEventListener('change', (e) => {
            let value = parseInt(e.target.value);
            if (isNaN(value)) {
                value = 0;
            }
            this.modifier = value;
            e.target.value = value;
            this.updateResultDetails();
        });

        // Botão de rolar
        this.rollButton.addEventListener('click', () => {
            this.rollDice();
        });

        // Tecla espaço
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.rollDice();
            }
        });
    }

    selectDice(diceType) {
        document.querySelectorAll('.dice-option').forEach(opt => {
            opt.classList.remove('active');
            opt.setAttribute('aria-checked', 'false');
        });

        const selectedOption = document.querySelector(`[data-dice="${diceType}"]`);
        if (selectedOption) {
            selectedOption.classList.add('active');
            selectedOption.setAttribute('aria-checked', 'true');
        }

        this.currentDice = diceType;
        this.updateResultDetails();
    }

    getMaxNumber() {
        switch (this.currentDice) {
            case 'd4': return 4;
            case 'd6': return 6;
            case 'd8': return 8;
            case 'd10': return 10;
            case 'd12': return 12;
            case 'd20': return 20;
            case 'd100': return 100;
            default: return 6;
        }
    }

    rollDice() {
        let individualRolls = [];
        let sumOfRolls = 0;
        const maxNumber = this.getMaxNumber();

        for (let i = 0; i < this.numDice; i++) {
            const roll = Math.floor(Math.random() * maxNumber) + 1;
            individualRolls.push(roll);
            sumOfRolls += roll;
        }

        const finalResult = sumOfRolls + this.modifier;

        this.showResult(finalResult, individualRolls, this.modifier);
        this.addToHistory(finalResult, individualRolls, this.modifier);
    }

    showResult(finalResult, individualRolls, modifier) {
        this.resultElement.textContent = finalResult;
        this.resultElement.classList.add('result-pop');
        this.updateResultDetails(individualRolls, modifier);

        setTimeout(() => {
            this.resultElement.classList.remove('result-pop');
        }, 500);
    }

    updateResultDetails(individualRolls = [], modifier = this.modifier) {
        let detailsText = `${this.numDice}${this.currentDice}`;
        if (modifier !== 0) {
            detailsText += (modifier > 0 ? ` + ${modifier}` : ` ${modifier}`);
        }

        if (individualRolls.length > 0) {
            detailsText += ` = ${individualRolls.reduce((a, b) => a + b, 0)}`;
            if (modifier !== 0) {
                detailsText += ` (${individualRolls.join('+')}${modifier > 0 ? '+' : ''}${modifier})`;
            } else {
                detailsText += ` (${individualRolls.join('+')})`;
            }
        }
        this.resultDetailsElement.textContent = detailsText;
    }

    addToHistory(finalResult, individualRolls, modifier) {
        const now = new Date();
        const historyItem = {
            dice: this.currentDice,
            numDice: this.numDice,
            modifier: modifier,
            individualRolls: individualRolls,
            finalResult: finalResult,
            time: now.toLocaleTimeString()
        };

        this.rollHistory.unshift(historyItem);
        if (this.rollHistory.length > 8) {
            this.rollHistory.pop();
        }

        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        this.historyElement.innerHTML = '';

        this.rollHistory.forEach((item) => {
            let rollDetails = `${item.numDice}${item.dice.toUpperCase()}`;
            if (item.modifier !== 0) {
                rollDetails += (item.modifier > 0 ? ` + ${item.modifier}` : ` ${item.modifier}`);
            }

            let individualRollsStr = item.individualRolls.join('+');
            if (item.individualRolls.length > 1 || item.modifier !== 0) {
                rollDetails += `: ${item.finalResult} (${individualRollsStr}`;
                if (item.modifier !== 0) {
                    rollDetails += (item.modifier > 0 ? `+${item.modifier}` : `${item.modifier}`);
                }
                rollDetails += `)`;
            } else {
                rollDetails += `: ${item.finalResult}`;
            }

            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <span class="history-roll">${rollDetails}</span> 
                <span class="history-time">${item.time}</span>
            `;
            this.historyElement.appendChild(historyItem);
        });
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    const droll = new Droll();
    window.droll = droll;
    console.log('Droll inicializado sem roleta!');
});
