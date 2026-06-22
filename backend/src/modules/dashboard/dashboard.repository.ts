import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DashboardItem, DashboardSummary } from './dashboard.dto';
import { UserRole, VaccineStatus, InsuranceStatus } from '../../constants/enums';

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(userId: string, role: UserRole): Promise<DashboardSummary> {
    const ownerFilter = role === UserRole.PET_OWNER ? { ownerId: userId } : {};
    const now = new Date();
    const threeDays = new Date(now);
    threeDays.setDate(threeDays.getDate() + 3);
    const sevenDays = new Date(now);
    sevenDays.setDate(sevenDays.getDate() + 7);

    const [pets, vaccines, policies, medicals] = await Promise.all([
      this.prisma.pet.findMany({
        where: ownerFilter,
        select: { id: true, name: true },
      }),
      this.prisma.vaccineRecord.findMany({
        where: {
          ...(role === UserRole.PET_OWNER ? { pet: { ownerId: userId } } : {}),
          status: { not: VaccineStatus.COMPLETED },
        },
        include: { pet: { select: { id: true, name: true } } },
      }),
      this.prisma.insurancePolicy.findMany({
        where: {
          ...(role === UserRole.PET_OWNER ? { pet: { ownerId: userId } } : {}),
          status: { in: [InsuranceStatus.PENDING_RENEWAL, InsuranceStatus.CLAIMING] },
        },
        include: { pet: { select: { id: true, name: true } } },
      }),
      this.prisma.medicalRecord.findMany({
        where: {
          ...(role === UserRole.PET_OWNER ? { pet: { ownerId: userId } } : {}),
          nextVisitDate: { gte: now },
        },
        include: { pet: { select: { id: true, name: true } } },
        orderBy: { nextVisitDate: 'asc' },
      }),
    ]);

    const items: DashboardItem[] = [];

    for (const v of vaccines) {
      const due = new Date(v.nextDueDate);
      let urgency: DashboardItem['urgency'] = 'normal';
      if (due < now) urgency = 'overdue';
      else if (due <= threeDays) urgency = 'urgent';
      else if (due <= sevenDays) urgency = 'upcoming';

      items.push({
        id: v.id,
        petId: v.petId,
        petName: v.pet?.name || '',
        category: 'VACCINE',
        title: `${v.pet?.name || ''} - ${v.vaccineName}`,
        description: `疫苗到期日: ${v.nextDueDate.toISOString().slice(0, 10)}`,
        dueDate: v.nextDueDate.toISOString(),
        urgency,
      });
    }

    for (const p of policies) {
      const end = new Date(p.endDate);
      let urgency: DashboardItem['urgency'] = 'normal';
      if (p.status === InsuranceStatus.CLAIMING) urgency = 'urgent';
      else if (end < now) urgency = 'overdue';
      else if (end <= thirtyDaysFrom(now)) urgency = 'upcoming';

      items.push({
        id: p.id,
        petId: p.petId,
        petName: p.pet?.name || '',
        category: 'INSURANCE',
        title: `${p.pet?.name || ''} - ${p.provider} 保单`,
        description: p.status === InsuranceStatus.CLAIMING
          ? '理赔进行中'
          : `保单到期日: ${end.toISOString().slice(0, 10)}`,
        dueDate: end.toISOString(),
        urgency,
      });
    }

    for (const m of medicals) {
      if (!m.nextVisitDate) continue;
      const next = new Date(m.nextVisitDate);
      let urgency: DashboardItem['urgency'] = 'normal';
      if (next <= threeDays) urgency = 'urgent';
      else if (next <= sevenDays) urgency = 'upcoming';

      items.push({
        id: m.id,
        petId: m.petId,
        petName: m.pet?.name || '',
        category: 'MEDICAL',
        title: `${m.pet?.name || ''} - 复诊`,
        description: `复诊日期: ${next.toISOString().slice(0, 10)}`,
        dueDate: next.toISOString(),
        urgency,
      });
    }

    const urgencyOrder: Record<string, number> = { overdue: 0, urgent: 1, upcoming: 2, normal: 3 };
    items.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency] || new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    return {
      totalPets: pets.length,
      overdueCount: items.filter((i) => i.urgency === 'overdue').length,
      urgentCount: items.filter((i) => i.urgency === 'urgent').length,
      items,
    };
  }
}

function thirtyDaysFrom(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + 30);
  return d;
}
