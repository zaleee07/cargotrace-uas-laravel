<?php

use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Symfony\Component\Console\Command\Command;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('users:set-role {email} {role}', function (string $email, string $role) {
    if (! in_array($role, ['customer', 'operator', 'admin'], true)) {
        $this->error('Role must be customer, operator, or admin.');

        return Command::FAILURE;
    }

    $user = User::where('email', strtolower(trim($email)))->first();

    if ($user === null) {
        $this->error("User {$email} was not found.");

        return Command::FAILURE;
    }

    $user->role = $role;
    $user->save();
    $this->info("Updated {$user->email} to role {$role}.");

    return Command::SUCCESS;
})->purpose('Assign an approved CargoTrace user role');
