import { Injectable } from '@nestjs/common';
import { UserRole } from '../../constants/enums';
import { DashboardRepository } from './dashboard.repository';

@Injectable()
export class DashboardService {
  constructor(private readonly repo: DashboardRepository) {}

  getSummary(userId: string, role: UserRole) {
    return this.repo.getSummary(userId, role);
  }
}
