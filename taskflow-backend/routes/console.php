<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Releases tasks whose assignee never started them within 1 day of the
// planned start date, per the project's business rules.
Schedule::command('tasks:release-overdue')->hourly();
