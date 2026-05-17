<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Doctor extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id', 'specialty_id', 'cin', 'description', 'consultation_fee', 'home_fee', 'video_fee',
        'cabinet_consultation', 'home_consultation', 'video_consultation', 'cabinet_address',
        'latitude', 'longitude', 'diplomas', 'languages', 'experience_years',
        'rating', 'total_reviews', 'total_patients', 'is_verified', 'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'diplomas' => 'array',
            'languages' => 'array',
            'cabinet_consultation' => 'boolean',
            'home_consultation' => 'boolean',
            'video_consultation' => 'boolean',
            'is_verified' => 'boolean',
            'verified_at' => 'datetime',
            'consultation_fee' => 'decimal:2',
            'home_fee' => 'decimal:2',
            'video_fee' => 'decimal:2',
        ];
    }

    public function user() { return $this->belongsTo(User::class); }
    public function specialty() { return $this->belongsTo(Specialty::class); }
    public function schedules() { return $this->hasMany(Schedule::class); }
    public function appointments() { return $this->hasMany(Appointment::class); }
    public function reviews() { return $this->hasMany(Review::class); }
    public function chats() { return $this->hasMany(Chat::class); }
    public function prescriptions() { return $this->hasMany(Prescription::class); }
    public function payments() { return $this->hasMany(Payment::class); }
}
