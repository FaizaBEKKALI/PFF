<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\User;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    /**
     * List all verified doctors with filters
     */
    public function index(Request $request)
    {
        $query = Doctor::with(['user', 'specialty'])
            ->whereHas('user', fn($q) => $q->where('status', 'active'))
            ->where('is_verified', true);

        // Filter by specialty
        if ($request->filled('specialty_id')) {
            $query->where('specialty_id', $request->specialty_id);
        }

        // Filter by city
        if ($request->filled('city')) {
            $query->whereHas('user', fn($q) => $q->where('city', 'like', "%{$request->city}%"));
        }

        // Filter by consultation type
        if ($request->filled('type')) {
            match ($request->type) {
                'cabinet' => $query->where('cabinet_consultation', true),
                'home' => $query->where('home_consultation', true),
                'video' => $query->where('video_consultation', true),
                default => null,
            };
        }

        // Filter by price range
        if ($request->filled('min_price')) {
            $query->where('consultation_fee', '>=', $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('consultation_fee', '<=', $request->max_price);
        }

        // Filter by rating
        if ($request->filled('min_rating')) {
            $query->where('rating', '>=', $request->min_rating);
        }

        // Search by name
        if ($request->filled('search')) {
            $query->whereHas('user', fn($q) => $q->where('name', 'like', "%{$request->search}%"));
        }

        // Sort
        $sortBy = $request->get('sort_by', 'rating');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        return response()->json($query->paginate($request->get('per_page', 12)));
    }

    /**
     * Get top rated doctors
     */
    public function topRated()
    {
        $doctors = Doctor::with(['user', 'specialty'])
            ->where('is_verified', true)
            ->whereHas('user', fn($q) => $q->where('status', 'active'))
            ->orderByDesc('rating')
            ->limit(8)
            ->get();

        return response()->json($doctors);
    }

    /**
     * Show a single doctor
     */
    public function show(Doctor $doctor)
    {
        $doctor->load(['user', 'specialty', 'schedules', 'reviews.patient.user']);
        return response()->json($doctor);
    }

    /**
     * Update doctor profile
     */
    public function update(Request $request, Doctor $doctor)
    {
        $this->authorize('update', $doctor);

        $request->validate([
            'description' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric|min:0',
            'home_fee' => 'nullable|numeric|min:0',
            'video_fee' => 'nullable|numeric|min:0',
            'cabinet_consultation' => 'nullable|boolean',
            'home_consultation' => 'nullable|boolean',
            'video_consultation' => 'nullable|boolean',
            'cabinet_address' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'experience_years' => 'nullable|integer|min:0',
        ]);

        $doctor->update($request->only([
            'description', 'consultation_fee', 'home_fee', 'video_fee',
            'cabinet_consultation', 'home_consultation', 'video_consultation',
            'cabinet_address', 'latitude', 'longitude', 'experience_years',
        ]));

        // Update user info too
        if ($request->has('name') || $request->has('phone') || $request->has('city')) {
            $doctor->user->update($request->only(['name', 'phone', 'city', 'address']));
        }

        return response()->json([
            'message' => 'Profil mis à jour',
            'doctor' => $doctor->load(['user', 'specialty']),
        ]);
    }

    /**
     * Get doctor's dashboard stats
     */
    public function stats(Request $request)
    {
        $doctor = $request->user()->doctor;

        $stats = [
            'total_appointments' => $doctor->appointments()->count(),
            'today_appointments' => $doctor->appointments()->whereDate('appointment_date', today())->count(),
            'total_patients' => $doctor->total_patients,
            'total_reviews' => $doctor->total_reviews,
            'rating' => $doctor->rating,
            'revenue' => $doctor->payments()->where('status', 'paid')->sum('amount'),
            'pending_appointments' => $doctor->appointments()->where('status', 'pending')->count(),
            'completed_appointments' => $doctor->appointments()->where('status', 'completed')->count(),
        ];

        return response()->json($stats);
    }
}
