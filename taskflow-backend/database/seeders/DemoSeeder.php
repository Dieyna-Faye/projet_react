<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder de démonstration : crée un lead-dev, 3 développeurs, et un
 * projet dont le lead-dev est déjà assigné. Tous les comptes ont le
 * même mot de passe temporaire "Password123!" et doivent le changer
 * à la première connexion, comme le prévoit le cahier des charges.
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $manager = User::where('role', 'manager')->firstOrFail();

        $leadDev = User::updateOrCreate(
            ['email' => 'lead@taskflow.com'],
            [
                'name' => 'Awa Ndiaye',
                'role' => 'lead-developpeur',
                'password' => Hash::make('Password123!'),
                'must_change_password' => true,
                'is_active' => true,
            ]
        );

        $project = Project::updateOrCreate(
            ['name' => 'Application Mobile Client'],
            [
                'description' => 'Refonte de l\'application mobile pour les clients.',
                'lead_dev_id' => $leadDev->id,
                'manager_id' => $manager->id,
                'github_repo' => null,
            ]
        );

        $leadDev->update(['project_id' => $project->id]);

        $developers = [
            ['name' => 'Moussa Diop', 'email' => 'moussa.diop@taskflow.com'],
            ['name' => 'Fatou Sarr', 'email' => 'fatou.sarr@taskflow.com'],
            ['name' => 'Ibrahima Fall', 'email' => 'ibrahima.fall@taskflow.com'],
        ];

        foreach ($developers as $dev) {
            User::updateOrCreate(
                ['email' => $dev['email']],
                [
                    'name' => $dev['name'],
                    'role' => 'developpeur',
                    'project_id' => $project->id,
                    'password' => Hash::make('Password123!'),
                    'must_change_password' => true,
                    'is_active' => true,
                ]
            );
        }
    }
}
