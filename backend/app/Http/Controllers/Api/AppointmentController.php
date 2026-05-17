<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\CustomNotification;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    /**
     * List appointments for the authenticated user
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Appointment::with(['doctor.user', 'doctor.specialty', 'patient.user']);

        if ($user->isDoctor()) {
            $query->where('doctor_id', $user->doctor->id);
        } elseif ($user->isPatient()) {
            $query->where('patient_id', $user->patient->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('date')) {
            $query->whereDate('appointment_date', $request->date);
        }

        $query->orderByDesc('appointment_date')->orderByDesc('appointment_time');

        return response()->json($query->paginate($request->get('per_page', 15)));
    }

    /**
     * Create a new appointment (patient only)
     */
    public function store(Request $request)
    {
        $request->validate([
            'doctor_id' => 'required|exists:doctors,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'appointment_time' => 'required|date_format:H:i',
            'type' => 'required|in:cabinet,home,video',
            'reason' => 'nullable|string|max:500',
        ]);

        $patient = $request->user()->patient;

        // Check if slot is available
        $exists = Appointment::where('doctor_id', $request->doctor_id)
            ->where('appointment_date', $request->appointment_date)
            ->where('appointment_time', $request->appointment_time)
            ->whereIn('status', ['pending', 'confirmed'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Ce créneau est déjà réservé'], 422);
        }

        $doctor = \App\Models\Doctor::findOrFail($request->doctor_id);
        $fee = match ($request->type) {
            'home' => $doctor->home_fee ?? $doctor->consultation_fee,
            'video' => $doctor->video_fee ?? $doctor->consultation_fee,
            default => $doctor->consultation_fee,
        };

        $appointment = Appointment::create([
            'doctor_id' => $request->doctor_id,
            'patient_id' => $patient->id,
            'appointment_date' => $request->appointment_date,
            'appointment_time' => $request->appointment_time,
            'type' => $request->type,
            'reason' => $request->reason,
            'fee' => $fee,
            'status' => 'pending',
        ]);

        // Create pending payment record
        \App\Models\Payment::create([
            'appointment_id' => $appointment->id,
            'patient_id' => $appointment->patient_id,
            'doctor_id' => $appointment->doctor_id,
            'amount' => $fee,
            'status' => 'pending',
            'method' => 'cash',
        ]);

        // Notify doctor
        CustomNotification::create([
            'user_id' => $doctor->user_id,
            'title' => 'Nouveau rendez-vous',
            'body' => "Un nouveau rendez-vous a été demandé par {$request->user()->name}",
            'type' => 'appointment',
            'link' => "/doctor/appointments/{$appointment->id}",
        ]);

        return response()->json([
            'message' => 'Rendez-vous créé avec succès',
            'appointment' => $appointment->load(['doctor.user', 'patient.user']),
        ], 201);
    }

    /**
     * Show a single appointment
     */
    public function show(Appointment $appointment)
    {
        $appointment->load(['doctor.user', 'doctor.specialty', 'patient.user', 'review', 'prescription']);
        return response()->json($appointment);
    }

    /**
     * Confirm an appointment (doctor only)
     */
    public function confirm(Appointment $appointment)
    {
        $appointment->update([
            'status' => 'confirmed',
            'confirmed_at' => now(),
        ]);

        CustomNotification::create([
            'user_id' => $appointment->patient->user_id,
            'title' => 'Rendez-vous confirmé',
            'body' => "Votre rendez-vous du {$appointment->appointment_date->format('d/m/Y')} a été confirmé",
            'type' => 'appointment',
        ]);

        return response()->json(['message' => 'Rendez-vous confirmé', 'appointment' => $appointment]);
    }

    /**
     * Cancel an appointment
     */
    public function cancel(Request $request, Appointment $appointment)
    {
        $request->validate(['cancellation_reason' => 'nullable|string']);

        $appointment->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
            'cancellation_reason' => $request->cancellation_reason,
        ]);

        // Mark payment as failed
        if ($appointment->payment) {
            $appointment->payment->update(['status' => 'failed']);
        }

        // Notify the other party
        $notifyUserId = $request->user()->isDoctor()
            ? $appointment->patient->user_id
            : $appointment->doctor->user_id;

        CustomNotification::create([
            'user_id' => $notifyUserId,
            'title' => 'Rendez-vous annulé',
            'body' => "Le rendez-vous du {$appointment->appointment_date->format('d/m/Y')} a été annulé",
            'type' => 'appointment',
        ]);

        return response()->json(['message' => 'Rendez-vous annulé', 'appointment' => $appointment]);
    }

    /**
     * Complete an appointment (doctor only)
     */
    public function complete(Appointment $appointment)
    {
        $appointment->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        // Update doctor stats
        $doctor = $appointment->doctor;
        $doctor->increment('total_patients');

        // Mark or create payment as paid
        $appointment->payment()->updateOrCreate(
            ['appointment_id' => $appointment->id],
            [
                'patient_id' => $appointment->patient_id,
                'doctor_id' => $appointment->doctor_id,
                'amount' => $appointment->fee,
                'status' => 'paid',
                'method' => 'cash',
            ]
        );

        return response()->json(['message' => 'Rendez-vous terminé', 'appointment' => $appointment]);
    }
}
