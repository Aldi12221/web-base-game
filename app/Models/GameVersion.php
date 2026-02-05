<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GameVersion extends Model
{
    /** @use HasFactory<\Database\Factories\GameVersionFactory> */
    use HasFactory;

    protected $fillable = [
        'game_id',
        'version',
        'storage_path',
        'thumbnail_path',
    ];

    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }
}
