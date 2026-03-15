import React from 'react';

interface ScoreEntry {
  date: string;
  score: string;
  time: string;
}

const previousScores: ScoreEntry[] = [
  { date: '14/Mar', score: '5', time: '1.8 min' },
  { date: '13/Mar', score: '4', time: '2.3 min' },
  { date: '12/Mar', score: 'X', time: 'X' },
  { date: '11/Mar', score: '3', time: '3.1 min' },
  { date: '10/Mar', score: '5', time: '2.1 min' },
];

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        {/* Start Button */}
        <div className="mb-12 flex justify-center">
          <button className="bg-green-500 hover:bg-green-600 text-white px-16 py-4 rounded-lg text-xl transition-colors shadow-sm">
            Start
          </button>
        </div>

        {/* Previous Scores Section */}
        <div>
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
      </div>
    </div>
  );
}