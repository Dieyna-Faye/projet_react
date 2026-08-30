<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GithubController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// --- Public ---
Route::post('/login', [AuthController::class, 'login']);

// --- Authenticated ---
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Users
    Route::get('/users', [UserController::class, 'index'])->middleware('role:manager,lead-developpeur');
    Route::middleware('role:manager')->group(function () {
        Route::post('/users', [UserController::class, 'store']);
        Route::patch('/users/{user}', [UserController::class, 'update']);
        Route::patch('/users/{user}/toggle-active', [UserController::class, 'toggleActive']);
    });

    // Projects
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::post('/projects', [ProjectController::class, 'store'])->middleware('role:manager');

    // Tasks
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store'])->middleware('role:lead-developpeur');
    Route::post('/tasks/{task}/assign', [TaskController::class, 'assign'])->middleware('role:lead-developpeur');
    Route::post('/tasks/{task}/take', [TaskController::class, 'take'])->middleware('role:developpeur');
    Route::post('/tasks/{task}/start', [TaskController::class, 'start'])->middleware('role:developpeur');
    Route::post('/tasks/{task}/complete', [TaskController::class, 'complete']);

    // GitHub
    Route::post('/tasks/{task}/github-branch', [GithubController::class, 'createBranch'])
        ->middleware('role:lead-developpeur,developpeur');
});
