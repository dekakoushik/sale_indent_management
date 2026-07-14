import { Controller, Get, Res } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import type { Response } from 'express';

@Controller('public')
export class PublicController {
  constructor(private prisma: PrismaService) {}

  @Get('export/google-sheets')
  async exportGoogleSheets(@Res() res: Response) {
    const indents = await this.prisma.salesIndent.findMany({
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
      orderBy: { createdAt: 'desc' }
    });

    const headers = [
      'Company Name', 'Unit', 'Voucher Type Name', 'Voucher Date', 'Voucher Number', 
      'Party Name', 'Address', 'State/ Place of Supply', 'GST number', 'Group', 'Item Name',
      'Thickness (mm)', 'Length', 'Breadth (ft)', 'Quantity (Nos)', 'Quantity (sqm)', 
      'Sales Person Name', 'Team', 'Brand', 'Tons', 'Grade/Segment', 'Status'
    ];

    const escapeCsv = (str: any) => {
      if (str === null || str === undefined) return '';
      const stringified = String(str);
      if (stringified.includes(',') || stringified.includes('"') || stringified.includes('\n')) {
        return `"${stringified.replace(/"/g, '""')}"`;
      }
      return stringified;
    };

    let csvContent = headers.join(',') + '\n';

    indents.forEach(i => {
      const indentItems = i.items && i.items.length > 0 ? i.items : [null];
      indentItems.forEach((item: any) => {
        const row = [
          i.companyName,
          i.unit?.unitName,
          'SALE INDENT',
          i.indentDate.toISOString().split('T')[0],
          i.voucherNo,
          i.party?.name,
          i.address,
          i.state,
          i.gst,
          item?.group?.name,
          item?.item?.name,
          item?.thickness,
          item?.length,
          item?.breadth,
          item?.qtyNos,
          item?.qtySqm,
          i.agentName,
          i.team,
          i.brand,
          i.tons,
          i.gradeSegment,
          i.status
        ];
        csvContent += row.map(escapeCsv).join(',') + '\n';
      });
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="sales_indents.csv"');
    return res.status(200).send(csvContent);
  }
}
