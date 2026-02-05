<?php

namespace Tests\Feature;

use App\Models\Game;
use App\Models\User;
use App\Models\GameVersion;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GameTest extends TestCase
{
    use RefreshDatabase;

    public function test_list_games_empty()
    {
        $response = $this->getJson('/api/v1/games');
        $response->assertStatus(200)
            ->assertJson(['totalElements' => 0]);
    }

    public function test_create_game_success()
    {
        $user = User::create(['username' => 'dev1', 'password' => bcrypt('pass123'), 'role' => 'developer']);

        $response = $this->actingAs($user)->postJson('/api/v1/games', [
            'title' => 'Demo Game',
            'description' => 'A demo game'
        ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success', 'slug' => 'demo-game']);

        $this->assertDatabaseHas('games', ['slug' => 'demo-game']);
    }

    public function test_list_games_with_versions()
    {
        $user = User::create(['username' => 'dev1', 'password' => bcrypt('pass123'), 'role' => 'developer']);
        $game = Game::create(['title' => 'Game 1', 'slug' => 'game-1', 'description' => 'Desc', 'author_id' => $user->id]);

        // Game without version doesn't show up in index
        $response = $this->getJson('/api/v1/games');
        $response->assertJson(['totalElements' => 0]);

        // Add version
        GameVersion::create([
            'game_id' => $game->id,
            'version' => 1,
            'storage_path' => 'games/game-1/1'
        ]);

        $response = $this->getJson('/api/v1/games');
        $response->assertJson(['totalElements' => 1]);
    }

    public function test_upload_game_version_success()
    {
        Storage::fake('public');
        $user = User::create(['username' => 'dev1', 'password' => bcrypt('pass123'), 'role' => 'developer']);
        $game = Game::create(['title' => 'Game 1', 'slug' => 'game-1', 'description' => 'Desc', 'author_id' => $user->id]);

        $zip = UploadedFile::fake()->create('game.zip', 100);

        $response = $this->actingAs($user)->postJson("/api/v1/games/{$game->slug}/upload", [
            'zipfile' => $zip
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('game_versions', ['game_id' => $game->id, 'version' => 1]);
    }

    public function test_post_score_success()
    {
        $user = User::create(['username' => 'player1', 'password' => bcrypt('pass123'), 'role' => 'player']);
        $dev = User::create(['username' => 'dev1', 'password' => bcrypt('pass123'), 'role' => 'developer']);
        $game = Game::create(['title' => 'Game 1', 'slug' => 'game-1', 'description' => 'Desc', 'author_id' => $dev->id]);

        $response = $this->actingAs($user)->postJson("/api/v1/games/{$game->slug}/scores", [
            'score' => 150
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('scores', ['game_id' => $game->id, 'user_id' => $user->id, 'score' => 150]);
    }

    public function test_get_scores()
    {
        $player1 = User::create(['username' => 'p1', 'password' => bcrypt('pass123'), 'role' => 'player']);
        $player2 = User::create(['username' => 'p2', 'password' => bcrypt('pass123'), 'role' => 'player']);
        $dev = User::create(['username' => 'dev1', 'password' => bcrypt('pass123'), 'role' => 'developer']);
        $game = Game::create(['title' => 'Game 1', 'slug' => 'game-1', 'description' => 'Desc', 'author_id' => $dev->id]);

        $game->scores()->create(['user_id' => $player1->id, 'score' => 100]);
        $game->scores()->create(['user_id' => $player2->id, 'score' => 200]);

        $response = $this->getJson("/api/v1/games/{$game->slug}/scores");
        $response->assertStatus(200)
            ->assertJsonCount(2, 'scores')
            ->assertJsonPath('scores.0.username', 'p2');
    }
}
