<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Specialty extends Model
{
    use HasFactory;

    protected $fillable = ['name_fr', 'name_ar', 'slug', 'icon', 'description', 'is_active'];

    public function doctors() { return $this->hasMany(Doctor::class); }
}
