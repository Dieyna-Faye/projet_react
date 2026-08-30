<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    private const MAX_TASKS_PER_DEV = 3;

    public function index(Request $request)
    {
        $user = $request->user();
        $status = $request->query('status', 'active');

        $query = Task::with(['assignee', 'creator', 'project']);

        if ($user->isDeveloper()) {
            // A dev sees their own tasks plus the unassigned ones from their project.
            $query->where(function ($q) use ($user) {
                $q->where('assigned_to', $user->id)
                  ->orWhere(function ($q2) use ($user) {
                      $q2->whereNull('assigned_to')->where('project_id', $user->project_id);
                  });
            });
        } elseif ($user->isLeadDev()) {
            $query->whereHas('project', fn ($q) => $q->where('lead_dev_id', $user->id));
        }
        // manager sees everything

        if ($status === 'done') {
            $query->where('status', 'done');
        } else {
            $query->where('status', '!=', 'done');
        }

        return response()->json($query->orderBy('start_date')->get());
    }

    /**
     * The lead dev creates a task, optionally assigning it right away.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'project_id' => ['required', 'exists:projects,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'start_date' => ['required', 'date'],
            'assigned_to' => ['nullable', 'exists:users,id'],
        ]);

        if ($data['assigned_to'] ?? null) {
            $this->assertCanAssign(User::findOrFail($data['assigned_to']));
        }

        $task = Task::create([
            ...$data,
            'created_by' => $user->id,
            'status' => 'todo',
        ]);

        return response()->json($task, 201);
    }

    /**
     * The lead dev assigns (or reassigns) an unstarted task to a developer.
     */
    public function assign(Request $request, Task $task)
    {
        $data = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
        ]);

        $dev = User::findOrFail($data['user_id']);
        $this->assertCanAssign($dev);

        $task->update(['assigned_to' => $dev->id, 'started_at' => null]);

        return response()->json($task->fresh());
    }

    /**
     * A developer takes an unassigned task themselves, once it has been
     * open for 3 days (either never assigned, or released after being
     * overdue).
     */
    public function take(Request $request, Task $task)
    {
        $dev = $request->user();

        if (! $dev->isDeveloper()) {
            return response()->json(['message' => 'Seul un développeur peut prendre une tâche.'], 403);
        }

        if (! $task->canBeTakenBy($dev)) {
            return response()->json([
                'message' => "Cette tâche n'est pas encore disponible (elle doit être libre depuis 3 jours).",
            ], 422);
        }

        $this->assertCanAssign($dev);

        $task->update(['assigned_to' => $dev->id]);

        return response()->json($task->fresh());
    }

    /**
     * The developer marks the task as actually started. Must happen
     * within 1 day of start_date, otherwise it should already have
     * been released (see ReleaseOverdueTasks command).
     */
    public function start(Request $request, Task $task)
    {
        $user = $request->user();

        if ($task->assigned_to !== $user->id) {
            return response()->json(['message' => "Cette tâche ne vous est pas assignée."], 403);
        }

        $task->update(['started_at' => now(), 'status' => 'in_progress']);

        return response()->json($task->fresh());
    }

    public function complete(Request $request, Task $task)
    {
        $task->update(['status' => 'done']);

        return response()->json($task->fresh());
    }

    /**
     * A developer can have at most 3 tasks at the same time (todo or
     * in_progress, i.e. anything not done).
     */
    private function assertCanAssign(User $dev): void
    {
        if (! $dev->isDeveloper()) {
            abort(422, "Seul un développeur peut se voir assigner une tâche.");
        }

        $activeCount = Task::where('assigned_to', $dev->id)
            ->where('status', '!=', 'done')
            ->count();

        if ($activeCount >= self::MAX_TASKS_PER_DEV) {
            abort(422, 'Ce développeur a déjà 3 tâches en cours.');
        }
    }
}
