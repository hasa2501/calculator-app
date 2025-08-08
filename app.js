let display = document.getElementById('display');
let currentInput = '0';
let shouldResetDisplay = false;
let lastOperation = null;

function updateDisplay() {
    display.textContent = currentInput;
    display.classList.remove('error');
}

function clearDisplay() {
    currentInput = '0';
    shouldResetDisplay = false;
    updateDisplay();
}

function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function appendToDisplay(value) {
    if (shouldResetDisplay) {
        // If we just calculated and user presses a number or decimal, start fresh
        if (value >= '0' && value <= '9' || value === '.') {
            currentInput = '';
        }
        shouldResetDisplay = false;
    }

    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else {
        // Prevent multiple decimal points in current number
        const operators = ['+', '-', '*', '/'];
        const parts = currentInput.split(/[\+\-\*\/]/);
        const currentNumber = parts[parts.length - 1];
        
        if (value === '.' && currentNumber.includes('.')) {
            return;
        }
        
        // Prevent multiple operators
        const lastChar = currentInput.slice(-1);
        if (operators.includes(value) && operators.includes(lastChar)) {
            currentInput = currentInput.slice(0, -1) + value;
        } else {
            currentInput += value;
        }
    }
    updateDisplay();
}

function calculate() {
    try {
        // Replace × with * for evaluation
        let expression = currentInput.replace(/×/g, '*');
        
        // Evaluate the expression safely
        let result = Function('"use strict"; return (' + expression + ')')();
        
        // Handle division by zero and other edge cases
        if (!isFinite(result)) {
            throw new Error('Invalid calculation');
        }
        
        // Round to avoid floating point precision issues
        result = Math.round(result * 1000000000) / 1000000000;
        
        currentInput = result.toString();
        shouldResetDisplay = true;
        updateDisplay();
    } catch (error) {
        display.textContent = 'Error';
        display.classList.add('error');
        currentInput = '0';
        shouldResetDisplay = true;
    }
}

// Keyboard support
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    // Find button with matching data-key
    const button = document.querySelector(`[data-key="${key}"]`);
    if (button) {
        button.classList.add('pressed');
        button.click();
        setTimeout(() => button.classList.remove('pressed'), 100);
    }
    
    // Special cases for keyboard input
    if (key >= '0' && key <= '9') {
        appendToDisplay(key);
    } else if (key === '.') {
        appendToDisplay('.');
    } else if (['+', '-'].includes(key)) {
        appendToDisplay(key);
    } else if (key === '*') {
        appendToDisplay('*');
    } else if (key === '/') {
        event.preventDefault(); // Prevent browser search
        appendToDisplay('/');
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Escape') {
        clearDisplay();
    } else if (key === 'Backspace') {
        event.preventDefault();
        deleteLast();
    }
});

// Button press animation
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function() {
        this.classList.add('pressed');
        setTimeout(() => this.classList.remove('pressed'), 100);
    });
});

// Initialize display when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    updateDisplay();
});