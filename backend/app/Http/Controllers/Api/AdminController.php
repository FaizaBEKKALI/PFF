<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function stats()
    {
        $isSqlite = \DB::connection()->getDriverName() === 'sqlite';
        $monthExpr = $isSqlite ? 'CAST(strftime("%m", appointment_date) AS INTEGER)' : 'MONTH(appointment_date)';

        return response()->json([
            'total_doctors' => Doctor::count(),
            'total_patients' => Patient::count(),
            'total_appointments' => Appointment::count(),
            'today_appointments' => Appointment::whereDate('appointment_date', today())->count(),
            'pending_doctors' => User::where('role', 'doctor')->where('status', 'pending')->count(),
            'total_revenue' => \App\Models\Payment::where('status', 'paid')->sum('amount'),
            'appointments_by_status' => [
                'pending' => Appointment::where('status', 'pending')->count(),
                'confirmed' => Appointment::where('status', 'confirmed')->count(),
                'completed' => Appointment::where('status', 'completed')->count(),
                'cancelled' => Appointment::where('status', 'cancelled')->count(),
            ],
            'monthly_appointments' => Appointment::selectRaw("$monthExpr as month, COUNT(*) as count")
                ->whereYear('appointment_date', now()->year)
                ->groupByRaw($monthExpr)
                ->pluck('count', 'month'),
        ]);
    }

    /**
     * List all users
     */
    public function users(Request $request)
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            });
        }

        return response()->json($query->with(['doctor.specialty', 'patient'])->paginate(20));
    }

    /**
     * Verify a doctor account
     */
    public function verifyDoctor(Doctor $doctor)
    {
        $doctor->update(['is_verified' => true, 'verified_at' => now()]);
        $doctor->user->update(['status' => 'active']);

        \App\Models\CustomNotification::create([
            'user_id' => $doctor->user_id,
            'title' => 'Compte vérifié',
            'body' => 'Votre compte médecin a été vérifié avec succès. Vous pouvez maintenant recevoir des rendez-vous.',
            'type' => 'system',
        ]);

        return response()->json(['message' => 'Médecin vérifié avec succès']);
    }

    /**
     * Suspend a user account
     */
    public function suspendUser(User $user)
    {
        $user->update(['status' => 'suspended']);
        return response()->json(['message' => 'Compte suspendu']);
    }

    /**
     * Activate a user account
     */
    public function activateUser(User $user)
    {
        $user->update(['status' => 'active']);
        return response()->json(['message' => 'Compte activé']);
    }

    /**
     * List all specialties
     */
    public function specialties()
    {
        return response()->json(\App\Models\Specialty::withCount('doctors')->get());
    }

    /**
     * Create a specialty
     */
    public function createSpecialty(Request $request)
    {
        $request->validate([
            'name_fr' => 'required|string|max:255',
            'name_ar' => 'nullable|string|max:255',
            'icon' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $specialty = \App\Models\Specialty::create([
            'name_fr' => $request->name_fr,
            'name_ar' => $request->name_ar,
            'slug' => \Illuminate\Support\Str::slug($request->name_fr),
            'icon' => $request->icon,
            'description' => $request->description,
        ]);

        return response()->json($specialty, 201);
    }

    /**
     * Delete a specialty
     */
    public function deleteSpecialty(\App\Models\Specialty $specialty)
    {
        $specialty->delete();
        return response()->json(['message' => 'Spécialité supprimée']);
    }
}
