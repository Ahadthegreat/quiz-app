import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Questions from '../Components/questions';
import Leaderboard from '../Components/Leaderboard';
import { socket } from '../socket';

function Quiz() {
  const [started, setStarted] = useState(false);
  const [timer, setTimer] = useState(0);
  const { roomCode } = useParams<{ roomCode: string }>();

  useEffect(() => {
    socket.connect();

    if (roomCode) {
      sessionStorage.setItem('roomCode', roomCode);
      socket.emit('joinRoom', roomCode);
    }

    function onTime(time: number) {
        setTimer(time);
    }
    function onEndTime(str: string) {
        console.log(str);
    }

    socket.on('time', onTime);
    socket.on('end', onEndTime);

    return () => {
        socket.off('time', onTime);
        socket.off('end', onEndTime);
        socket.disconnect();
    }
  }, [roomCode]);

  const handleStartQuiz = () => {
    setStarted(true);
    socket.emit('start', { time: Date.now() + 5000, roomCode });
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Quiz section */}
        <div className="w-full md:w-2/3">
          <h1 className="text-3xl font-bold mb-4">Quiz Room: {roomCode}</h1>
          {!started ? (
            <button 
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
              onClick={handleStartQuiz}
            >
              Start Quiz
            </button>
          ) : (
            <Questions timer={timer} roomCode={roomCode!} />
          )}
        </div>

        {/* Leaderboard section */}
        <div className="w-full md:w-1/3">
          <Leaderboard roomCode={roomCode!} />
        </div>
      </div>

      {/* Timer display */}
      {started && (
        <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg shadow-lg">
          Time: {Math.floor(timer / 1000)}s
        </div>
      )}
    </div>
  );
}

export default Quiz;
