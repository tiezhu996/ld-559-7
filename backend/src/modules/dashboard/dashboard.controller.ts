import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get()
  async summary(@Req() req: any) {
    return { code: 0, message: 'ok', data: await this.service.getSummary(req.user.sub, req.user.role) };
  }
}
