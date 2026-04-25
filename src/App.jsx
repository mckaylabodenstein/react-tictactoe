import { useReducer, useState } from "react";

const initialState = {
  history: [Array(9).fill(null)],
  currentMove: 0,
  currentPlayer: "X",
  winner: null,
  draw: false,
  winningLine: [],
};

function calculateWinner(board) {
  const winningCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of winningCombos) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line: [a, b, c],
      };
    }
  }

  return {
    winner: null,
    line: [],
  };
}

function gameReducer(state, action) {
  switch (action.type) {
    case "MAKE_MOVE": {
      const index = action.payload;
      const currentBoard = state.history[state.currentMove];

      if (currentBoard[index] || state.winner || state.draw) {
        return state;
      }

      const newBoard = [...currentBoard];
      newBoard[index] = state.currentPlayer;

      const trimmedHistory = state.history.slice(0, state.currentMove + 1);
      const newHistory = [...trimmedHistory, newBoard];

      const result = calculateWinner(newBoard);
      const draw = !result.winner && newBoard.every((square) => square !== null);

      return {
        history: newHistory,
        currentMove: newHistory.length - 1,
        currentPlayer:
          result.winner || draw
            ? state.currentPlayer
            : state.currentPlayer === "X"
            ? "O"
            : "X",
        winner: result.winner,
        draw,
        winningLine: result.line,
      };
    }

    case "JUMP_TO_MOVE": {
      const moveIndex = action.payload;
      const selectedBoard = state.history[moveIndex];
      const result = calculateWinner(selectedBoard);
      const draw =
        !result.winner && selectedBoard.every((square) => square !== null);

      return {
        ...state,
        currentMove: moveIndex,
        currentPlayer: moveIndex % 2 === 0 ? "X" : "O",
        winner: result.winner,
        draw,
        winningLine: result.line,
      };
    }

    case "RESTART_GAME":
      return initialState;

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [hoveredSquare, setHoveredSquare] = useState(null);
  const [theme, setTheme] = useState("classic");
  const [symbolSet, setSymbolSet] = useState("classic");

  const currentBoard = state.history[state.currentMove];
  const isGameOver = state.winner || state.draw;

  const themeStyles = {
    classic: {
      pageBackground: "#ececec",
      cardBackground: "#ffffff",
      text: "#111111",
      buttonBackground: "#111111",
      buttonText: "#ffffff",
      boardBackground: "#ffffff",
      squareHover: "#f2f2f2",
      winBackground: "#e7f8ec",
      winBorder: "#28a745",
      statusBackground: "#e8f0ff",
      statusText: "#1f3c88",
      historyBackground: "#222222",
      historyActive: "#444444",
      selectBackground: "#ffffff",
      selectText: "#111111",
    },
    dark: {
      pageBackground: "#121212",
      cardBackground: "#1f1f1f",
      text: "#ffffff",
      buttonBackground: "#ffffff",
      buttonText: "#111111",
      boardBackground: "#2a2a2a",
      squareHover: "#3a3a3a",
      winBackground: "#244d2c",
      winBorder: "#4caf50",
      statusBackground: "#2f3b52",
      statusText: "#dfe9ff",
      historyBackground: "#333333",
      historyActive: "#555555",
      selectBackground: "#2a2a2a",
      selectText: "#ffffff",
    },
    bright: {
      pageBackground: "#fff4d6",
      cardBackground: "#ffffff",
      text: "#111111",
      buttonBackground: "#ff6b6b",
      buttonText: "#ffffff",
      boardBackground: "#ffffff",
      squareHover: "#ffe8a3",
      winBackground: "#d8f5c0",
      winBorder: "#51cf66",
      statusBackground: "#ffd6e7",
      statusText: "#a61e4d",
      historyBackground: "#845ef7",
      historyActive: "#5f3dc4",
      selectBackground: "#ffffff",
      selectText: "#111111",
    },
  };

  const symbolSets = {
    classic: { X: "X", O: "O" },
    shapes: { X: "▲", O: "●" },
    stars: { X: "★", O: "♥" },
    letters: { X: "A", O: "B" },
  };

  const currentTheme = themeStyles[theme];
  const currentSymbols = symbolSets[symbolSet];

  function displaySymbol(value) {
    if (!value) return "";
    return currentSymbols[value];
  }

  function handleClick(index) {
    dispatch({ type: "MAKE_MOVE", payload: index });
  }

  function handleRestart() {
    dispatch({ type: "RESTART_GAME" });
    setHoveredSquare(null);
  }

  function handleJumpToMove(moveIndex) {
    dispatch({ type: "JUMP_TO_MOVE", payload: moveIndex });
    setHoveredSquare(null);
  }

  let status = `Next Player: ${displaySymbol(state.currentPlayer)}`;
  let statusBackground = currentTheme.statusBackground;
  let statusColour = currentTheme.statusText;

  if (state.winner) {
    status = `Winner: ${displaySymbol(state.winner)}`;
  }

  if (state.draw) {
    status = "Draw!";
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: currentTheme.pageBackground,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: currentTheme.cardBackground,
          color: currentTheme.text,
          borderRadius: "22px",
          boxShadow: "0 14px 35px rgba(0,0,0,0.12)",
          padding: "28px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "18px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "2.5rem",
            textAlign: "center",
          }}
        >
          Tic Tac Toe
        </h1>

        <p
          style={{
            margin: 0,
            fontSize: "1.05rem",
            fontWeight: "bold",
            background: statusBackground,
            color: statusColour,
            padding: "10px 16px",
            borderRadius: "999px",
            textAlign: "center",
          }}
        >
          {status}
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid #ccc",
              fontSize: "0.95rem",
              background: currentTheme.selectBackground,
              color: currentTheme.selectText,
            }}
          >
            <option value="classic">Classic Theme</option>
            <option value="dark">Dark Theme</option>
            <option value="bright">Bright Theme</option>
          </select>

          <select
            value={symbolSet}
            onChange={(e) => setSymbolSet(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid #ccc",
              fontSize: "0.95rem",
              background: currentTheme.selectBackground,
              color: currentTheme.selectText,
            }}
          >
            <option value="classic">X / O</option>
            <option value="shapes">▲ / ●</option>
            <option value="stars">★ / ♥</option>
            <option value="letters">A / B</option>
          </select>
        </div>

        <button
          onClick={handleRestart}
          style={{
            padding: "10px 18px",
            fontSize: "1rem",
            fontWeight: "bold",
            border: "none",
            borderRadius: "10px",
            background: currentTheme.buttonBackground,
            color: currentTheme.buttonText,
            cursor: "pointer",
          }}
        >
          Restart Game
        </button>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 92px)",
            gap: "10px",
          }}
        >
          {currentBoard.map((square, index) => {
            const isWinningSquare = state.winningLine.includes(index);
            const isEmpty = square === null;
            const isHovered = hoveredSquare === index;

            return (
              <button
                key={index}
                onClick={() => handleClick(index)}
                onMouseEnter={() => setHoveredSquare(index)}
                onMouseLeave={() => setHoveredSquare(null)}
                disabled={!isEmpty || isGameOver}
                style={{
                  width: "92px",
                  height: "92px",
                  fontSize: "2rem",
                  fontWeight: "bold",
                  border: isWinningSquare
                    ? `2px solid ${currentTheme.winBorder}`
                    : "1px solid #d4d4d4",
                  borderRadius: "12px",
                  background: isWinningSquare
                    ? currentTheme.winBackground
                    : isEmpty && isHovered && !isGameOver
                    ? currentTheme.squareHover
                    : currentTheme.boardBackground,
                  color: currentTheme.text,
                  cursor: !isEmpty || isGameOver ? "not-allowed" : "pointer",
                  transition: "all 0.18s ease",
                }}
              >
                {displaySymbol(square)}
              </button>
            );
          })}
        </div>

        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            alignItems: "center",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Move History</h2>

          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {state.history.map((_, moveIndex) => (
              <button
                key={moveIndex}
                onClick={() => handleJumpToMove(moveIndex)}
                style={{
                  padding: "10px 14px",
                  border:
                    moveIndex === state.currentMove
                      ? "2px solid #111111"
                      : "none",
                  borderRadius: "10px",
                  background:
                    moveIndex === state.currentMove
                      ? currentTheme.historyActive
                      : currentTheme.historyBackground,
                  color: "#ffffff",
                  cursor: "pointer",
                  textAlign: "center",
                  fontSize: "0.95rem",
                  fontWeight:
                    moveIndex === state.currentMove ? "bold" : "normal",
                }}
              >
                {moveIndex === 0
                  ? "Go to game start"
                  : `Go to move #${moveIndex}`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}