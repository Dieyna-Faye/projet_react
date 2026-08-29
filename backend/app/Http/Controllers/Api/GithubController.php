<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GithubController extends Controller
{
    /**
     * Creates a working branch on the project's GitHub repo from a task.
     * Requires GITHUB_TOKEN in .env and the project to have a github_repo
     * set as "owner/repo".
     */
    public function createBranch(Request $request, Task $task)
    {
        $repo = $task->project->github_repo;
        $token = config('services.github.token');

        if (! $repo || ! $token) {
            return response()->json([
                'message' => "Dépôt GitHub non configuré pour ce projet.",
            ], 422);
        }

        $branchName = 'task-'.$task->id.'-'.Str::slug($task->title);

        try {
            // 1. Get the SHA of the default branch (main) to branch from.
            $ref = Http::withToken($token)
                ->get("https://api.github.com/repos/{$repo}/git/ref/heads/main")
                ->throw()
                ->json();

            $sha = $ref['object']['sha'];

            // 2. Create the new branch pointing at that SHA.
            Http::withToken($token)
                ->post("https://api.github.com/repos/{$repo}/git/refs", [
                    'ref' => "refs/heads/{$branchName}",
                    'sha' => $sha,
                ])
                ->throw();
        } catch (RequestException $e) {
            return response()->json([
                'message' => 'Erreur lors de la création de la branche GitHub.',
                'details' => $e->getMessage(),
            ], 502);
        }

        $task->update(['github_branch' => $branchName]);

        return response()->json(['branch' => $branchName]);
    }
}
