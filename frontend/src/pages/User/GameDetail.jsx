import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { Trophy, Calendar, User, MessageCircle, ArrowLeft, Gamepad2, X } from 'lucide-react';

const GameDetail = () => {
    const { slug } = useParams();
    const { user } = useAuth();
    const [game, setGame] = useState(null);
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);

    const fetchScores = useCallback(async () => {
        try {
            const res = await api.get(`/games/${slug}/scores`);
            setScores(res.data.scores);
        } catch (err) {
            console.error('Failed to fetch scores', err);
        }
    }, [slug]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const gameRes = await api.get(`/games/${slug}`);
                setGame(gameRes.data);
                await fetchScores();
            } catch (err) {
                console.error('Failed to fetch game details', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [slug, fetchScores]);

    useEffect(() => {
        const handleMessage = async (event) => {
            // Check if the message contains a score
            // In a real scenario, you might want to validate the origin
            if (event.data && typeof event.data.score === 'number') {
                console.log('Received score from game:', event.data.score);
                try {
                    await api.post(`/games/${slug}/scores`, { score: event.data.score });
                    await fetchScores();
                } catch (err) {
                    console.error('Failed to save score', err);
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [slug, fetchScores]);

    if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading game details...</div>;
    if (!game) return <div style={{ textAlign: 'center', padding: '5rem' }}>Game not found.</div>;

    // Highscore logic: Top 10 + current user highlight
    const topTen = scores.slice(0, 10);
    const userScore = scores.find(s => user && s.username === user.username);
    const userRankIndex = scores.findIndex(s => user && s.username === user.username);
    const isUserInTopTen = userRankIndex >= 0 && userRankIndex < 10;

    return (
        <div style={{ padding: '1rem 0' }}>
            <Link to="/games" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
                <ArrowLeft size={18} />
                Back to Discover
            </Link>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '3rem', alignItems: 'start' }}>
                {/* Left Side: Game Info / Iframe */}
                <section>
                    <div className="glass" style={{ borderRadius: '1.5rem', overflow: 'hidden', marginBottom: '2.5rem' }}>
                        <div style={{ aspectRatio: '16/9', background: '#0f172a', position: 'relative' }}>
                            {isPlaying ? (
                                <>
                                    <iframe
                                        src={`http://localhost:8000/api/v1${game.gamePath}`}
                                        style={{ width: '100%', height: '100%', border: 'none' }}
                                        title={game.title}
                                        allow="fullscreen"
                                    />
                                    <button
                                        onClick={() => setIsPlaying(false)}
                                        style={{
                                            position: 'absolute',
                                            top: '1rem',
                                            right: '1rem',
                                            background: 'rgba(0,0,0,0.5)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '40px',
                                            height: '40px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            backdropFilter: 'blur(4px)'
                                        }}
                                        title="Close Game"
                                    >
                                        <X size={24} />
                                    </button>
                                </>
                            ) : (
                                <>
                                    {game.thumbnail ? (
                                        <img src={game.thumbnail} alt={game.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                            <Gamepad2 size={64} style={{ opacity: 0.2 }} />
                                        </div>
                                    )}
                                    {!game.gamePath && (
                                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)' }}>
                                            <span style={{ color: 'white', fontSize: '1.2rem', fontWeight: 'bold' }}>Game files not uploaded yet</span>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div style={{ padding: '2.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                <div>
                                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{game.title}</h1>
                                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <User size={16} /> @{game.author}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <Calendar size={16} /> {new Date(game.uploadTimestamp).toLocaleDateString()}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <MessageCircle size={16} /> {game.scoreCount} scores
                                        </span>
                                    </div>
                                </div>

                                {game.gamePath && !isPlaying && (
                                    <button
                                        onClick={() => setIsPlaying(true)}
                                        className="btn btn-primary"
                                        style={{ padding: '0.75rem 2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <Gamepad2 size={20} />
                                        Play Now
                                    </button>
                                )}
                            </div>

                            <h3 style={{ marginBottom: '1rem' }}>About this game</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '1.1rem' }}>
                                {game.description}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Right Side: Highscores */}
                <aside className="glass" style={{ padding: '2rem', borderRadius: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                        <Trophy size={24} color="#fbbf24" />
                        <h2 style={{ fontSize: '1.5rem' }}>Highscores</h2>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {topTen.map((s, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '0.75rem',
                                    background: user && s.username === user.username ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                                    border: user && s.username === user.username ? '1px solid var(--primary)' : '1px solid transparent'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <span style={{ fontWeight: 'bold', width: '20px', color: index === 0 ? '#fbbf24' : index === 1 ? '#94a3b8' : index === 2 ? '#92400e' : 'var(--text-muted)' }}>{index + 1}</span>
                                    <span style={{ fontWeight: user && s.username === user.username ? 'bold' : 'normal' }}>
                                        {s.username} {user && s.username === user.username && '(You)'}
                                    </span>
                                </div>
                                <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{s.score}</span>
                            </div>
                        ))}

                        {userScore && !isUserInTopTen && (
                            <>
                                <div style={{ textAlign: 'center', padding: '0.5rem', color: 'var(--text-muted)' }}>•••</div>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem 1rem',
                                        borderRadius: '0.75rem',
                                        background: 'rgba(99, 102, 241, 0.2)',
                                        border: '1px solid var(--primary)'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <span style={{ fontWeight: 'bold', width: '20px', color: 'var(--text-muted)' }}>-</span>
                                        <span style={{ fontWeight: 'bold' }}>
                                            {userScore.username} (You)
                                        </span>
                                    </div>
                                    <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{userScore.score}</span>
                                </div>
                            </>
                        )}

                        {scores.length === 0 && (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.9rem' }}>No scores yet. Be the first!</p>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default GameDetail;
