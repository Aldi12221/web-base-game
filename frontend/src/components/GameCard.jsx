import { Link } from 'react-router-dom';
import { User, MessageSquare } from 'lucide-react';

const GameCard = ({ game }) => {
    return (
        <Link to={`/games/${game.slug}`} className="game-card glass" aria-label={`View details for ${game.title}`}>
            <div className="game-thumbnail">
                {game.thumbnail ? (
                    <img src={game.thumbnail} alt={game.title} />
                ) : (
                    <div className="placeholder-thumb">No Thumbnail</div>
                )}
            </div>

            <div className="game-info">
                <h3>{game.title}</h3>
                <p className="game-desc">{game.description}</p>

                <div className="game-meta">
                    <span className="author">
                        <User size={14} />
                        {game.author}
                    </span>
                    <span className="scores">
                        <MessageSquare size={14} />
                        {game.scoreCount} scores
                    </span>
                </div>
            </div>

            <style>{`
        .game-card {
          border-radius: 1rem;
          overflow: hidden;
          transition: transform 0.3s, border-color 0.3s;
          display: flex;
          flex-direction: column;
        }
        .game-card:hover {
          transform: translateY(-8px);
          border-color: var(--primary);
        }
        .game-thumbnail {
          aspect-ratio: 16/9;
          overflow: hidden;
          background: #1e293b;
        }
        .game-thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .placeholder-thumb {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          background: linear-gradient(45deg, #1e293b, #334155);
        }
        .game-info {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex-grow: 1;
        }
        .game-desc {
          font-size: 0.875rem;
          color: var(--text-muted);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .game-meta {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-glass);
        }
        .author, .scores {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
      `}</style>
        </Link>
    );
};

export default GameCard;
