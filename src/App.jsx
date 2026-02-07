import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import './App.css'

import photoX from './assets/player1.jpg' 
import photoO from './assets/player2.jpg'

const TIME_LIMIT = 12;

export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState({ ishu: 0, asha: 0 });
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [taunt, setTaunt] = useState("Let's Go!");
  const timerRef = useRef(null);

  const winnerData = calculateWinner(squares);
  const winnerValue = winnerData?.winner;
  const winnerLine = winnerData?.line || [];
  const isDraw = !winnerValue && squares.every((sq) => sq !== null);

  // Funny Taunts Array
  const funnyMessages = [
    "Soch lo pehle...", "Galat move mat dena!", "Arre tension kyun?", 
    "Time khatam ho raha!", "Aasan hai kya?", "Kya baat hai!", "Oh ho!"
  ];

  useEffect(() => {
    if (winnerValue || isDraw) {
      clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setXIsNext((curr) => !curr); 
          return TIME_LIMIT;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [xIsNext, winnerValue, isDraw]);

  useEffect(() => {
    if (winnerValue) {
      const winnerName = winnerValue === 'X' ? 'Ishu' : 'Asha';
      setScores(p => ({ ...p, [winnerValue === 'X' ? 'ishu' : 'asha']: p[winnerValue === 'X' ? 'ishu' : 'asha'] + 1 }));
      setTaunt(`${winnerName} is the Champion! 😎`);
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
  }, [winnerValue]);

  function handleClick(i) {
    if (winnerValue || squares[i]) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
    setTimeLeft(TIME_LIMIT);
    
    // Pick a random funny message
    const randomMsg = funnyMessages[Math.floor(Math.random() * funnyMessages.length)];
    setTaunt(randomMsg);
  }

  function handleReset() {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setTimeLeft(TIME_LIMIT);
    setTaunt("Game On Again!");
  }

  return (
    <div className="game-container">
      <motion.h1 animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
        Ishu v/s Asha
      </motion.h1>
      
      <div className="scoreboard">
        <motion.div 
          animate={xIsNext && timeLeft <= 5 ? { x: [-2, 2, -2, 2] } : {}}
          className={`score-card ${xIsNext && !winnerValue ? 'active-turn' : ''}`}
        >
          <img src={photoX} className="score-thumb" alt="Ishu" />
          <p className="player-name">Ishu: {scores.ishu}</p>
        </motion.div>
        
        <div className="vs-circle">VS</div>
        
        <motion.div 
          animate={!xIsNext && timeLeft <= 5 ? { x: [-2, 2, -2, 2] } : {}}
          className={`score-card ${!xIsNext && !winnerValue ? 'active-turn' : ''}`}
        >
          <img src={photoO} className="score-thumb" alt="Asha" />
          <p className="player-name">Asha: {scores.asha}</p>
        </motion.div>
      </div>

      <div className="status-box">
        <p className="taunt-text">{taunt}</p>
        {!winnerValue && !isDraw && (
          <div className="timer-pill">
             {xIsNext ? "Ishu" : "Asha"} <span className={timeLeft <= 5 ? 'low-time' : ''}>{timeLeft}s</span>
          </div>
        )}
      </div>
      
      <div className="board">
        {squares.map((sq, i) => (
          <button 
            key={i} 
            className={`square ${winnerLine.includes(i) ? 'winner-bg' : ''}`} 
            onClick={() => handleClick(i)}
          >
            <AnimatePresence>
              {sq && (
                <motion.img 
                  initial={{ scale: 0, rotate: 180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  src={sq === 'X' ? photoX : photoO} 
                  className="cell-img" 
                />
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>

      <div className="button-group">
        <button className="btn reset" onClick={handleReset}>Phir Se</button>
        <button className="btn clear" onClick={() => {setScores({ishu:0, asha:0}); handleReset();}}>Clear</button>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (let [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}
