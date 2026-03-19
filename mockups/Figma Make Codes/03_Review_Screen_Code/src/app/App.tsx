import React from 'react';
import { Check, X } from 'lucide-react';

interface Problem {
  num1: number;
  num2: number;
  correctAnswer: number;
}

interface GradedProblem extends Problem {
  userAnswer: string;
  isCorrect: boolean;
}

const quizProblems: GradedProblem[] = [
  { num1: 482, num2: 917, correctAnswer: 442094, userAnswer: '442094', isCorrect: true },
  { num1: 635, num2: 284, correctAnswer: 180340, userAnswer: '180340', isCorrect: true },
  { num1: 791, num2: 453, correctAnswer: 358323, userAnswer: '358320', isCorrect: false },
  { num1: 328, num2: 569, correctAnswer: 186632, userAnswer: '186632', isCorrect: true },
  { num1: 874, num2: 192, correctAnswer: 167808, userAnswer: '167800', isCorrect: false },
];

export default function App() {
  const formatTime = () => {
    return '00 hrs: 02 mins: 15 secs';
  };

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8 flex flex-col">
      <div className="max-w-md mx-auto w-full flex flex-col flex-1">
        {/* Header */}
        <header className="text-center mb-2">
          <h1 className="text-3xl tracking-tight text-gray-900">Daily Multiples</h1>
        </header>

        {/* Stopwatch */}
        <div className="text-center mb-8">
          <p className="text-lg text-gray-900">{formatTime()}</p>
        </div>

        {/* Problems */}
        <div className="flex-1 space-y-6 mb-8">
          {quizProblems.map((problem, index) => (
            <div key={index}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-lg text-gray-900">
                  {problem.num1} × {problem.num2} =
                </label>
                <div className="flex flex-col items-center">
                  <div className="relative flex items-center gap-2 mb-1">
                    <input
                      type="text"
                      value={problem.userAnswer}
                      readOnly
                      className={`w-32 px-3 py-2 rounded-md text-gray-900 text-lg ${
                        problem.isCorrect
                          ? 'border-2 border-green-500 bg-green-50'
                          : 'border-2 border-orange-600 bg-red-50'
                      }`}
                    />
                    {problem.isCorrect && (
                      <Check className="w-5 h-5 text-green-500" />
                    )}
                    {!problem.isCorrect && (
                      <X className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                  <p className={`text-sm ${problem.isCorrect ? 'text-transparent' : 'text-orange-600'}`}>
                    {problem.isCorrect ? 'Placeholder' : `Correct: ${problem.correctAnswer.toLocaleString()}`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Next Button */}
        <div className="text-center">
          <button
            className="w-full max-w-xs bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-lg text-lg transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
