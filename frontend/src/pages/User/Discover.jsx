import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../../api/api';
import GameCard from '../../components/GameCard';
import { Filter, Search, Loader2 } from 'lucide-react';

const Discover = () => {
    const [games, setGames] = useState([]);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const [sortBy, setSortBy] = useState('title');
    const [sortDir, setSortDir] = useState('asc');

    const observer = useRef();
    const lastGameElementRef = useCallback(node => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [loading, hasMore]);

    const fetchGames = async (p = 0, reset = false) => {
        setLoading(true);
        try {
            const res = await api.get('/games', {
                params: {
                    page: p,
                    size: 10,
                    sortBy: sortBy,
                    sortDir: sortDir
                }
            });

            const newGames = res.data.content;
            setGames(prev => reset ? newGames : [...prev, ...newGames]);

            const totalElements = res.data.totalElements;
            const size = res.data.size;
            const isLastPage = (p + 1) * size >= totalElements;
            setHasMore(!isLastPage);

        } catch (err) {
            console.error('Failed to fetch games', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setPage(0);
        fetchGames(0, true);
    }, [sortBy, sortDir]);

    useEffect(() => {
        if (page > 0) {
            fetchGames(page);
        }
    }, [page]);

    return (
        <div style={{ padding: '1rem 0' }}>
            <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Discovery</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Explore our curated collection of browser-based games.</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="filter-group">
                        <Filter size={18} style={{ color: 'var(--text-muted)' }} />
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="title">Title</option>
                            <option value="popular">Popularity</option>
                            <option value="uploaddate">Recently Updated</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <select value={sortDir} onChange={(e) => setSortDir(e.target.value)}>
                            <option value="asc">Ascending</option>
                            <option value="desc">Descending</option>
                        </select>
                    </div>
                </div>
            </header>

            <div className="game-grid">
                {games.map((game, index) => {
                    if (games.length === index + 1) {
                        return (
                            <div ref={lastGameElementRef} key={`${game.slug}-${index}`}>
                                <GameCard game={game} />
                            </div>
                        );
                    } else {
                        return <GameCard key={`${game.slug}-${index}`} game={game} />;
                    }
                })}
            </div>

            {loading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                    <Loader2 className="spinning" size={32} color="var(--primary)" />
                </div>
            )}

            {!hasMore && games.length > 0 && (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                    You've reached the end of the collection.
                </p>
            )}

            <style>{`
        .game-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2rem;
        }
        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: var(--bg-card);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          border: 1px solid var(--border-glass);
        }
        .filter-group select {
          background: none;
          border: none;
          color: white;
          font-weight: 500;
          outline: none;
          cursor: pointer;
        }
        .filter-group select option {
          background: #1e293b;
          color: white;
        }
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default Discover;
