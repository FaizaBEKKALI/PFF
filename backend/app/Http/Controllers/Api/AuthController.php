<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    /**
     * Register a new user (patient or doctor)
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'password' => ['required', 'confirmed', Password::min(8)],
            'role' => 'required|in:patient,doctor',
            'phone' => 'nullable|string|max:20',
            'city' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            // Doctor specific fields
            'specialty_id' => 'required_if:role,doctor|nullable|exists:specialties,id',
            'cin' => 'nullable|string',
            'description' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric|min:0',
            'cabinet_address' => 'nullable|string',
            'cabinet_consultation' => 'nullable|boolean',
            'home_consultation' => 'nullable|boolean',
            'video_consultation' => 'nullable|boolean',
            // Patient specific fields
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'phone' => $request->phone,
            'city' => $request->city ?? 'Ouarzazate',
            'address' => $request->address,
            'status' => $request->role === 'doctor' ? 'pending' : 'active',
        ]);

        if ($request->role === 'doctor') {
            Doctor::create([
                'user_id' => $user->id,
                'specialty_id' => $request->specialty_id,
                'cin' => $request->cin,
                'description' => $request->description,
                'consultation_fee' => $request->consultation_fee ?? 0,
                'cabinet_address' => $request->cabinet_address,
                'cabinet_consultation' => $request->cabinet_consultation ?? true,
                'home_consultation' => $request->home_consultation ?? false,
                'video_consultation' => $request->video_consultation ?? false,
            ]);
        } else {
            Patient::create([
                'user_id' => $user->id,
                'date_of_birth' => $request->date_of_birth,
                'gender' => $request->gender,
            ]);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'message' => 'Inscription réussie',
            'user' => $user->load($request->role === 'doctor' ? 'doctor.specialty' : 'patient'),
            'token' => $token,
        ], 201);
    }

    /**
     * Login
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json(['message' => 'Identifiants incorrects'], 401);
        }

        $user = Auth::user();

        if ($user->status === 'suspended') {
            return response()->json(['message' => 'Votre compte est suspendu'], 403);
        }

        if ($user->status === 'pending') {
            return response()->json(['message' => 'Votre compte est en attente de validation'], 403);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        $user->load($user->role === 'doctor' ? 'doctor.specialty' : ($user->role === 'patient' ? 'patient' : []));

        return response()->json([
            'message' => 'Connexion réussie',
            'user' => $user,
            'token' => $token,
        ]);
    }

    /**
     * Logout
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnexion réussie']);
    }

    /**
     * Get authenticated user
     */
    public function me(Request $request)
    {
        $user = $request->user();
        $user->load($user->role === 'doctor' ? 'doctor.specialty' : ($user->role === 'patient' ? 'patient' : []));
        return response()->json($user);
    }
}
