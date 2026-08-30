<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = [
        'project_id', 'created_by', 'assigned_to', 'title', 'description',
        'start_date', 'started_at', 'status', 'github_branch',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'started_at' => 'datetime',
        ];
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * A task becomes free to grab by ANY developer 3 days after its creation,
     * as long as no one has been assigned yet (or the assignee lost it).
     */
    public function isOpenToAnyDeveloper(): bool
    {
        return $this->assigned_to === null
            && $this->created_at->lte(now()->subDays(3));
    }

    /**
     * A developer can take an unassigned task once 3 days have passed
     * since its creation.
     */
    public function canBeTakenBy(User $dev): bool
    {
        if ($this->status === 'done') {
            return false;
        }

        if ($this->assigned_to !== null) {
            return false;
        }

        return $this->isOpenToAnyDeveloper();
    }

    /**
     * If the assigned developer hasn't started the task 1 day after
     * start_date, they lose it: the lead dev can reassign it, and once
     * 3 days have passed since creation any developer can grab it.
     */
    public function isOverdueAndShouldBeReleased(): bool
    {
        return $this->assigned_to !== null
            && $this->started_at === null
            && Carbon::parse($this->start_date)->addDay()->isPast();
    }

    public function release(): void
    {
        $this->update(['assigned_to' => null]);
    }
}
