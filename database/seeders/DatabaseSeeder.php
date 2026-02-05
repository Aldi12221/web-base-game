<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $users = [
            ['username' => 'admin1', 'password' => 'hellouniverse1!hellouniverse1!', 'role' => 'admin'],
            ['username' => 'admin2', 'password' => 'hellouniverse2!', 'role' => 'admin'],
            ['username' => 'dev1', 'password' => 'hellobyte1!', 'role' => 'developer'],
            ['username' => 'dev2', 'password' => 'hellobyte2!', 'role' => 'developer'],
            ['username' => 'player1', 'password' => 'helloworld1!', 'role' => 'player'],
            ['username' => 'player2', 'password' => 'helloworld2!', 'role' => 'player'],
        ];

        foreach ($users as $user) {
            User::create([
                'username' => $user['username'],
                'password' => Hash::make($user['password']),
                'role' => $user['role'],
            ]);
        }
    }
}
