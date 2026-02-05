import { useAuth } from '../../context/AuthContext';
import { Gamepad2, LayoutDashboard, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
    const { user } = useAuth();

    return (
        <div style={{ padding: '2rem 0' }}>
            <div className="glass" style={{ padding: '3rem', borderRadius: '1.5rem', textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                    Welcome back, <span style={{ color: 'var(--primary)' }}>{user ? user.username : 'Gamer'}</span>!
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
                    Explore the latest indie games, track your highscores, and compete with players worldwide.
                    The ultimate platform for developers and players alike.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                    <Link to="/games" className="feature-card glass">
                        <Gamepad2 size={32} color="var(--primary)" />
                        <h3>Discover Games</h3>
                        <p>Browse our catalog of browser-based games.</p>
                    </Link>

                    {user && user.role === 'admin' && (
                        <Link to="/admin" className="feature-card glass">
                            <LayoutDashboard size={32} color="#fbbf24" />
                            <h3>Admin Panel</h3>
                            <p>Manage users and platform settings.</p>
                        </Link>
                    )}

                    {user && (
                        <Link to={`/profile/${user.username}`} className="feature-card glass">
                            <User size={32} color="#10b981" />
                            <h3>My Profile</h3>
                            <p>View your authored games and highscores.</p>
                        </Link>
                    )}
                </div>
            </div>

            <style>{`
        .feature-card {
          padding: 2rem;
          border-radius: 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          text-align: center;
          transition: transform 0.2s, border-color 0.2s;
        }
        .feature-card:hover {
          transform: translateY(-5px);
          border-color: var(--primary);
        }
        .feature-card h3 {
          font-size: 1.25rem;
        }
        .feature-card p {
          color: var(--text-muted);
          font-size: 0.9rem;
        }
      `}</style>
        </div>
    );
};

export default Home;
