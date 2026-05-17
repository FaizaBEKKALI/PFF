<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Patient extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id', 'date_of_birth', 'gender', 'blood_type', 'allergies',
        'medical_history', 'emergency_contact', 'insurance_number',
    ];

    protected function casts(): array
    {
        return ['date_of_birth' => 'date'];
    }

    public function user() { return $this->belongsTo(User::class); }
    public function appointments() { return $this->hasMany(Appointment::class); }
    public function reviews() { return $this->hasMany(Review::class); }
    public function chats() { return $this->hasMany(Chat::class); }
    public function prescriptions() { return $this->hasMany(Prescription::class); }
    public function payments() { return $this->hasMany(Payment::class); }
}
