<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Project::with(['leadDev', 'developers']);

        // Non-managers only see the project they belong to.
        if (! $user->isManager()) {
            $query->where(function ($q) use ($user) {
                $q->where('lead_dev_id', $user->id)
                  ->orWhere('id', $user->project_id);
            });
        }

        return response()->json($query->get());
    }

    /**
     * The manager creates a project. Every project must have exactly
     * one lead dev, chosen among users with the lead-developpeur role.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'lead_dev_id' => ['required', 'exists:users,id'],
            'github_repo' => ['nullable', 'string'],
        ]);

        $leadDev = \App\Models\User::findOrFail($data['lead_dev_id']);

        if (! $leadDev->isLeadDev()) {
            return response()->json([
                'message' => "L'utilisateur choisi n'a pas le rôle lead-developpeur.",
            ], 422);
        }

        $project = Project::create([
            ...$data,
            'manager_id' => $request->user()->id,
        ]);

        $leadDev->update(['project_id' => $project->id]);

        return response()->json($project->load('leadDev'), 201);
    }

    public function show(Project $project)
    {
        return response()->json($project->load(['leadDev', 'developers', 'tasks']));
    }
}
