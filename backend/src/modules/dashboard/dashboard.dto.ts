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
