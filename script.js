// Gameboard Module
const Gameboard = (() => {
    let board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => board;

    const placeMarker = (index, marker) => {
        if (index >= 0 && index < 9 && board[index] === "") {
            board[index] = marker;
            return true;
        }
        return false;
    };

    const resetBoard = () => {
        board = ["", "", "", "", "", "", "", "", ""];
    };

    return { getBoard, placeMarker, resetBoard };
})();

// Player Factory
const Player = (name, marker) => {
    return { name, marker };
};

// GameController Module
const GameController = (() => {
    let players = [];
    let activePlayerIndex = 0;
    let gameOver = false;

    const startGame = (player1Name, player2Name) => {
        players = [
            Player(player1Name, "X"),
            Player(player2Name, "O")
        ];
        activePlayerIndex = 0;
        gameOver = false;
        Gameboard.resetBoard();
        printNewRound();
    };

    const switchPlayerTurn = () => {
        activePlayerIndex = activePlayerIndex === 0 ? 1 : 0;
    };

    const getActivePlayer = () => players[activePlayerIndex];

    const printNewRound = () => {
        console.log(`${getActivePlayer().name}'s turn.`);
    };

    const checkWinner = (board) => {
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        for (let condition of winConditions) {
            const [a, b, c] = condition;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }

        if (!board.includes("")) {
            return "Tie";
        }

        return null;
    };

    const playRound = (index) => {
        if (gameOver) {
            console.log("Game over. Please restart.");
            return;
        }

        const successfulMove = Gameboard.placeMarker(index, getActivePlayer().marker);

        if (successfulMove) {
            console.log(`${getActivePlayer().name} played position ${index}`);

            const winner = checkWinner(Gameboard.getBoard());

            if (winner) {
                gameOver = true;
                const winnerName = winner === "Tie" ? "Tie" : players.find(p => p.marker === winner).name;
                DisplayController.setResult(winnerName === "Tie" ? "It's a tie!" : `${winnerName} wins!`);
            } else {
                switchPlayerTurn();
                printNewRound();
                DisplayController.setResult(`${getActivePlayer().name}'s turn`);
            }
        }
    };

    return { startGame, playRound, getActivePlayer, getGameOver: () => gameOver };
})();

// DisplayController Module
const DisplayController = (() => {
    const gameboardDiv = document.getElementById("gameboard");
    const resultDiv = document.getElementById("results");
    const restartBtn = document.getElementById("restart-btn");
    const dialog = document.getElementById("start-dialog");
    const startBtn = document.getElementById("start-game-btn");

    const renderBoard = () => {
        gameboardDiv.innerHTML = "";
        const board = Gameboard.getBoard();

        board.forEach((marker, index) => {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            cell.textContent = marker;
            cell.addEventListener("click", () => {
                if (!GameController.getGameOver() && marker === "") {
                    GameController.playRound(index);
                    renderBoard();
                }
            });
            gameboardDiv.appendChild(cell);
        });
    };

    const setResult = (message) => {
        resultDiv.textContent = message;
        restartBtn.hidden = false;
    };

    const bindEvents = () => {
        startBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const player1 = document.getElementById("player1").value || "Player 1";
            const player2 = document.getElementById("player2").value || "Player 2";
            GameController.startGame(player1, player2);
            dialog.close();
            renderBoard();
            resultDiv.textContent = `${GameController.getActivePlayer().name}'s turn`;
        });

        restartBtn.addEventListener("click", () => {
            dialog.showModal();
            resultDiv.textContent = "";
            restartBtn.hidden = true;
            Gameboard.resetBoard();
            renderBoard();
        });
    };

    return { renderBoard, setResult, bindEvents };
})();

DisplayController.bindEvents();
// // Show dialog on load
// document.getElementById("start-dialog").showModal();
