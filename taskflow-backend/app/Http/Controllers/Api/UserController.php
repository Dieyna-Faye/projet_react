<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->isManager()) {
            return response()->json(User::with('project')->orderBy('name')->get());
        }

        // A lead dev only needs to see the developers of their own project,
        // e.g. to assign them a task.
        if ($user->isLeadDev()) {
            return response()->json(
                User::where('project_id', $user->project_id)
                    ->where('role', 'developpeur')
                    ->orderBy('name')
                    ->get()
            );
        }

        return response()->json([], 403);
    }

    /**
     * The manager creates a user, assigns a role (never "manager") and,
     * optionally, a project.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'role' => [
                'required',
                Rule::in(['lead-developpeur', 'developpeur']), // "manager" is never assignable
            ],
            'project_id' => ['nullable', 'exists:projects,id'],
        ]);

        $temporaryPassword = Str::random(12);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => $data['role'],
            'project_id' => $data['project_id'] ?? null,
            'password' => Hash::make($temporaryPassword),
            'must_change_password' => true,
            'is_active' => true,
        ]);

        return response()->json([
            'user' => $user,
            // In production this would be emailed rather than returned.
            'temporary_password' => $temporaryPassword,
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'role' => ['sometimes', Rule::in(['lead-developpeur', 'developpeur'])],
            'project_id' => ['sometimes', 'nullable', 'exists:projects,id'],
        ]);

        $user->update($data);

        return response()->json($user);
    }

    /**
     * A manager can activate or deactivate a user.
     */
    public function toggleActive(Request $request, User $user)
    {
        if ($user->isManager()) {
            return response()->json(['message' => 'Impossible de désactiver un manager.'], 422);
        }

        $user->update(['is_active' => ! $user->is_active]);

        return response()->json($user);
    }
}
