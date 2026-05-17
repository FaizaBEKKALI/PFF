<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ChatController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public doctor routes
Route::get('/doctors', [DoctorController::class, 'index']);
Route::get('/doctors/top', [DoctorController::class, 'topRated']);
Route::get('/doctors/{doctor}', [DoctorController::class, 'show']);
Route::get('/doctors/{doctorId}/schedule', [ScheduleController::class, 'doctorSchedule']);
Route::get('/doctors/{doctorId}/slots', [ScheduleController::class, 'availableSlots']);
Route::get('/doctors/{doctorId}/reviews', [ReviewController::class, 'index']);
Route::get('/specialties', [AdminController::class, 'specialties']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Appointments
    Route::get('/appointments', [AppointmentController::class, 'index']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::get('/appointments/{appointment}', [AppointmentController::class, 'show']);
    Route::post('/appointments/{appointment}/confirm', [AppointmentController::class, 'confirm']);
    Route::post('/appointments/{appointment}/cancel', [AppointmentController::class, 'cancel']);
    Route::post('/appointments/{appointment}/complete', [AppointmentController::class, 'complete']);

    // Doctor routes
    Route::put('/doctors/{doctor}', [DoctorController::class, 'update']);
    Route::get('/doctor/stats', [DoctorController::class, 'stats']);

    // Schedule management
    Route::get('/schedule', [ScheduleController::class, 'index']);
    Route::post('/schedule', [ScheduleController::class, 'store']);

    // Reviews
    Route::post('/reviews', [ReviewController::class, 'store']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    // Chat messagerie
    Route::get('/chats', [ChatController::class, 'index']);
    Route::post('/chats', [ChatController::class, 'store']);
    Route::get('/chats/{chat}', [ChatController::class, 'show']);
    Route::post('/chats/{chat}/messages', [ChatController::class, 'sendMessage']);

    // Admin routes
    Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/doctors/{doctor}/verify', [AdminController::class, 'verifyDoctor']);
        Route::post('/users/{user}/suspend', [AdminController::class, 'suspendUser']);
        Route::post('/users/{user}/activate', [AdminController::class, 'activateUser']);
        Route::post('/specialties', [AdminController::class, 'createSpecialty']);
        Route::delete('/specialties/{specialty}', [AdminController::class, 'deleteSpecialty']);
    });
});
