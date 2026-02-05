<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_signup_success()
    {
        $response = $this->postJson('/api/v1/auth/signup', [
            'username' => 'testuser',
            'password' => 'pass123'
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['status', 'token'])
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseHas('users', ['username' => 'testuser']);
    }

    public function test_signup_duplicate_username()
    {
        User::create([
            'username' => 'testuser',
            'password' => bcrypt('pass123'),
            'role' => 'player'
        ]);

        $response = $this->postJson('/api/v1/auth/signup', [
            'username' => 'testuser',
            'password' => 'pass123'
        ]);

        $response->assertStatus(400)
            ->assertJson([
                'status' => 'invalid',
                'message' => 'Username already exists'
            ]);
    }

    public function test_signin_success()
    {
        User::create([
            'username' => 'testuser',
            'password' => bcrypt('pass123'),
            'role' => 'player'
        ]);

        $response = $this->postJson('/api/v1/auth/signin', [
            'username' => 'testuser',
            'password' => 'pass123'
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['status', 'token'])
            ->assertJson(['status' => 'success']);
    }

    public function test_signin_failure()
    {
        User::create([
            'username' => 'testuser',
            'password' => bcrypt('pass123'),
            'role' => 'player'
        ]);

        $response = $this->postJson('/api/v1/auth/signin', [
            'username' => 'testuser',
            'password' => 'wrongpassword'
        ]);

        $response->assertStatus(401)
            ->assertJson([
                'status' => 'invalid',
                'message' => 'Wrong username or password'
            ]);
    }

    public function test_signout_success()
    {
        $user = User::create([
            'username' => 'testuser',
            'password' => bcrypt('pass123'),
            'role' => 'player'
        ]);

        $token = $user->createToken('test-token')->plainTextToken;

        $response = $this->postJson('/api/v1/auth/signout', [], [
            'Authorization' => 'Bearer ' . $token
        ]);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertCount(0, $user->tokens);
    }

    public function test_signout_unauthenticated()
    {
        $response = $this->postJson('/api/v1/auth/signout');

        $response->assertStatus(401);
    }
}
