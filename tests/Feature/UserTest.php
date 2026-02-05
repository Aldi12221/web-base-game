<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    public function test_get_admins_success()
    {
        $admin = User::create(['username' => 'admin', 'password' => bcrypt('pass123'), 'role' => 'admin']);
        User::create(['username' => 'player', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($admin)->getJson('/api/v1/admins');

        $response->assertStatus(200)
            ->assertJsonStructure(['totalElements', 'content'])
            ->assertJson(['totalElements' => 1]);
    }

    public function test_get_admins_forbidden()
    {
        $player = User::create(['username' => 'player', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($player)->getJson('/api/v1/admins');

        $response->assertStatus(403)
            ->assertJson(['status' => 'forbidden']);
    }

    public function test_create_user_admin_success()
    {
        $admin = User::create(['username' => 'admin', 'password' => bcrypt('pass123'), 'role' => 'admin']);

        $response = $this->actingAs($admin)->postJson('/api/v1/users', [
            'username' => 'newuser',
            'password' => 'pass123'
        ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success', 'username' => 'newuser']);

        $this->assertDatabaseHas('users', ['username' => 'newuser']);
    }

    public function test_create_user_forbidden()
    {
        $player = User::create(['username' => 'player', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($player)->postJson('/api/v1/users', [
            'username' => 'newuser',
            'password' => 'pass123'
        ]);

        $response->assertStatus(403);
    }

    public function test_list_users_success()
    {
        $admin = User::create(['username' => 'admin', 'password' => bcrypt('pass123'), 'role' => 'admin']);
        User::create(['username' => 'player1', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($admin)->getJson('/api/v1/users');

        $response->assertStatus(200)
            ->assertJsonStructure(['totalElements', 'content'])
            ->assertJson(['totalElements' => 1]); // Only players/non-admins
    }

    public function test_get_user_details()
    {
        $player = User::create(['username' => 'player', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($player)->getJson('/api/v1/users/player');

        $response->assertStatus(200)
            ->assertJson(['username' => 'player']);
    }

    public function test_update_user()
    {
        $admin = User::create(['username' => 'admin', 'password' => bcrypt('pass123'), 'role' => 'admin']);
        $target = User::create(['username' => 'target', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($admin)->putJson('/api/v1/users/' . $target->id, [
            'username' => 'updated',
            'password' => 'pass123'
        ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success', 'username' => 'updated']);

        $this->assertDatabaseHas('users', ['username' => 'updated']);
    }

    public function test_delete_user()
    {
        $admin = User::create(['username' => 'admin', 'password' => bcrypt('pass123'), 'role' => 'admin']);
        $target = User::create(['username' => 'target', 'password' => bcrypt('pass123'), 'role' => 'player']);

        $response = $this->actingAs($admin)->deleteJson('/api/v1/users/' . $target->id);

        $response->assertStatus(204);
        $this->assertDatabaseMissing('users', ['id' => $target->id]);
    }
}
