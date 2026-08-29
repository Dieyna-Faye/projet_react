<?php

namespace App\Console\Commands;

use App\Models\Task;
use Illuminate\Console\Command;

class ReleaseOverdueTasks extends Command
{
    protected $signature = 'tasks:release-overdue';

    protected $description = "Libère les tâches dont le développeur assigné n'a pas commencé 1 jour après la date de démarrage prévue.";

    public function handle(): void
    {
        $released = 0;

        Task::whereNotNull('assigned_to')
            ->whereNull('started_at')
            ->where('status', '!=', 'done')
            ->chunkById(100, function ($tasks) use (&$released) {
                foreach ($tasks as $task) {
                    if ($task->isOverdueAndShouldBeReleased()) {
                        $task->release();
                        $released++;
                    }
                }
            });

        $this->info("{$released} tâche(s) libérée(s).");
    }
}
