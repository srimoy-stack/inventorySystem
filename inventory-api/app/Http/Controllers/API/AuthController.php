<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Exception;

class AuthController extends Controller
{
    use ApiResponseTrait;

    /**
     * User Registration
     */
    public function register(Request $request)
    {
        try {
            $validated = $request->validate([
                'name'      => 'required|string|max:255',
                'email'     => 'required|email|unique:users,email',
                'password'  => 'required|string|min:8|confirmed',
            ]);

            $user = User::create([
                'name'     => $validated['name'],
                'email'    => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return $this->createdResponse(
                [
                    'user'  => $user,
                    'token' => $token,
                    'token_type' => 'Bearer',
                ],
                'User registered successfully'
            );
        } catch (ValidationException $e) {
            return $this->errorResponse(
                'Validation errors',
                422,
                $e->errors()
            );
        } catch (Exception $e) {
            Log::error('Registration failed: ' . $e->getMessage());
            return $this->errorResponse('Registration failed. Please try again.', 500);
        }
    }

    /**
     * User Login
     */
    public function login(Request $request)
    {
        try {
            $validated = $request->validate([
                'email'    => 'required|email',
                'password' => 'required|string',
            ]);

            $user = User::where('email', $validated['email'])->first();

            if (!$user || !Hash::check($validated['password'], $user->password)) {
                return $this->errorResponse('Invalid credentials', 401);
            }

            $token = $user->createToken('auth_token')->plainTextToken;

            return $this->successResponse(
                [
                    'user'  => $user,
                    'token' => $token,
                    'token_type' => 'Bearer',
                ],
                'Login successful'
            );
        } catch (ValidationException $e) {
            return $this->errorResponse(
                'Validation errors',
                422,
                $e->errors()
            );
        } catch (Exception $e) {
            Log::error('Login failed: ' . $e->getMessage());
            return $this->errorResponse('Login failed. Please try again.', 500);
        }
    }

    /**
     * Logout User
     */
    public function logout(Request $request)
    {
        try {
            $request->user()->tokens()->delete();

            return $this->successResponse(null, 'Logout successful');
        } catch (Exception $e) {
            Log::error('Logout failed: ' . $e->getMessage());
            return $this->errorResponse('Logout failed. Please try again.', 500);
        }
    }
}