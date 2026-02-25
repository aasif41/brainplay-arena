// src/utils/SudokuLogic.js
import _ from 'lodash';

// Check karein ki kya number Sudoku ke rules follow kar raha hai
export const isValid = (board, row, col, num) => {
  if (num < 1 || num > 9) return false; // Sirf 1-9 allowed

  for (let x = 0; x < 9; x++) {
    // Row aur Column check karein
    if ((board[row][x] === num && x !== col) || (board[x][col] === num && x !== row)) {
      return false;
    }
  }

  // 3x3 Box check karein
  let startRow = row - (row % 3), startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i + startRow][j + startCol] === num && (i + startRow !== row || j + startCol !== col)) {
        return false;
      }
    }
  }
  return true;
};

// Sudoku solver (Board generate karne ke liye)
const solveSudoku = (board) => {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        let nums = _.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (let num of nums) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

export const generateSudoku = (difficulty) => {
  let board = Array.from({ length: 9 }, () => Array(9).fill(0));
  solveSudoku(board);
  let solved = board.map(row => [...row]);
  
  let attempts = { 'Basic': 30, 'Advanced': 45, 'Pro': 55 }[difficulty];
  while (attempts > 0) {
    let row = Math.floor(Math.random() * 9);
    let col = Math.floor(Math.random() * 9);
    if (board[row][col] !== 0) {
      board[row][col] = 0;
      attempts--;
    }
  }
  return { startingBoard: board, solvedBoard: solved };
};