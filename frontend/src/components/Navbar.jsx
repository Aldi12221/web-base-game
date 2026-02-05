import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Gamepad2, LogOut, User, Settings, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/signin');
    };

    return (
        <nav className="glass" style={{ marginBottom: '2rem', sticky: 'top', zIndex: 100 }}>
            <div className="container" style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                    <Gamepad2 size={28} />
                    <span>GamePlay</span>
                </Link>

                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <Link to="/games" className="nav-link">Discover</Link>

                    {user ? (
                        <>
                            {user.role === 'admin' && (
                                <Link to="/admin" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <LayoutDashboard size={18} />
                                    Dashboard
                                </Link>
                            )}

                            <Link to={`/profile/${user.username}`} className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <User size={18} />
                                Profile
                            </Link>

                            <button
                                onClick={handleLogout}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <LogOut size={18} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Link to="/signin" className="nav-link">Sign In</Link>
                            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        .nav-link {
          color: var(--text-muted);
          font-weight: 500;
          font-size: 0.95rem;
        }
        .nav-link:hover {
          color: var(--text-main);
        }
        .btn {
          padding: 0.5rem 1.25rem;
          border-radius: 0.5rem;
          font-weight: 600;
        }
        .btn-primary {
          background: var(--primary);
          color: white;
        }
        .btn-primary:hover {
          background: var(--primary-hover);
        }
      `}</style>
        </nav>
    );
};

export default Navbar;
