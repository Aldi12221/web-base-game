import { useState, useEffect } from 'react';
import api from '../../api/api';
import { Users, Shield, UserX, UserCheck, Trash2, Edit } from 'lucide-react';

const AdminDashboard = () => {
    const [admins, setAdmins] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [adminsRes, usersRes] = await Promise.all([
                api.get('/admins'),
                api.get('/users')
            ]);
            setAdmins(adminsRes.data.content || []);
            setUsers(usersRes.data.content || []);
        } catch (err) {
            console.error('Failed to fetch admin data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Delete this user?')) return;
        try {
            await api.delete(`/users/${id}`);
            fetchData();
        } catch (err) {
            alert('Delete failed');
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading Admin Portal...</div>;

    return (
        <div style={{ padding: '1rem 0' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Admin Dashboard</h1>
                <p style={{ color: 'var(--text-muted)' }}>Manage platform administrators and users.</p>
            </header>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    className={`btn ${activeTab === 'users' ? 'btn-primary' : ''}`}
                    style={{ background: activeTab === 'users' ? '' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    onClick={() => setActiveTab('users')}
                >
                    <Users size={18} /> Users ({users.length})
                </button>
                <button
                    className={`btn ${activeTab === 'admins' ? 'btn-primary' : ''}`}
                    style={{ background: activeTab === 'admins' ? '' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    onClick={() => setActiveTab('admins')}
                >
                    <Shield size={18} /> Administrators ({admins.length})
                </button>
            </div>

            <div className="glass" style={{ borderRadius: '1.25rem', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-glass)' }}>
                            <th style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Username</th>
                            <th style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Last Login</th>
                            <th style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase' }}>Joined</th>
                            {activeTab === 'users' && <th style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {(activeTab === 'users' ? users : admins).map((item, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background 0.2s' }} className="table-row">
                                <td style={{ padding: '1.25rem 1.5rem', fontWeight: '500' }}>{item.username}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.last_login_at || 'Never'}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.created_at}</td>
                                {activeTab === 'users' && (
                                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                            <button className="icon-btn" style={{ color: 'var(--text-muted)' }} title="Edit">
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                className="icon-btn"
                                                style={{ color: '#f87171' }}
                                                title="Delete"
                                                onClick={() => handleDeleteUser(item.id)}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>

                {(activeTab === 'users' ? users : admins).length === 0 && (
                    <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No data found in this category.
                    </div>
                )}
            </div>

            <style>{`
        .table-row:hover {
          background: rgba(255,255,255,0.015);
        }
        .icon-btn {
          background: none;
          border: none;
          padding: 0.5rem;
          border-radius: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }
        .icon-btn:hover {
          background: rgba(255,255,255,0.05);
        }
      `}</style>
        </div>
    );
};

export default AdminDashboard;
