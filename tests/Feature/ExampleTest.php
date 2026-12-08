<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_dashboard_loads_without_an_app_key(): void
    {
        $this->app['config']->set('app.key', '');

        $this->get('/')
            ->assertOk()
            ->assertSee('CargoTrace')
            ->assertSee('Shipment Operations')
            ->assertSee('cargotrace-demo.js')
            ->assertSee('cargotrace-demo.css');
    }
}
