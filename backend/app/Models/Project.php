<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = ['name', 'description', 'lead_dev_id', 'manager_id', 'github_repo'];

    public function leadDev()
    {
        return $this->belongsTo(User::class, 'lead_dev_id');
    }

    public function manager()
    {
        return $this->belongsTo(User::class, 'manager_id');
    }

    public function developers()
    {
        return $this->hasMany(User::class, 'project_id')->where('role', 'developpeur');
    }

    public function tasks()
    {
        return $this->hasMany(Task::class);
    }
}
