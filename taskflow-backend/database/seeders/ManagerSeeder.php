<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ManagerSeeder extends Seeder
{
    /**
     * The manager account can only be created via this seeder — the
     * "manager" role is never assignable through the app itself.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'manager@taskflow.com'],
            [
                'name' => 'Manager Principal',
                'role' => 'manager',
                'password' => Hash::make('ChangeMe123!'),
                'must_change_password' => true,
                'is_active' => true,
            ]
        );
    }
}
