import { useState, useEffect } from 'react';
import quiz from '../quiz.json';

interface QuestionScore {
    correctCount: number;
    timeTaken: number;
    points: number;
}

function calculatePoints(correctCount: number, timeTaken: number): number {
    // Base points for correct answers (50 points per correct answer)
    const basePoints = correctCount * 50;
    
    // Time bonus (max 50 points, decreases as time increases)
    // Assuming 20 seconds per question is optimal
    const optimalTime = correctCount * 20; // 20 seconds per question
    const timeBonus = Math.max(0, 50 * (1 - (timeTaken / (optimalTime * 1000))));
    
    return Math.round(basePoints + timeBonus);
}

interface QuestionsProps {
    timer: number;
    roomCode: string;
}

function Questions({ timer, roomCode }: QuestionsProps) {
    const [score, setScore] = useState<QuestionScore>({
        correctCount: 0,
        timeTaken: 0,
        points: 0
    });
    const [x, setX] = useState(1); // current question id
    const quiz_arr = quiz;
   

    // store mp in state so it persists
    const [mp, setMp] = useState(() => {
        const arr = [];
        for (let i = 0; i < quiz_arr.length; i++) {
            arr.push({ innd: i + 1, opt: -1 });
        }
        return arr;
    });

    // find current question
    const currentQuestion = quiz_arr.find(item => item.q_id === x);

    // handle toggle + store selection
    const handleOptionChange = (optIndex) => {
        setMp(prev =>
            prev.map(entry => {
                if (entry.innd === x) {
                    // toggle: if already selected, unselect
                    if (entry.opt === optIndex) {
                        return { ...entry, opt: -1 };
                    }
                    // select new option
                    return { ...entry, opt: optIndex };
                }
                return entry;
            })
        );
    };

    const handleFinalSubmit = async () => {
        // Calculate correct answers
        const correctCount = mp.reduce((count, entry) => {
            const question = quiz_arr.find(q => q.q_id === entry.innd);
            if (question) {
                const correctAnswerIndex = question.q_ans.toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0);
                if (entry.opt === correctAnswerIndex) {
                    return count + 1;
                }
            }
            return count;
        }, 0);

        // Get time taken from timer state
        const timeTaken = timer; // Assuming timer is in milliseconds

        // Calculate points
        const points = calculatePoints(correctCount, timeTaken);

        // Update local score
        setScore({
            correctCount,
            timeTaken,
            points
        });

        try {
            // Submit score to server
            const response = await fetch('http://localhost:3000/submit-score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    correctCount,
                    timeTaken,
                    points,
                    roomCode: roomCode
                }),
            });

            if (response.ok) {
                setX(21);
                alert(`Quiz submitted successfully! Your score: ${points} points`);
            } else {
                alert('Failed to submit score. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting score:', error);
            alert('Error submitting score. Please try again.');
        }
    };

    return (
        <div>
            
            <div className="inline-flex mb-4">
                {x >= 1 && x <= quiz_arr.length && (
                    <button
                        className="flex items-center py-2 px-3 rounded font-medium select-none border"
                        onClick={() => setX(prev => Math.max(1, prev - 1))}
                    > ⪻ Prev
                    </button>
                )}

                {x < quiz_arr.length && (
                    <button
                        className="flex items-center py-2 px-3 rounded font-medium select-none border"
                        onClick={() => setX(prev => Math.min(quiz_arr.length, prev + 1))}
                    >
                        Next ⪼
                    </button>
                )}
                {x === quiz_arr.length && (
                    <button
                        className="flex items-center py-2 px-3 rounded font-medium select-none border"
                        onClick={handleFinalSubmit}
                    >
                        Submit ⪼
                    </button>
                )}
            </div>

            {/* Question */}
            {currentQuestion && (
                <div className="mx-[5px]">
                    <div className="flex">
                        <h2>{x}</h2>
                        <span className="font-bold text-[10px] my-[10px] bg-amber-200 ml-2">
                            {currentQuestion.q_title.toUpperCase()}
                        </span>
                    </div>

                    {/* Options */}
                    <div className="grid grid-cols-2 gap-2 bg-red-200 p-2">
                        {currentQuestion.q_options.map((opt, idx) => (
                            <h3 key={idx} className="text-[10px] my-[10px]">
                                <label htmlFor={`opt-${x}-${idx}`}>
                                    <input
                                        type="checkbox"
                                        id={`opt-${x}-${idx}`}
                                        name={`question-${x}`}
                                        checked={mp.find(entry => entry.innd === x)?.opt === idx}
                                        onChange={() => handleOptionChange(idx)}
                                    />
                                    {opt.toUpperCase()}
                                </label>
                            </h3>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Questions;
