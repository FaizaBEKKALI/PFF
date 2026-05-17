<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Specialty;
use App\Models\Schedule;
use App\Models\Appointment;
use App\Models\Review;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create specialties
        $specialties = [
            ['name_fr' => 'Médecine Générale', 'name_ar' => 'طب عام', 'slug' => 'medecine-generale', 'icon' => 'stethoscope'],
            ['name_fr' => 'Dentiste', 'name_ar' => 'طب الأسنان', 'slug' => 'dentiste', 'icon' => 'tooth'],
            ['name_fr' => 'Cardiologue', 'name_ar' => 'أمراض القلب', 'slug' => 'cardiologue', 'icon' => 'heart-pulse'],
            ['name_fr' => 'Dermatologue', 'name_ar' => 'الأمراض الجلدية', 'slug' => 'dermatologue', 'icon' => 'scan'],
            ['name_fr' => 'Pédiatre', 'name_ar' => 'طب الأطفال', 'slug' => 'pediatre', 'icon' => 'baby'],
            ['name_fr' => 'Ophtalmologue', 'name_ar' => 'طب العيون', 'slug' => 'ophtalmologue', 'icon' => 'eye'],
            ['name_fr' => 'Gynécologue', 'name_ar' => 'طب النساء', 'slug' => 'gynecologue', 'icon' => 'heart'],
            ['name_fr' => 'ORL', 'name_ar' => 'الأنف والأذن والحنجرة', 'slug' => 'orl', 'icon' => 'ear'],
            ['name_fr' => 'Orthopédiste', 'name_ar' => 'جراحة العظام', 'slug' => 'orthopediste', 'icon' => 'bone'],
            ['name_fr' => 'Psychiatre', 'name_ar' => 'الطب النفسي', 'slug' => 'psychiatre', 'icon' => 'brain'],
        ];

        foreach ($specialties as $s) {
            Specialty::create($s);
        }

        // Create admin
        User::create([
            'name' => 'Admin Tabib',
            'email' => 'admin@tabib.ma',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'status' => 'active',
            'city' => 'Ouarzazate',
            'phone' => '0600000000',
            'email_verified_at' => now(),
        ]);

        // Create doctors
        $doctorNames = [
            'Dr. Ahmed Benali', 'Dr. Fatima Zahra', 'Dr. Mohamed Ouarzazi',
            'Dr. Khadija Amrani', 'Dr. Youssef Bouazza', 'Dr. Salma Tahiri',
            'Dr. Omar Idrissi', 'Dr. Zineb Nachit',
        ];

        $doctorPhotos = [
            'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1582750433449-6493b2160144?auto=format&fit=crop&q=80&w=300',
            'https://images.unsplash.com/photo-1643297654416-05795d62e39c?auto=format&fit=crop&q=80&w=300',
        ];

        foreach ($doctorNames as $i => $name) {
            $user = User::create([
                'name' => $name,
                'email' => 'doctor' . ($i + 1) . '@tabib.ma',
                'password' => Hash::make('password'),
                'role' => 'doctor',
                'status' => 'active',
                'city' => 'Ouarzazate',
                'phone' => '06' . str_pad($i + 1, 8, '0', STR_PAD_LEFT),
                'avatar' => $doctorPhotos[$i],
                'email_verified_at' => now(),
            ]);

            $doctor = Doctor::create([
                'user_id' => $user->id,
                'specialty_id' => ($i % count($specialties)) + 1,
                'description' => "Médecin spécialiste avec plus de " . rand(5, 25) . " ans d'expérience à Ouarzazate.",
                'consultation_fee' => rand(15, 50) * 10,
                'home_fee' => rand(25, 60) * 10,
                'video_fee' => rand(10, 40) * 10,
                'cabinet_consultation' => true,
                'home_consultation' => rand(0, 1),
                'video_consultation' => rand(0, 1),
                'cabinet_address' => 'Avenue Mohammed V, Ouarzazate',
                'latitude' => 30.9200 + (rand(-100, 100) / 10000),
                'longitude' => -6.8930 + (rand(-100, 100) / 10000),
                'experience_years' => rand(5, 25),
                'rating' => rand(35, 50) / 10,
                'total_reviews' => rand(10, 100),
                'total_patients' => rand(50, 500),
                'is_verified' => true,
                'verified_at' => now(),
            ]);

            // Create schedules for each doctor
            $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
            foreach ($days as $day) {
                Schedule::create([
                    'doctor_id' => $doctor->id,
                    'day_of_week' => $day,
                    'start_time' => '09:00',
                    'end_time' => '17:00',
                    'slot_duration' => 30,
                    'is_active' => true,
                ]);
            }
        }

        // Create patients
        $patientNames = ['Amine Khalil', 'Sara Bennani', 'Hassan Ait Ali', 'Nadia Moussaoui', 'Rachid Ouahbi'];

        foreach ($patientNames as $i => $name) {
            $user = User::create([
                'name' => $name,
                'email' => 'patient' . ($i + 1) . '@tabib.ma',
                'password' => Hash::make('password'),
                'role' => 'patient',
                'status' => 'active',
                'city' => 'Ouarzazate',
                'phone' => '07' . str_pad($i + 1, 8, '0', STR_PAD_LEFT),
                'email_verified_at' => now(),
            ]);

            Patient::create([
                'user_id' => $user->id,
                'date_of_birth' => now()->subYears(rand(20, 60)),
                'gender' => $i % 2 === 0 ? 'male' : 'female',
            ]);
        }

        // Retrieve all doctors and patients
        $doctors = Doctor::all();
        $patients = Patient::all();

        // Create some historical appointments and corresponding payments
        foreach ($doctors as $doctor) {
            // Seed 4-8 random appointments per doctor
            $seededPatients = $patients->random(rand(3, 5));
            foreach ($seededPatients as $patient) {
                $status = ['pending', 'confirmed', 'completed', 'cancelled'][rand(0, 3)];
                $date = now()->addDays(rand(-15, 15))->format('Y-m-d');
                $time = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'][rand(0, 5)];
                $type = ['cabinet', 'home', 'video'][rand(0, 2)];
                $fee = match ($type) {
                    'home' => $doctor->home_fee ?? $doctor->consultation_fee,
                    'video' => $doctor->video_fee ?? $doctor->consultation_fee,
                    default => $doctor->consultation_fee,
                };

                $appointment = Appointment::create([
                    'doctor_id' => $doctor->id,
                    'patient_id' => $patient->id,
                    'appointment_date' => $date,
                    'appointment_time' => $time,
                    'type' => $type,
                    'status' => $status,
                    'reason' => 'Consultation de suivi médical régulier.',
                    'fee' => $fee,
                    'confirmed_at' => in_array($status, ['confirmed', 'completed']) ? now()->subMinutes(rand(10, 120)) : null,
                    'completed_at' => $status === 'completed' ? now()->subMinutes(rand(5, 60)) : null,
                    'cancelled_at' => $status === 'cancelled' ? now() : null,
                ]);

                // Create payment
                $paymentStatus = match ($status) {
                    'completed' => 'paid',
                    'cancelled' => 'failed',
                    default => 'pending',
                };

                \App\Models\Payment::create([
                    'appointment_id' => $appointment->id,
                    'patient_id' => $patient->id,
                    'doctor_id' => $doctor->id,
                    'amount' => $fee,
                    'status' => $paymentStatus,
                    'method' => ['cash', 'card', 'online'][rand(0, 2)],
                ]);

                // Seed some reviews for completed appointments
                if ($status === 'completed' && rand(0, 1)) {
                    Review::create([
                        'doctor_id' => $doctor->id,
                        'patient_id' => $patient->id,
                        'appointment_id' => $appointment->id,
                        'rating' => rand(4, 5),
                        'comment' => ['Excellent médecin, très professionnel.', 'Très bon accueil, explications claires.', 'Médecin à l\'écoute et très humain.', 'Cabinet propre, rendez-vous à l\'heure.'][rand(0, 3)],
                        'is_visible' => true,
                    ]);
                }
            }
        }
    }
}
