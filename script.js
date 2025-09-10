const statusDisplay = document.getElementById('status');
const cells = document.querySelectorAll('.cell');
const resetButton = document.getElementById('reset-button');
const roleSelection = document.getElementById('role-selection');
const gameBoardContainer = document.getElementById('game-board-container');
const chooseXButton = document.getElementById('choose-x');
const chooseOButton = document.getElementById('choose-o');

let gameActive = false;
let humanPlayer = '';
let computerPlayer = '';
let currentPlayer = '';
let gameState = ['', '', '', '', '', '', '', '', ''];

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

const winningMessage = () => `Pemain ${currentPlayer} Menang!`;
const drawMessage = () => `Permainan Seri!`;
const currentPlayerTurn = () => `Giliran: ${currentPlayer}`;
const computerThinkingMessage = () => `Komputer berpikir...`;

function handleStatusDisplay(message) {
    statusDisplay.innerHTML = message;
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        handleStatusDisplay(winningMessage());
        gameActive = false;
        return;
    }

    let roundDraw = !gameState.includes('');
    if (roundDraw) {
        handleStatusDisplay(drawMessage());
        gameActive = false;
        return;
    }

    handlePlayerChange();
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    handleStatusDisplay(currentPlayerTurn());
    if (currentPlayer === computerPlayer && gameActive) {
        setTimeout(handleComputerMove, 1000);
    }
}

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== '' || !gameActive || currentPlayer !== humanPlayer) {
        return;
    }

    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
    clickedCell.innerHTML = currentPlayer;
    
    handleResultValidation();
}

function handleComputerMove() {
    handleStatusDisplay(computerThinkingMessage());
    let computerMove = -1;
    const opponent = humanPlayer;
    const ai = computerPlayer;

    // Logika AI: Cek apakah AI bisa menang atau harus memblokir pemain
    const checkWinOrBlock = (player) => {
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (gameState[a] === player && gameState[b] === player && gameState[c] === '') return c;
            if (gameState[a] === player && gameState[c] === player && gameState[b] === '') return b;
            if (gameState[b] === player && gameState[c] === player && gameState[a] === '') return a;
        }
        return -1;
    };

    // 1. Cek apakah AI bisa menang
    computerMove = checkWinOrBlock(ai);
    
    // 2. Jika tidak, blokir pemain
    if (computerMove === -1) {
        computerMove = checkWinOrBlock(opponent);
    }

    // 3. Jika tidak ada yang perlu diblokir, pilih sel strategis
    if (computerMove === -1) {
        // Pilih tengah jika kosong
        if (gameState[4] === '') {
            computerMove = 4;
        }
    }
    if (computerMove === -1) {
        // Pilih sudut jika kosong
        const corners = [0, 2, 6, 8];
        const emptyCorners = corners.filter(index => gameState[index] === '');
        if (emptyCorners.length > 0) {
            computerMove = emptyCorners[Math.floor(Math.random() * emptyCorners.length)];
        }
    }

    // 4. Pilih sel acak jika tidak ada pilihan strategis
    if (computerMove === -1) {
        let emptyCells = [];
        for (let i = 0; i < gameState.length; i++) {
            if (gameState[i] === '') {
                emptyCells.push(i);
            }
        }
        if (emptyCells.length > 0) {
            computerMove = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
    }

    if (computerMove !== -1) {
        const cell = cells[computerMove];
        gameState[computerMove] = currentPlayer;
        cell.classList.add(currentPlayer.toLowerCase());
        cell.innerHTML = currentPlayer;
        handleResultValidation();
    }
}

function handleRestartGame() {
    gameActive = true;
    gameState = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = humanPlayer;
    handleStatusDisplay(currentPlayerTurn());
    cells.forEach(cell => {
        cell.innerHTML = '';
        cell.classList.remove('x', 'o');
    });
    
    if (currentPlayer === computerPlayer) {
         setTimeout(handleComputerMove, 1000);
    }
}

function handleRoleSelection(role) {
    humanPlayer = role;
    computerPlayer = (role === 'X' ? 'O' : 'X');
    roleSelection.classList.add('hidden');
    gameBoardContainer.classList.remove('hidden');
    handleRestartGame();
}

chooseXButton.addEventListener('click', () => handleRoleSelection('X'));
chooseOButton.addEventListener('click', () => handleRoleSelection('O'));
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetButton.addEventListener('click', handleRestartGame);
