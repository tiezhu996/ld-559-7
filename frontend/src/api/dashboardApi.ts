import { request, unwrap } from '../utils/request';

export interface DashboardItem {
  id: string;
  petId: string;
  petName: string;
  category: 'VACCINE' | 'MEDICAL' | 'INSURANCE';
  title: string;
  description: string;
  dueDate: string;
  urgency: 'overdue' | 'urgent' | 'upcoming' | 'normal';
}

export interface DashboardSummary {
  totalPets: number;
  overdueCount: number;
  urgentCount: number;
  items: DashboardItem[];
}

const fallback: DashboardSummary = {
  totalPets: 3,
  overdueCount: 1,
  urgentCount: 2,
  items: [
    { id: 'd1', petId: 'p1', petName: '豆包', category: 'VACCINE', title: '豆包 - 狂犬疫苗', description: '疫苗到期日: 2026-06-20', dueDate: '2026-06-20T00:00:00Z', urgency: 'overdue' },
    { id: 'd2', petId: 'p2', petName: '小橘', category: 'INSURANCE', title: '小橘 - 平安保单', description: '理赔进行中', dueDate: '2026-06-25T00:00:00Z', urgency: 'urgent' },
    { id: 'd3', petId: 'p1', petName: '豆包', category: 'MEDICAL', title: '豆包 - 复诊', description: '复诊日期: 2026-06-24', dueDate: '2026-06-24T00:00:00Z', urgency: 'upcoming' },
  ],
};

export const dashboardApi = {
  summary: () => unwrap<DashboardSummary>(request.get('/dashboard'), fallback),
};
