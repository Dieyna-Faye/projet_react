<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'name', 'email', 'password', 'role', 'is_active',
        'must_change_password', 'project_id',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'must_change_password' => 'boolean',
        ];
    }

    public function isManager(): bool
    {
        return $this->role === 'manager';
    }

    public function isLeadDev(): bool
    {
        return $this->role === 'lead-developpeur';
    }

    public function isDeveloper(): bool
    {
        return $this->role === 'developpeur';
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function leadOfProject()
    {
        return $this->hasOne(Project::class, 'lead_dev_id');
    }

    public function tasks()
    {
        return $this->hasMany(Task::class, 'assigned_to');
    }

    public function createdTasks()
    {
        return $this->hasMany(Task::class, 'created_by');
    }
}
