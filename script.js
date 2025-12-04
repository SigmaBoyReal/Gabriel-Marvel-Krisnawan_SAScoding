// --- Seleksi Elemen DOM ---
const homeScreen = document.getElementById('home-screen');
const gameScreen = document.getElementById('game-screen');
const pvpBtn = document.getElementById('pvpBtn');
const pvcBtn = document.getElementById('pvcBtn');
const backHomeBtn = document.getElementById('backHomeBtn');

const statusDisplay = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const cells = document.querySelectorAll('.cell');
const strike = document.getElementById('strike');

// --- Variabel Game ---
let gameActive = true;
let currentPlayer = "X";
let gameState = ["", "", "", "", "", "", "", "", ""];
let vsComputerMode = false;

// --- Fungsi Navigasi Layar ---
function startGame(isComputerMode) {
    vsComputerMode = isComputerMode;
    homeScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    handleRestartGame(); 
}

function showHomeScreen() {
    gameScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
}

// --- Logika Pesan Game ---
const winningMessage = () => `🎉 Pemain ${currentPlayer} Menang!`;
const drawMessage = () => `Game Seri! 🤝`;
const currentPlayerTurn = () => `Giliran: ${currentPlayer}`;

statusDisplay.innerHTML = currentPlayerTurn();

// Kombinasi Kemenangan
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Baris
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Kolom
    [0, 4, 8], [2, 4, 6]             // Diagonal
];

// --- Core Game Functions ---

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusDisplay.innerHTML = currentPlayerTurn();

    // Trigger AI jika mode lawan komputer
    if (vsComputerMode && currentPlayer === "O" && gameActive) {
        setTimeout(makeComputerMove, 500); // Delay biar terasa natural
    }
}

// --- LOGIKA AI (DENGAN KESALAHAN/HUMAN ERROR) ---
function makeComputerMove() {
    if (!gameActive) return;

    let moveIndex = null;

    // --- PENGATURAN TINGKAT KECERDASAN ---
    // 0.1 = Bodoh sekali (10% pintar)
    // 0.7 = Lumayan pintar (70% pintar) -> Rekomendasi
    // 1.0 = Tidak terkalahkan (100% pintar)
    const difficultyLevel = 0.75; 
    
    // Kita "lempar dadu" (0.0 sampai 1.0)
    // Jika hasilnya kurang dari 0.75, komputer akan berpikir "Pintar"
    // Jika lebih, komputer akan "Ceroboh" (langsung loncat ke random)
    const isThinkingSmart = Math.random() < difficultyLevel;

    if (isThinkingSmart) {
        // === MODE PINTAR ===
        
        // 1. Coba Menang ("O")
        moveIndex = findBestMove("O");

        // 2. Blokir Lawan ("X")
        if (moveIndex === null) {
            moveIndex = findBestMove("X");
        }

        // 3. Ambil Tengah (Strategis)
        if (moveIndex === null && gameState[4] === "") {
            moveIndex = 4;
        }
    } else {
        // === MODE CEROBOH ===
        // Komputer sengaja melewatkan langkah menang/blokir
        // Ini mensimulasikan "Manusia yang tidak melihat peluang"
        console.log("Ups! Komputer membuat kesalahan...");
    }

    // 4. MODE ACAK (Fallback)
    // Dijalankan jika:
    // a. Mode Pintar tidak menemukan langkah krusial.
    // b. Komputer sedang dalam mode Ceroboh.
    if (moveIndex === null) {
        let availableIndices = [];
        gameState.forEach((cell, index) => {
            if (cell === "") availableIndices.push(index);
        });

        if (availableIndices.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableIndices.length);
            moveIndex = availableIndices[randomIndex];
        }
    }

    // Eksekusi Langkah
    if (moveIndex !== null) {
        const cellElement = document.querySelector(`[data-cell-index='${moveIndex}']`);
        handleCellPlayed(cellElement, moveIndex);
        handleResultValidation();
    }
}

// Fungsi Pembantu: Mencari celah kemenangan atau bahaya
function findBestMove(playerSymbol) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const valA = gameState[a];
        const valB = gameState[b];
        const valC = gameState[c];

        // Logika: Jika 2 kotak terisi simbol sama, dan 1 kotak masih kosong ("") -> Ambil kotak itu!
        
        // Cek pola: X X _
        if (valA === playerSymbol && valB === playerSymbol && valC === "") return c;
        // Cek pola: X _ X
        if (valA === playerSymbol && valC === playerSymbol && valB === "") return b;
        // Cek pola: _ X X
        if (valB === playerSymbol && valC === playerSymbol && valA === "") return a;
    }
    return null; // Tidak ditemukan langkah kritis
}

function handleResultValidation() {
    let roundWon = false;
    let winningConditionIndex = -1;

    for (let i = 0; i <= 7; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        
        if (a === '' || b === '' || c === '') continue;
        if (a === b && b === c) {
            roundWon = true;
            winningConditionIndex = i;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerHTML = winningMessage();
        gameActive = false;
        drawStrike(winningConditionIndex);
        return;
    }

    let roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusDisplay.innerHTML = drawMessage();
        gameActive = false;
        return;
    }

    handlePlayerChange();
}

function drawStrike(index) {
    strike.className = 'strike';
    if (index === 0) strike.classList.add('strike-row-1');
    else if (index === 1) strike.classList.add('strike-row-2');
    else if (index === 2) strike.classList.add('strike-row-3');
    else if (index === 3) strike.classList.add('strike-col-1');
    else if (index === 4) strike.classList.add('strike-col-2');
    else if (index === 5) strike.classList.add('strike-col-3');
    else if (index === 6) strike.classList.add('strike-diag-1');
    else if (index === 7) strike.classList.add('strike-diag-2');

    setTimeout(() => {
        if (index >= 6) strike.classList.add('active-diagonal');
        else if (index >= 3 && index <= 5) strike.classList.add('active'); // Kolom
        else strike.classList.add('active'); // Baris
    }, 10);
}

function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-cell-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive) return;
    if (vsComputerMode && currentPlayer === "O") return;

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
}

function handleRestartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    statusDisplay.innerHTML = currentPlayerTurn();
    
    cells.forEach(cell => {
        cell.innerHTML = "";
        cell.classList.remove('x');
        cell.classList.remove('o');
    });
    strike.className = 'strike';
}

// --- Event Listeners ---
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', handleRestartGame);
backHomeBtn.addEventListener('click', showHomeScreen);
pvpBtn.addEventListener('click', () => startGame(false));
pvcBtn.addEventListener('click', () => startGame(true));