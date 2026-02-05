<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
            'blocked' => \App\Http\Middleware\CheckUserBlocked::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e, $request) {
            if ($request->is('api/*')) {
                // Check if token exists in header or requestbody
                $token = $request->bearerToken() ?: $request->input('token');

                return response()->json([
                    'status' => 'unauthenticated',
                    'message' => $token ? 'Invalid token' : 'Missing token'
                ], 401);
            }
        });

        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException $e, $request) {
            if ($request->is('api/*')) {
                $user = $request->user();
                if ($user && $user->is_blocked) {
                    return response()->json([
                        'status' => 'blocked',
                        'message' => 'User blocked',
                        'reason' => $user->block_reason
                    ], 403);
                }

                return response()->json([
                    'status' => 'forbidden',
                    'message' => 'You are not the administrator' // Default for middleware or other access denied
                ], 403);
            }
        });

        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'status' => 'not-found',
                    'message' => 'Not found'
                ], 404);
            }
        });
    })->create();
