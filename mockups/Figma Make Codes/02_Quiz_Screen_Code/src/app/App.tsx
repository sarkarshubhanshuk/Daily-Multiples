import React, { useState, useEffect } from 'react';

interface Problem {
  num1: number;
  num2: number;
}

const quizProblems: Problem[] = [
  { num1: 482, num2: 917 },
  { num1: 635, num2: 284 },
  { num1: 791, num2: 453 },
  { num1: 328, num2: 569 },
  { num1: 874, num2: 192 },
];

export default function App() {
  const [answers, setAnswers] = useState<string[]>(['', '', '', '', '']);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hrs).padStart(2, '0')} hrs: ${String(mins).padStart(2, '0')} mins: ${String(secs).padStart(2, '0')} secs`;
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    console.log('Submitted answers:', answers);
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
          <p className="text-lg text-gray-900">{formatTime(seconds)}</p>
        </div>

        {/* Problems */}
        <div className="flex-1 space-y-6 mb-8">
          {quizProblems.map((problem, index) => (
            <div key={index}>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor={`problem-${index}`} className="text-lg text-gray-900">
                  {problem.num1} × {problem.num2} =
                </label>
                <div className="flex flex-col items-center">
                  <div className="relative flex items-center gap-2 mb-1">
                    <input
                      id={`problem-${index}`}
                      type="number"
                      inputMode="numeric"
                      value={answers[index]}
                      onChange={(e) => handleAnswerChange(index, e.target.value)}
                      className="w-32 px-3 py-2 border border-gray-300 rounded-md text-gray-900 text-lg bg-white"
                    />
                    <div className="w-5 h-5"></div>
                  </div>
                  <p className="text-sm text-transparent">
                    Placeholder
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="text-center">
          <button
            onClick={handleSubmit}
            className="w-full max-w-xs bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-lg text-lg transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}