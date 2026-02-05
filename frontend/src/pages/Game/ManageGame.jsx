import { useState, useEffect } from 'react';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { Plus, Upload, Edit, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';

const ManageGame = () => {
    const { user } = useAuth();
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Form states
    const [isCreating, setIsCreating] = useState(false);
    const [isEditing, setIsEditing] = useState(null); // stores game slug
    const [isUploading, setIsUploading] = useState(null); // stores game slug

    const [formData, setFormData] = useState({ title: '', description: '' });
    const [zipFile, setZipFile] = useState(null);

    const fetchMyGames = async () => {
        if (!user) return;
        try {
            const res = await api.get(`/users/${user.username}`);
            setGames(res.data.authoredGames || []);
        } catch (err) {
            console.error('Failed to fetch your games', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyGames();
    }, [user]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/games', formData);
            setMessage({ type: 'success', text: 'Game created successfully!' });
            setIsCreating(false);
            setFormData({ title: '', description: '' });
            fetchMyGames();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create game.' });
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/games/${isEditing}`, formData);
            setMessage({ type: 'success', text: 'Game updated successfully!' });
            setIsEditing(null);
            fetchMyGames();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update game.' });
        }
    };

    const handleDelete = async (slug) => {
        if (!window.confirm('Are you sure you want to delete this game? This cannot be undone.')) return;
        try {
            await api.delete(`/games/${slug}`);
            setMessage({ type: 'success', text: 'Game deleted.' });
            fetchMyGames();
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to delete game.' });
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!zipFile) return;

        const uploadData = new FormData();
        uploadData.append('zipfile', zipFile);

        try {
            await api.post(`/games/${isUploading}/upload`, uploadData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setMessage({ type: 'success', text: 'Version uploaded successfully!' });
            setIsUploading(null);
            setZipFile(null);
            fetchMyGames();
        } catch (err) {
            setMessage({ type: 'error', text: 'Upload failed. Check if ZipArchive is enabled on server.' });
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading your dashboard...</div>;

    return (
        <div style={{ padding: '1rem 0' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem' }}>Game Management</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Create and update your games and versions.</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setIsCreating(true); setFormData({ title: '', description: '' }); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={18} /> Create New Game
                </button>
            </header>

            {message.text && (
                <div style={{
                    background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                    color: message.type === 'success' ? '#34d399' : '#f87171',
                    padding: '1rem', borderRadius: '0.75rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem'
                }}>
                    {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            {/* Modal / Form for Creation/Edit */}
            {(isCreating || isEditing) && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem', borderRadius: '1.5rem' }}>
                        <h2>{isCreating ? 'Create Game' : 'Edit Game'}</h2>
                        <form onSubmit={isCreating ? handleCreate : handleUpdate} style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label>Title</label>
                                <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required maxLength={60} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    required
                                    maxLength={200}
                                    style={{ background: 'rgba(15, 23, 42, 0.5)', border: '1px solid var(--border-glass)', color: 'white', padding: '0.75rem', borderRadius: '0.5rem', minHeight: '100px', outline: 'none' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{isCreating ? 'Create' : 'Save Changes'}</button>
                                <button type="button" onClick={() => { setIsCreating(false); setIsEditing(null); }} className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'white' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal for Version Upload */}
            {isUploading && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem', borderRadius: '1.5rem' }}>
                        <h2>Upload New Version</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>Selected game: {isUploading}</p>
                        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label>Zip File</label>
                                <input type="file" accept=".zip" onChange={e => setZipFile(e.target.files[0])} required />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Upload</button>
                                <button type="button" onClick={() => { setIsUploading(null); setZipFile(null); }} className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'white' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Games List */}
            <div style={{ display: 'grid', gap: '1.5rem' }}>
                {games.map(game => (
                    <div key={game.slug} className="glass" style={{ padding: '2rem', borderRadius: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{game.title} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>({game.slug})</span></h3>
                            <p style={{ color: 'var(--text-muted)' }}>{game.description}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => { setIsUploading(game.slug); }}
                                className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(52, 211, 153, 0.1)', color: '#34d399' }}
                            >
                                <Upload size={16} /> New Version
                            </button>
                            <button
                                onClick={() => { setIsEditing(game.slug); setFormData({ title: game.title, description: game.description }); }}
                                className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}
                            >
                                <Edit size={16} /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(game.slug)}
                                className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171' }}
                            >
                                <Trash2 size={16} /> Delete
                            </button>
                        </div>
                    </div>
                ))}
                {games.length === 0 && (
                    <div className="glass" style={{ padding: '4rem', textAlign: 'center', borderRadius: '1rem', borderStyle: 'dashed' }}>
                        <p style={{ color: 'var(--text-muted)' }}>You haven't created any games yet. Click the button above to start!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageGame;
