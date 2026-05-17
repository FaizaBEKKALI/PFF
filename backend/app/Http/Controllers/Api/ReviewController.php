<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($doctorId)
    {
        $reviews = Review::with(['patient.user'])
            ->where('doctor_id', $doctorId)
            ->where('is_visible', true)
            ->latest()
            ->paginate(10);
        return response()->json($reviews);
    }

    public function store(Request $request)
    {
        $request->validate([
            'appointment_id' => 'required|exists:appointments,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $appointment = \App\Models\Appointment::findOrFail($request->appointment_id);

        if ($appointment->status !== 'completed') {
            return response()->json(['message' => 'Rendez-vous non terminé'], 422);
        }
        if ($appointment->review) {
            return response()->json(['message' => 'Déjà évalué'], 422);
        }

        $review = Review::create([
            'doctor_id' => $appointment->doctor_id,
            'patient_id' => $request->user()->patient->id,
            'appointment_id' => $appointment->id,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        $doctor = $appointment->doctor;
        $doctor->total_reviews = $doctor->reviews()->count();
        $doctor->rating = $doctor->reviews()->avg('rating');
        $doctor->save();

        return response()->json(['message' => 'Avis envoyé', 'review' => $review], 201);
    }
}
