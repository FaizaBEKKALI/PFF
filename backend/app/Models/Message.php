<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    use HasFactory;

    protected $fillable = ['chat_id', 'sender_id', 'body', 'attachment', 'attachment_type', 'read_at'];

    protected function casts(): array
    {
        return ['read_at' => 'datetime'];
    }

    public function chat() { return $this->belongsTo(Chat::class); }
    public function sender() { return $this->belongsTo(User::class, 'sender_id'); }
}
