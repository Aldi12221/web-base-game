import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { User, Calendar, Trophy, Gamepad2, Settings } from 'lucide-react';

const UserProfile = () => {
    const { username } = useParams();
    const { user: currentUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/users/${username}`);
                setProfile(res.data);
            } catch (err) {
                console.error('Failed to fetch user profile', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [username]);

    if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading profile...</div>;
    if (!profile) return <div style={{ textAlign: 'center', padding: '5rem' }}>User not found.</div>;

    const isOwnProfile = currentUser && currentUser.username === username;

    return (
        <div style={{ padding: '1rem 0' }}>
            {/* Profile Header */}
            <div className="glass" style={{ padding: '3rem', borderRadius: '1.5rem', marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                <div style={{ background: 'var(--primary)', width: '100px', height: '100px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                    <User size={60} />
                </div>
                <div>
                    <h1 style={{ fontSize: '2.5rem' }}>{profile.username}</h1>
                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Calendar size={18} />
                            Joined {new Date(profile.registeredTimestamp).toLocaleDateString()}
                        </span>
                        {isOwnProfile && (
                            <Link to="/manage-game" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: '600' }}>
                                <Settings size={18} />
                                Manage Games
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '3rem', alignItems: 'start' }}>
                {/* Authored Games */}
                <section>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <Gamepad2 size={24} color="var(--primary)" />
                        <h2 style={{ fontSize: '1.5rem' }}>Authored Games</h2>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {profile.authoredGames?.map((game, index) => (
                            <Link to={`/games/${game.slug}`} key={index} className="glass" style={{ padding: '1.5rem', borderRadius: '1rem', display: 'block', transition: 'border-color 0.2s' }}>
                                <h3 style={{ marginBottom: '0.5rem' }}>{game.title}</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{game.description}</p>
                            </Link>
                        )) || (
                                <p style={{ color: 'var(--text-muted)' }}>No games created yet.</p>
                            )}
                    </div>
                </section>

                {/* Highscores */}
                <aside>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <Trophy size={24} color="#fbbf24" />
                        <h2 style={{ fontSize: '1.5rem' }}>Personal Highscores</h2>
                    </div>

                    <div className="glass" style={{ borderRadius: '1rem', overflow: 'hidden' }}>
                        {profile.highscores?.map((hs, index) => (
                            <div key={index} style={{ padding: '1.25rem', borderBottom: index < profile.highscores.length - 1 ? '1px solid var(--border-glass)' : 'none' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <Link to={`/games/${hs.game.slug}`} style={{ fontWeight: '600', color: 'var(--primary)' }}>{hs.game.title}</Link>
                                    <span style={{ fontWeight: 'bold' }}>{hs.score}</span>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Achieved on {new Date(hs.timestamp).toLocaleDateString()}
                                </div>
                            </div>
                        )) || (
                                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No scores recorded.</div>
                            )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default UserProfile;
