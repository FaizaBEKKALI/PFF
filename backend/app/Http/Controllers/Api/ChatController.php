<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chat;
use App\Models\Message;
use App\Models\CustomNotification;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    /**
     * List all chat rooms of the authenticated user
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->isDoctor()) {
            $chats = Chat::where('doctor_id', $user->doctor->id)
                ->with(['patient.user', 'latestMessage'])
                ->orderByDesc('last_message_at')
                ->get();
        } elseif ($user->isPatient()) {
            $chats = Chat::where('patient_id', $user->patient->id)
                ->with(['doctor.user', 'latestMessage'])
                ->orderByDesc('last_message_at')
                ->get();
        } else {
            return response()->json([]);
        }

        return response()->json($chats);
    }

    /**
     * Start a new chat or retrieve an existing one
     */
    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->isPatient()) {
            $request->validate(['doctor_id' => 'required|exists:doctors,id']);
            $patientId = $user->patient->id;
            $doctorId = $request->doctor_id;
        } elseif ($user->isDoctor()) {
            $request->validate(['patient_id' => 'required|exists:patients,id']);
            $doctorId = $user->doctor->id;
            $patientId = $request->patient_id;
        } else {
            return response()->json(['message' => 'Rôle non autorisé'], 403);
        }

        $chat = Chat::firstOrCreate([
            'doctor_id' => $doctorId,
            'patient_id' => $patientId,
        ], [
            'last_message_at' => now(),
        ]);

        return response()->json($chat->load(['doctor.user', 'patient.user']));
    }

    /**
     * Show chat room details and load messages
     */
    public function show(Request $request, Chat $chat)
    {
        $user = $request->user();

        // Security check
        if ($user->isDoctor() && $chat->doctor_id !== $user->doctor->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }
        if ($user->isPatient() && $chat->patient_id !== $user->patient->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Mark incoming messages as read
        $chat->messages()
            ->where('sender_id', '!=', $user->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json($chat->load(['messages.sender', 'doctor.user', 'patient.user']));
    }

    /**
     * Send a message to a chat room
     */
    public function sendMessage(Request $request, Chat $chat)
    {
        $user = $request->user();

        // Security check
        if ($user->isDoctor() && $chat->doctor_id !== $user->doctor->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }
        if ($user->isPatient() && $chat->patient_id !== $user->patient->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $request->validate(['body' => 'required|string|max:1000']);

        $message = Message::create([
            'chat_id' => $chat->id,
            'sender_id' => $user->id,
            'body' => $request->body,
        ]);

        $chat->update(['last_message_at' => now()]);

        // Send a custom notification to the other user
        $recipientUserId = $user->isDoctor()
            ? $chat->patient->user_id
            : $chat->doctor->user_id;

        CustomNotification::create([
            'user_id' => $recipientUserId,
            'title' => 'Nouveau message',
            'body' => "{$user->name} vous a envoyé un message : \"" . mb_strimwidth($request->body, 0, 40, '...') . "\"",
            'type' => 'chat',
            'link' => $user->isDoctor() ? '/patient/chat' : '/doctor/chat',
        ]);

        return response()->json($message->load('sender'), 201);
    }
}
