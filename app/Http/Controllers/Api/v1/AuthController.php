<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function signup(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|min:4|max:60|unique:users,username',
            'password' => 'required|min:5|max:10',
        ]);

        if ($validator->fails()) {
            // Check if failure is due to uniqueness
            if ($validator->errors()->has('username') && Str::contains($validator->errors()->first('username'), 'taken')) {
                return response()->json([
                    'status' => 'invalid',
                    'message' => 'Username already exists'
                ], 400);
            }

            // General validation error structure per spec
            $violations = [];
            foreach ($validator->errors()->messages() as $field => $messages) {
                $violations[$field] = ['message' => $messages[0]];
            }

            return response()->json([
                'status' => 'invalid',
                'message' => 'Request body is not valid.',
                'violations' => $violations
            ], 400);
        }

        $user = User::create([
            'username' => $request->username,
            'password' => Hash::make($request->password),
            'role' => 'player', // Default role for signup usually player? Spec doesn't specify, assumes new user = player usually.
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'token' => $token
        ], 201);
    }

    public function signin(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            // Spec doesn't explicitly detail 400 for signin validation, but likely same.
            // But usually signin just returns 401 if fails.
        }

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'status' => 'invalid',
                'message' => 'Wrong username or password'
            ], 401);
        }

        $user->update(['last_login_at' => now()]);
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'token' => $token
        ]);
    }

    public function signout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status' => 'success'
        ]);
    }
}
