import React, { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

function Createquiz() {
    const [quizTitle, setQuizTitle] = useState('');
    const [quizDescription, setQuizDescription] = useState('');
    const [quizStartTime, setQuizStartTime] = useState('');
    const [createdQuiz, setCreatedQuiz] = useState<{ roomCode: string } | null>(null);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!quizTitle || !quizDescription) {
            alert("Please fill in all fields");
            return;
        }
        
        try{
            const res = await fetch('http://localhost:3000/create-quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title: quizTitle, description: quizDescription, startTime: quizStartTime }),
            });

            if(res.ok){
                const data = await res.json();
                setCreatedQuiz(data);
                alert(`Quiz created successfully! Room Code: ${data.roomCode}`);
                // Reset form fields
                setQuizTitle('');
                setQuizDescription('');
                setQuizStartTime('');
            }else{
                alert("Failed to create quiz. Please try again.");
            }
        }catch (error) {
            console.log("Error creating quiz:", error);
            alert("An error occurred while creating the quiz. Please try again.");
        }
        
    }
    return (
        <div className="flex flex-col h-full w-full  items-center justify-center">
            <h1 className=' m-8 text-4xl '>Create Quiz</h1>
            {createdQuiz ? (
                <div className="bg-green-100 p-4 rounded shadow-md text-center">
                    <h2 className="text-lg font-bold mb-2">Quiz Created!</h2>
                    <p>Your Room Code is: <strong className="text-xl">{createdQuiz.roomCode}</strong></p>
                    <Link to={`/take-quiz/${createdQuiz.roomCode}`}>
                        <button className="bg-blue-500 text-white px-4 py-2 rounded mt-4">
                            Go to Quiz
                        </button>
                    </Link>
                </div>
            ) : (
                <div className="bg-gray-100 p-4 rounded shadow-md">
                    <h2 className="text-lg font-bold mb-2">Create a New Quiz</h2>
                    <form onSubmit={handleSubmit} className="">
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Quiz Title:</label>
                            <input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} type="text" className="w-full p-2 border rounded" placeholder="Enter quiz title" />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Description:</label>
                            <textarea value={quizDescription} onChange={(e) => setQuizDescription(e.target.value)} className="w-full p-2 border rounded" placeholder="Enter quiz description"></textarea>
                        </div>
                        <div className='mb-4'>
                            <label className="block text-sm font-medium mb-1">Start Time:</label>
                            <input value={quizStartTime} onChange={(e) => setQuizStartTime(e.target.value)} type="datetime-local" className="w-full p-2 border rounded" />
                        </div>
                        <button type="submit" className="bg-blue-500 w-full hover:cursor-pointer text-white px-4 py-2 rounded">Create Quiz</button>
                    </form>
                </div>
            )}
        </div>
    )
}

export default Createquiz;
