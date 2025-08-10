import React, { useEffect, useState } from 'react';
import { socket } from '../socket';

interface LeaderboardEntry {
    player: {
        id: string;
        correctCount: number;
        timeTaken: number;
        timestamp: number;
    };
    points: number;
}

interface LeaderboardProps {
    roomCode: string;
}

function Leaderboard({ roomCode }: LeaderboardProps) {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

    useEffect(() => {
        if (!roomCode) return;

        fetchLeaderboard();

        function onLeaderboardUpdate(newLeaderboard: LeaderboardEntry[]) {
            setLeaderboard(newLeaderboard);
        }

        socket.on('leaderboardUpdate', onLeaderboardUpdate);

        return () => {
            socket.off('leaderboardUpdate', onLeaderboardUpdate);
        };
    }, [roomCode]);

    const fetchLeaderboard = async () => {
        try {
            const response = await fetch(`http://localhost:3000/leaderboard/${roomCode}`);
            if (response.ok) {
                const data = await response.json();
                setLeaderboard(data.leaderboard);
            }
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Leaderboard</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="px-4 py-2 text-left">Rank</th>
                            <th className="px-4 py-2 text-left">Score</th>
                            <th className="px-4 py-2 text-left">Correct Answers</th>
                            <th className="px-4 py-2 text-left">Time Taken</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaderboard.map((entry, index) => (
                            <tr key={entry.player.id} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                                <td className="px-4 py-2">{index + 1}</td>
                                <td className="px-4 py-2">{entry.points}</td>
                                <td className="px-4 py-2">{entry.player.correctCount}</td>
                                <td className="px-4 py-2">{(entry.player.timeTaken / 1000).toFixed(1)}s</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Leaderboard;