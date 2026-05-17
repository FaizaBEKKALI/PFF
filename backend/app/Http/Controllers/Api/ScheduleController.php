<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    /**
     * Get doctor's schedule
     */
    public function index(Request $request)
    {
        $doctor = $request->user()->doctor;
        return response()->json($doctor->schedules);
    }

    /**
     * Get schedule for a specific doctor (public)
     */
    public function doctorSchedule($doctorId)
    {
        $schedules = Schedule::where('doctor_id', $doctorId)
            ->where('is_active', true)
            ->get();

        return response()->json($schedules);
    }

    /**
     * Create or update schedule
     */
    public function store(Request $request)
    {
        $request->validate([
            'schedules' => 'required|array',
            'schedules.*.day_of_week' => 'required|in:monday,tuesday,wednesday,thursday,friday,saturday,sunday',
            'schedules.*.start_time' => 'required|date_format:H:i',
            'schedules.*.end_time' => 'required|date_format:H:i|after:schedules.*.start_time',
            'schedules.*.slot_duration' => 'nullable|integer|min:10|max:120',
            'schedules.*.is_active' => 'nullable|boolean',
        ]);

        $doctor = $request->user()->doctor;

        // Delete existing schedules and recreate
        $doctor->schedules()->delete();

        $schedules = [];
        foreach ($request->schedules as $s) {
            $schedules[] = Schedule::create([
                'doctor_id' => $doctor->id,
                'day_of_week' => $s['day_of_week'],
                'start_time' => $s['start_time'],
                'end_time' => $s['end_time'],
                'slot_duration' => $s['slot_duration'] ?? 30,
                'is_active' => $s['is_active'] ?? true,
            ]);
        }

        return response()->json([
            'message' => 'Horaires mis à jour',
            'schedules' => $schedules,
        ]);
    }

    /**
     * Get available slots for a doctor on a specific date
     */
    public function availableSlots(Request $request, $doctorId)
    {
        $request->validate(['date' => 'required|date|after_or_equal:today']);

        $date = $request->date;
        $dayOfWeek = strtolower(\Carbon\Carbon::parse($date)->format('l'));

        $schedule = Schedule::where('doctor_id', $doctorId)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_active', true)
            ->first();

        if (!$schedule) {
            return response()->json(['slots' => [], 'message' => 'Pas de disponibilité ce jour']);
        }

        // Generate time slots
        $slots = [];
        $start = \Carbon\Carbon::parse($schedule->start_time);
        $end = \Carbon\Carbon::parse($schedule->end_time);

        while ($start->lt($end)) {
            $slots[] = $start->format('H:i');
            $start->addMinutes($schedule->slot_duration);
        }

        // Remove booked slots
        $bookedSlots = \App\Models\Appointment::where('doctor_id', $doctorId)
            ->where('appointment_date', $date)
            ->whereIn('status', ['pending', 'confirmed'])
            ->pluck('appointment_time')
            ->map(fn($t) => \Carbon\Carbon::parse($t)->format('H:i'))
            ->toArray();

        $availableSlots = array_values(array_diff($slots, $bookedSlots));

        return response()->json(['slots' => $availableSlots]);
    }
}
