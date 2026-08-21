const BOARD_SIZE = 10;
const MINE_COUNT = 10;

let board = [];
let gameOver = false;
let flagsPlaced = 0;
let revealedCount = 0;

// DOM elements
const boardElement = document.getElementById('board');
const mineCountElement = document.getElementById('mine-count');
const flagCountElement = document.getElementById('flag-count');
const gameStatusElement = document.getElementById('game-status');
const newGameBtn = document.getElementById('new-game-btn');

// Initialize the game
function initGame() {
    board = [];
    gameOver = false;
    flagsPlaced = 0;
    revealedCount = 0;
    
    // Create empty board
    for (let i = 0; i < BOARD_SIZE; i++) {
        board[i] = [];
        for (let j = 0; j < BOARD_SIZE; j++) {
            board[i][j] = {
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0
            };
        }
    }
    
    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < MINE_COUNT) {
        const row = Math.floor(Math.random() * BOARD_SIZE);
        const col = Math.floor(Math.random() * BOARD_SIZE);
        
        if (!board[row][col].isMine) {
            board[row][col].isMine = true;
            minesPlaced++;
        }
    }
    
    // Calculate neighbor mines for each cell
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j].isMine) {
                board[i][j].neighborMines = countNeighborMines(i, j);
            }
        }
    }
    
    renderBoard();
    updateInfo();
}

// Count neighboring mines for a cell
function countNeighborMines(row, col) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const newRow = row + i;
            const newCol = col + j;
            
            if (newRow >= 0 && newRow < BOARD_SIZE && 
                newCol >= 0 && newCol < BOARD_SIZE && 
                board[newRow][newCol].isMine) {
                count++;
            }
        }
    }
    return count;
}

// Render the board
function renderBoard() {
    boardElement.innerHTML = '';
    
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            
            const cellData = board[i][j];
            
            if (cellData.isRevealed) {
                cell.classList.add('revealed');
                if (cellData.isMine) {
                    cell.classList.add('mine');
                    cell.textContent = '💣';
                } else if (cellData.neighborMines > 0) {
                    cell.textContent = cellData.neighborMines;
                    cell.dataset.number = cellData.neighborMines;
                }
            } else if (cellData.isFlagged) {
                cell.classList.add('flagged');
                cell.textContent = '🚩';
            }
            
            cell.addEventListener('click', handleClick);
            cell.addEventListener('contextmenu', handleRightClick);
            
            boardElement.appendChild(cell);
        }
    }
}

// Handle left click
function handleClick(e) {
    if (gameOver) return;
    
    const row = parseInt(e.target.dataset.row);
    const col = parseInt(e.target.dataset.col);
    const cellData = board[row][col];
    
    if (cellData.isRevealed || cellData.isFlagged) return;
    
    if (cellData.isMine) {
        // Game over - hit a mine
        revealAllMines();
        gameOver = true;
        gameStatusElement.textContent = 'Game Over!';
        gameStatusElement.style.color = 'red';
    } else {
        // Reveal cell
        revealCell(row, col);
        checkWin();
    }
    
    renderBoard();
}

// Handle right click (flag)
function handleRightClick(e) {
    e.preventDefault();
    if (gameOver) return;
    
    const row = parseInt(e.target.dataset.row);
    const col = parseInt(e.target.dataset.col);
    const cellData = board[row][col];
    
    if (cellData.isRevealed) return;
    
    cellData.isFlagged = !cellData.isFlagged;
    flagsPlaced += cellData.isFlagged ? 1 : -1;
    
    renderBoard();
    updateInfo();
}

// Reveal a cell and its neighbors if applicable
function revealCell(row, col) {
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;
    
    const cellData = board[row][col];
    
    if (cellData.isRevealed || cellData.isFlagged) return;
    
    cellData.isRevealed = true;
    revealedCount++;
    
    // If no neighboring mines, reveal neighbors recursively
    if (cellData.neighborMines === 0) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i !== 0 || j !== 0) {
                    revealCell(row + i, col + j);
                }
            }
        }
    }
}

// Reveal all mines (game over)
function revealAllMines() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j].isMine) {
                board[i][j].isRevealed = true;
            }
        }
    }
}

// Check if player has won
function checkWin() {
    const totalCells = BOARD_SIZE * BOARD_SIZE;
    const nonMineCells = totalCells - MINE_COUNT;
    
    if (revealedCount === nonMineCells) {
        gameOver = true;
        gameStatusElement.textContent = 'You Win!';
        gameStatusElement.style.color = 'green';
    }
}

// Update info display
function updateInfo() {
    mineCountElement.textContent = MINE_COUNT;
    flagCountElement.textContent = flagsPlaced;
}

// New game button
newGameBtn.addEventListener('click', () => {
    gameStatusElement.textContent = 'Playing';
    gameStatusElement.style.color = 'black';
    initGame();
});

// Start the game
initGame();
