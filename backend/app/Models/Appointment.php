<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Appointment extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'doctor_id', 'patient_id', 'appointment_date', 'appointment_time', 'type', 'status',
        'reason', 'notes', 'doctor_notes', 'fee', 'cancellation_reason',
        'confirmed_at', 'cancelled_at', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'appointment_date' => 'date',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'completed_at' => 'datetime',
            'fee' => 'decimal:2',
        ];
    }

    public function doctor() { return $this->belongsTo(Doctor::class); }
    public function patient() { return $this->belongsTo(Patient::class); }
    public function review() { return $this->hasOne(Review::class); }
    public function payment() { return $this->hasOne(Payment::class); }
    public function prescription() { return $this->hasOne(Prescription::class); }
}
