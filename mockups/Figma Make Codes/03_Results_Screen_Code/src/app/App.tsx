import React from 'react';

interface ScoreEntry {
  date: string;
  score: string;
  time: string;
}

interface Problem {
  num1: number;
  num2: number;
}

const previousScores: ScoreEntry[] = [
  { date: '15/Mar', score: '4', time: '3.2 min' },
  { date: '14/Mar', score: '5', time: '1.8 min' },
  { date: '13/Mar', score: '4', time: '2.3 min' },
  { date: '12/Mar', score: 'X', time: 'X' },
  { date: '11/Mar', score: '3', time: '3.1 min' },
];

const quizProblems: Problem[] = [
  { num1: 482, num2: 917 },
  { num1: 635, num2: 284 },
  { num1: 791, num2: 453 },
  { num1: 328, num2: 569 },
  { num1: 874, num2: 192 },
];

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        {/* Today's Result */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8 text-center">
          <div className="mb-4">
            <p className="text-5xl text-green-500 mb-2">4/5</p>
            <p className="text-gray-700">Score</p>
          </div>
          <div>
            <p className="text-2xl text-gray-900 mb-1">3.2 minutes</p>
            <p className="text-gray-700">Time</p>
          </div>
        </div>

        {/* Previous Scores Section */}
        <div className="mb-8">
          <h2 className="text-gray-700 mb-4">Previous scores</h2>
          
          {/* Scores Table */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-sm text-gray-700">Date</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-700">Score</th>
                  <th className="px-4 py-3 text-left text-sm text-gray-700">Time Taken</th>
                </tr>
              </thead>
              <tbody>
                {previousScores.map((entry, index) => (
                  <tr
                    key={index}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                  >
                    <td className="px-4 py-3 text-sm text-gray-900">{entry.date}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{entry.score}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{entry.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Next Puzzle Banner */}
        <div className="text-center">
          <p className="text-gray-700 text-lg">
            Next quiz available tomorrow at 12pm
          </p>
        </div>
      </div>
    </div>
  );
}