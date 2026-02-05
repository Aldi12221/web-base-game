<?php

use App\Http\Controllers\Api\v1\AuthController;
use App\Http\Controllers\Api\v1\UserController;
use App\Http\Controllers\Api\v1\GameController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::post('signup', [AuthController::class, 'signup']);
        Route::post('signin', [AuthController::class, 'signin']);
        Route::post('signout', [AuthController::class, 'signout'])->middleware('auth:sanctum');
    });

    // Public game routes
    Route::get('games', [GameController::class, 'index']);
    Route::get('games/{slug}', [GameController::class, 'show']);
    Route::get('games/{slug}/scores', [GameController::class, 'getScores']);

    Route::middleware(['auth:sanctum', 'blocked'])->group(function () {
        // Admin only routes
        Route::middleware('admin')->group(function () {
            Route::get('admins', [UserController::class, 'indexAdmins']);
            Route::get('users', [UserController::class, 'index']); // List users
            Route::post('users', [UserController::class, 'store']); // Create user
            Route::put('users/{id}', [UserController::class, 'update']);
            Route::delete('users/{id}', [UserController::class, 'destroy']);
        });

        // Game management routes
        Route::post('games', [GameController::class, 'store']);
        Route::post('games/{slug}/upload', [GameController::class, 'upload']);
        Route::put('games/{slug}', [GameController::class, 'update']);
        Route::delete('games/{slug}', [GameController::class, 'destroy']);
        Route::post('games/{slug}/scores', [GameController::class, 'postScore']);

        // Authenticated user routes
        Route::get('users/{username}', [UserController::class, 'show']);
        Route::get('/user', function (Request $request) {
            return $request->user();
        });
    });

   
    Route::get('/games/{slug}/{version}/{path?}', [GameController::class, 'serveFile'])->where('path', '.*');
});
