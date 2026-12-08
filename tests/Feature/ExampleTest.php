<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_root_status_endpoint_works_without_an_app_key(): void
    {
        $this->app['config']->set('app.key', '');

        $this->getJson('/')
            ->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('health', '/api/health');
    }
}
