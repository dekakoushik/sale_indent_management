import { Controller, Get, Post, Put, Delete, Patch, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { Role, IndentStatus } from '@prisma/client';
import { PrismaService } from './prisma.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('indents')
export class IndentsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getIndents(@Request() req: any, @Query('status') status?: IndentStatus) {
    const whereClause: any = {};
    if (req.user.role === Role.SALES_PERSON) {
      whereClause.agentId = req.user.agentId;
    }
    if (status) {
      whereClause.status = status;
    }
    return this.prisma.salesIndent.findMany({
      where: whereClause,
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
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async getIndentById(@Param('id') id: string, @Request() req: any) {
    const indent = await this.prisma.salesIndent.findUnique({
      where: { id },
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
    if (!indent) {
      throw new Error('Indent not found');
    }
    if (req.user.role === Role.SALES_PERSON && indent.agentId !== req.user.agentId) {
      throw new Error('Forbidden resource');
    }
    return indent;
  }

  @Post()
  async createIndent(@Request() req: any, @Body() body: any) {
    const { unitId, partyId, items, brand, gradeSegment, tons, remarks, agentId, team, indentDate, companyName } = body;
    
    const unit = await this.prisma.unitMaster.findUnique({ where: { id: unitId } });
    const party = await this.prisma.partyMaster.findUnique({ where: { id: partyId } });
    if (!unit || !party) throw new Error('Invalid master references');

    // Auto Voucher Generation
    const now = indentDate ? new Date(indentDate) : new Date();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const monthStr = months[now.getMonth()];
    
    // Find next serial number for this unit and month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const count = await this.prisma.salesIndent.count({
      where: {
        unitId,
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });
    const serial = String(count + 1).padStart(3, '0');
    const voucherNo = `SI/${unit.unitCode}/${monthStr}/${serial}`;

    // Auto fill Sales Agent details
    const selectedAgentId = agentId || req.user.agentId;
    let agentDetails = { name: req.user.name, designation: 'Sales Representative' };
    const agent = await this.prisma.salesAgentMaster.findUnique({ where: { agentId: selectedAgentId } });
    if (agent) {
      agentDetails = { name: agent.name, designation: agent.designation };
    }

    const indent = await this.prisma.salesIndent.create({
      data: {
        voucherNo,
        unitId,
        indentDate: now,
        partyId,
        address: party.address,
        state: party.state,
        gst: party.gst || '',
        companyName,
        agentId: selectedAgentId,
        agentName: agentDetails.name,
        designation: agentDetails.designation,
        team: (team || '').toUpperCase(),
        brand: (brand || '').toUpperCase(),
        gradeSegment: (gradeSegment || '').toUpperCase(),
        tons: parseFloat(tons || 0),
        remarks,
        status: IndentStatus.DRAFT,
        createdBy: req.user.name,
        items: {
          create: items.map(item => ({
            groupId: item.groupId,
            itemId: item.itemId,
            qtyNos: parseInt(item.qtyNos || 0),
            qtySqm: parseFloat(item.qtySqm || 0),
            thickness: item.thickness !== undefined ? item.thickness : null,
            length: item.length !== undefined ? item.length : null,
            breadth: item.breadth !== undefined ? item.breadth : null,
          })),
        },
      },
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

    return indent;
  }

  @Put(':id')
  async editIndent(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    const indent = await this.prisma.salesIndent.findUnique({ where: { id } });
    if (!indent) throw new Error('Indent not found');
    
    if (req.user.role === Role.SALES_PERSON) {
      if (indent.agentId !== req.user.agentId) throw new Error('Forbidden resource');
      if (indent.status !== IndentStatus.DRAFT) throw new Error('Cannot edit submitted indents');
    }

    const { items, brand, gradeSegment, tons, remarks, status, companyName, team } = body;

    // Delete existing items
    await this.prisma.salesIndentItem.deleteMany({ where: { indentId: id } });

    return this.prisma.salesIndent.update({
      where: { id },
      data: {
        brand: (brand || '').toUpperCase(),
        gradeSegment: (gradeSegment || '').toUpperCase(),
        team: (team || '').toUpperCase(),
        companyName,
        tons: parseFloat(tons || 0),
        remarks,
        status: status || indent.status,
        items: {
          create: items.map((item: any) => ({
            groupId: item.groupId,
            itemId: item.itemId,
            qtyNos: parseInt(item.qtyNos || 0),
            qtySqm: parseFloat(item.qtySqm || 0),
            thickness: item.thickness !== undefined ? item.thickness : null,
            length: item.length !== undefined ? item.length : null,
            breadth: item.breadth !== undefined ? item.breadth : null,
          })),
        },
      },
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
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Delete(':id')
  async deleteIndent(@Param('id') id: string) {
    return this.prisma.salesIndent.delete({ where: { id } });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Patch(':id/approve')
  async approveIndent(@Param('id') id: string) {
    return this.prisma.salesIndent.update({
      where: { id },
      data: { status: IndentStatus.APPROVED },
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Patch(':id/reject')
  async rejectIndent(@Param('id') id: string) {
    return this.prisma.salesIndent.update({
      where: { id },
      data: { status: IndentStatus.REJECTED },
    });
  }
}
