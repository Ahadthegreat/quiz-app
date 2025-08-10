import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Home() {
    const [roomCode, setRoomCode] = useState('');
    const navigate = useNavigate();

    const handleJoinQuiz = () => {
        if (roomCode) {
            navigate(`/take-quiz/${roomCode}`);
        } else {
            alert('Please enter a room code.');
        }
    };

    return (
        <div className='text-black '>
            <h1 className='text-3xl font-bold underline'>Welcome to the Quiz App</h1>
            <p className='mt-4'>This is the home page where you can start creating and taking quizzes.</p>
            <p className='mt-2'>Use the navigation links to explore different sections of the app.</p>

            <Link to="/create-quiz" className='text-blue-500 hover:underline mt-4 inline-block'>
                <button className='bg-blue-500 text-white px-4 py-2 rounded'>
                    Create a Quiz
                </button>
            </Link>

            <div className="mt-4">
                <input 
                    type="text" 
                    placeholder="Enter Room Code" 
                    value={roomCode} 
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    className="p-2 border rounded"
                />
                <button 
                    onClick={handleJoinQuiz}
                    className='bg-green-500 text-white px-4 py-2 rounded ml-2'
                >
                    Join Quiz
                </button>
            </div>
        </div>
    )
}

export default Home;
