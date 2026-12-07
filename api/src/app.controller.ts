import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getStatus() {
    return {
      status: 'ok',
      service: 'CampusConnect API',
      endpoints: [
        'POST /auth/register',
        'POST /auth/login',
        'GET /auth/profile',
        'GET /events',
        'GET /events/:id',
        'POST /events',
        'PATCH /events/:id',
        'DELETE /events/:id',
        'POST /events/:id/register',
        'DELETE /events/:id/register',
        'GET /registrations/my',
        'GET /events/:id/registrations',
        'GET /admin/users',
        'GET /admin/events',
      ],
    };
  }
}
