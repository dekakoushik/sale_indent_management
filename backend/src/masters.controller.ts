import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { FileInterceptor } from '@nestjs/platform-express';
import * as bcrypt from 'bcrypt';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('masters')
export class MastersController {
  constructor(private prisma: PrismaService) {}

  // ----------------------------------------------------
  // Sales Agent Master
  // ----------------------------------------------------
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Get('agents')
  async getAgents(@Query('search') search?: string) {
    return this.prisma.salesAgentMaster.findMany({
      where: search ? {
        OR: [
          { agentId: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ]
      } : {},
      orderBy: { agentId: 'asc' }
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('agents')
  async createAgent(@Body() body: any) {
    const { agentId, name, designation, doj, phone, remarks, password } = body;
    const existing = await this.prisma.salesAgentMaster.findUnique({ where: { agentId } });
    if (existing) throw new Error('Duplicate Agent ID');

    const agent = await this.prisma.salesAgentMaster.create({
      data: {
        agentId,
        name,
        designation,
        doj: new Date(doj),
        phone,
        remarks,
      }
    });

    const hashedPassword = await bcrypt.hash(password || 'PlyStory123', 10);
    await this.prisma.user.create({
      data: {
        agentId,
        name,
        password: hashedPassword,
        role: Role.SALES_PERSON,
      }
    });

    return agent;
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Delete('agents/:id')
  async deleteAgent(@Param('id') id: string) {
    return this.prisma.salesAgentMaster.delete({ where: { agentId: id } });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('agents/bulk')
  async bulkUploadAgents(@Body() body: { agents: any[] }) {
    const results: any[] = [];
    for (const item of body.agents) {
      const { agentId, name, designation, doj, phone, remarks } = item;
      if (!agentId || !name || !designation || !doj) {
        throw new Error('Validation failed: Agent ID, Name, Designation, and DOJ are required');
      }
      const existing = await this.prisma.salesAgentMaster.findUnique({ where: { agentId } });
      if (existing) continue; // Skip duplicates

      const agent = await this.prisma.salesAgentMaster.create({
        data: {
          agentId,
          name,
          designation,
          doj: new Date(doj),
          phone,
          remarks,
        }
      });

      const hashedPassword = await bcrypt.hash('PlyStory123', 10);
      await this.prisma.user.create({
        data: {
          agentId,
          name,
          password: hashedPassword,
          role: Role.SALES_PERSON,
        }
      });
      results.push(agent);
    }
    return { success: true, count: results.length };
  }

  // ----------------------------------------------------
  // Unit Master
  // ----------------------------------------------------
  @Get('units')
  async getUnits() {
    return this.prisma.unitMaster.findMany();
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('units')
  async createUnit(@Body() body: { unitName: string; unitCode: string }) {
    return this.prisma.unitMaster.create({
      data: {
        unitName: body.unitName,
        unitCode: body.unitCode,
      }
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Delete('units/:id')
  async deleteUnit(@Param('id') id: string) {
    return this.prisma.unitMaster.delete({ where: { id } });
  }

  // ----------------------------------------------------
  // Party Master
  // ----------------------------------------------------
  @Get('parties')
  async getParties(@Query('search') search?: string) {
    return this.prisma.partyMaster.findMany({
      where: search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { gst: { contains: search, mode: 'insensitive' } },
        ]
      } : {}
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('parties')
  async createParty(@Body() body: { name: string; gst?: string; address: string; state: string; phone?: string; email?: string }) {
    return this.prisma.partyMaster.create({
      data: {
        name: body.name,
        gst: body.gst || null,
        address: body.address,
        state: body.state,
        phone: body.phone || null,
        email: body.email || null,
      }
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('parties/bulk')
  async bulkUploadParties(@Body() body: { parties: any[] }) {
    const created: any[] = [];
    for (const p of body.parties) {
      if (!p.name) continue;
      const res = await this.prisma.partyMaster.upsert({
        where: { name: p.name },
        update: { gst: p.gst || null, address: p.address || 'N/A', state: p.state || 'N/A', phone: p.phone || null, email: p.email || null },
        create: { name: p.name, gst: p.gst || null, address: p.address || 'N/A', state: p.state || 'N/A', phone: p.phone || null, email: p.email || null },
      });
      created.push(res);
    }
    return { success: true, count: created.length };
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Delete('parties/:id')
  async deleteParty(@Param('id') id: string) {
    return this.prisma.partyMaster.delete({ where: { id } });
  }

  // ----------------------------------------------------
  // Item & Group Masters
  // ----------------------------------------------------
  @Get('groups')
  async getGroups() {
    return this.prisma.itemGroupMaster.findMany();
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('groups')
  async createGroup(@Body() body: { name: string }) {
    return this.prisma.itemGroupMaster.create({
      data: {
        name: body.name,
      }
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Delete('groups/:id')
  async deleteGroup(@Param('id') id: string) {
    return this.prisma.itemGroupMaster.delete({ where: { id } });
  }

  @Get('items')
  async getItems(@Query('search') search?: string) {
    return this.prisma.itemMaster.findMany({
      where: search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
        ]
      } : {},
      include: { group: true }
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('items')
  async createItem(@Body() body: { name: string; code: string; groupId: string; brand: string }) {
    return this.prisma.itemMaster.create({
      data: {
        name: body.name,
        code: body.code,
        groupId: body.groupId,
        brand: body.brand,
      }
    });
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Post('items/bulk')
  async bulkUploadItems(@Body() body: { items: any[] }) {
    const created: any[] = [];
    for (const item of body.items) {
      if (!item.name) continue;
      
      let groupId: string | null = null;
      if (item.groupName) {
        let group = await this.prisma.itemGroupMaster.findUnique({ where: { name: item.groupName } });
        if (!group) {
          group = await this.prisma.itemGroupMaster.create({ data: { name: item.groupName } });
        }
        groupId = group.id;
      }

      if (item.code) {
        const res = await this.prisma.itemMaster.upsert({
          where: { code: item.code },
          update: { name: item.name, groupId, brand: item.brand || null },
          create: { name: item.name, code: item.code, groupId, brand: item.brand || null },
        });
        created.push(res);
      } else {
        const res = await this.prisma.itemMaster.create({
          data: { name: item.name, groupId, brand: item.brand || null },
        });
        created.push(res);
      }
    }
    return { success: true, count: created.length };
  }

  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Delete('items/:id')
  async deleteItem(@Param('id') id: string) {
    return this.prisma.itemMaster.delete({ where: { id } });
  }
}
