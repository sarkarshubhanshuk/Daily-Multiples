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
  { date: '14/Mar', score: '5', time: '1.8 min' },
  { date: '13/Mar', score: '4', time: '2.3 min' },
  { date: '12/Mar', score: 'X', time: 'X' },
  { date: '11/Mar', score: '3', time: '3.1 min' },
  { date: '10/Mar', score: '5', time: '2.1 min' },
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

        {/* Quiz Problems */}
        <div className="space-y-6 mb-12">
          {quizProblems.map((problem, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="flex-1">
                <p className="text-2xl text-gray-900">
                  {problem.num1} × {problem.num2}
                </p>
              </div>
              <input
                type="text"
                inputMode="numeric"
                placeholder=""
                maxLength={6}
                className="w-32 px-4 py-3 text-xl text-gray-900 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500 bg-white"
              />
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button className="bg-green-500 hover:bg-green-600 text-white px-16 py-4 rounded-lg text-xl transition-colors shadow-sm">
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}