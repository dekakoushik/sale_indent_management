import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { Role, IndentStatus } from '@prisma/client';
import { PrismaService } from './prisma.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private prisma: PrismaService) {}

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Get('summary')
  async getDashboardSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('unitId') unitId?: string,
    @Query('groupId') groupId?: string
  ) {
    const where: any = {};
    if (startDate && endDate) {
      where.indentDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }
    if (unitId) {
      where.unitId = unitId;
    }

    const allIndents = await this.prisma.salesIndent.findMany({
      where,
      include: {
        unit: true,
        party: true,
        items: {
          include: {
            group: true,
            item: true,
          }
        }
      },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayIndents = allIndents.filter(i => i.indentDate >= today);

    // Apply Group filtering if provided
    let filteredIndentsForMetrics = allIndents;
    if (groupId) {
      filteredIndentsForMetrics = allIndents.filter(i => 
        i.items.some(item => item.groupId === groupId)
      );
    }

    // Group-wise and Item-wise distribution stats
    const groupMap: Record<string, { name: string; orders: number; sqm: number; tons: number }> = {};
    const itemMap: Record<string, { name: string; orders: number; sqm: number }> = {};

    allIndents.forEach(ind => {
      ind.items.forEach(it => {
        // Group aggregate calculation
        const gId = it.groupId;
        const gName = it.group?.name || 'N/A';
        if (!groupMap[gId]) {
          groupMap[gId] = { name: gName, orders: 0, sqm: 0, tons: 0 };
        }
        groupMap[gId].orders += 1;
        groupMap[gId].sqm += it.qtySqm;
        groupMap[gId].tons += (ind.tons / ind.items.length); // estimate portion of tons

        // Item aggregate calculation
        const itemId = it.itemId;
        const itemName = it.item?.name || 'N/A';
        if (!itemMap[itemId]) {
          itemMap[itemId] = { name: itemName, orders: 0, sqm: 0 };
        }
        itemMap[itemId].orders += 1;
        itemMap[itemId].sqm += it.qtySqm;
      });
    });

    const cards = {
      todayOrders: todayIndents.length,
      monthlyOrders: filteredIndentsForMetrics.length,
      pending: filteredIndentsForMetrics.filter(i => i.status === IndentStatus.SUBMITTED).length,
      approved: filteredIndentsForMetrics.filter(i => i.status === IndentStatus.APPROVED).length,
      rejected: filteredIndentsForMetrics.filter(i => i.status === IndentStatus.REJECTED).length,
      cancelled: filteredIndentsForMetrics.filter(i => i.status === IndentStatus.CANCELLED).length,
      todaySqm: todayIndents.reduce((sum, ind) => sum + ind.items.reduce((s, it) => s + it.qtySqm, 0), 0),
      todayTons: todayIndents.reduce((sum, ind) => sum + ind.tons, 0),
      monthlySqm: filteredIndentsForMetrics.reduce((sum, ind) => sum + ind.items.reduce((s, it) => s + it.qtySqm, 0), 0),
      monthlyTons: filteredIndentsForMetrics.reduce((sum, ind) => sum + ind.tons, 0),
      groupStats: Object.values(groupMap),
      itemStats: Object.values(itemMap)
    };

    return { cards };
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Get('reports')
  async getReports(
    @Query('type') type: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const where: any = {};
    if (startDate && endDate) {
      where.indentDate = { gte: new Date(startDate), lte: new Date(endDate) };
    }

    if (type === 'pending') where.status = IndentStatus.SUBMITTED;
    if (type === 'approval') where.status = IndentStatus.APPROVED;
    if (type === 'rejected') where.status = IndentStatus.REJECTED;
    if (type === 'cancelled') where.status = IndentStatus.CANCELLED;

    const indents = await this.prisma.salesIndent.findMany({
      where,
      include: {
        unit: true,
        party: true,
        items: {
          include: {
            group: true,
            item: true,
          }
        }
      },
      orderBy: { indentDate: 'desc' }
    });

    return indents;
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Get('audit-logs')
  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 200,
    });
  }
}
