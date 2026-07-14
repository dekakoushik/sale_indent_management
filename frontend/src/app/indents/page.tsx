'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/auth-context';
import { Plus, Download, Upload, Check, X, Trash2, Printer, Eye } from 'lucide-react';
import Link from 'next/link';
import { PageHeader, Button, Badge, Card } from '../components/ui/kit';
import { ResponsiveTable } from '../components/ui/table';
import { exportToExcel, exportToCSV, printData } from '../utils/export';

export default function IndentsPage() {
  const { token, user } = useAuth();
  const [indents, setIndents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndent, setSelectedIndent] = useState<any>(null);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    fetchIndents();
  }, [token]);

  async function fetchIndents() {
    try {
      const response = await fetch('http://localhost:3001/indents', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setIndents(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleApprove = async (id: string) => {
    try {
      await fetch(`http://localhost:3001/indents/${id}/approve`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchIndents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await fetch(`http://localhost:3001/indents/${id}/reject`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchIndents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this indent?')) return;
    try {
      await fetch(`http://localhost:3001/indents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchIndents();
    } catch (e) {
      console.error(e);
    }
  };

  // Filter Logic
  const filteredIndents = indents.filter(ind => {
    const matchesSearch =
      ind.voucherNo?.toLowerCase().includes(search.toLowerCase()) ||
      ind.party?.name?.toLowerCase().includes(search.toLowerCase()) ||
      ind.agentId?.toLowerCase().includes(search.toLowerCase());
    const matchesUnit = unitFilter ? ind.unitId === unitFilter : true;
    const matchesStatus = statusFilter ? ind.status === statusFilter : true;
    return matchesSearch && matchesUnit && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredIndents.length / itemsPerPage);
  const paginatedIndents = filteredIndents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Unique Units for filters
  const uniqueUnits = Array.from(new Set(indents.map(i => i.unit))).filter(Boolean) as any[];

  // Export handlers
  const handleExportExcel = () => {
    const exportData = filteredIndents.flatMap(i => 
      (i.items && i.items.length > 0 ? i.items : [null]).map((item: any) => ({
        'Company Name': i.companyName || '',
        'Unit': i.unit?.unitName || '',
        'Voucher Type Name': 'SALE INDENT',
        'Voucher Date': new Date(i.indentDate).toLocaleDateString(),
        'Voucher Number': i.voucherNo,
        'Party Name': i.party?.name || '',
        'Address': i.address || '',
        'State/ Place of Supply': i.state || '',
        'GST number': i.gst || '',
        'Group': item?.group?.name || '',
        'Item Name': item?.item?.name || '',
        'Thickness (mm)': item?.thickness || '',
        'Length': item?.length || '',
        'Breadth (ft)': item?.breadth || '',
        'Quantity (Nos)': item?.qtyNos || 0,
        'Quantity (sqm)': item?.qtySqm || 0,
        'Sales Person Name': i.agentName || '',
        'Team': i.team || '',
        'Brand': i.brand || '',
        'Tons': i.tons || 0,
        'Grade/Segment': i.gradeSegment || ''
      }))
    );
    exportToExcel(exportData, 'Sales_Indents');
  };

  const handleExportCSV = () => {
    const exportData = filteredIndents.flatMap(i => 
      (i.items && i.items.length > 0 ? i.items : [null]).map((item: any) => ({
        'Company Name': i.companyName || '',
        'Unit': i.unit?.unitName || '',
        'Voucher Type Name': 'SALE INDENT',
        'Voucher Date': new Date(i.indentDate).toLocaleDateString(),
        'Voucher Number': i.voucherNo,
        'Party Name': i.party?.name || '',
        'Address': i.address || '',
        'State/ Place of Supply': i.state || '',
        'GST number': i.gst || '',
        'Group': item?.group?.name || '',
        'Item Name': item?.item?.name || '',
        'Thickness (mm)': item?.thickness || '',
        'Length': item?.length || '',
        'Breadth (ft)': item?.breadth || '',
        'Quantity (Nos)': item?.qtyNos || 0,
        'Quantity (sqm)': item?.qtySqm || 0,
        'Sales Person Name': i.agentName || '',
        'Team': i.team || '',
        'Brand': i.brand || '',
        'Tons': i.tons || 0,
        'Grade/Segment': i.gradeSegment || ''
      }))
    );
    exportToCSV(exportData, 'Sales_Indents');
  };

  const handlePrint = () => {
    const cols = ['Voucher No', 'Unit', 'Party Name', 'State', 'Tons', 'Brand', 'Status'];
    const rows = filteredIndents.map(i => [
      i.voucherNo,
      i.unit?.unitName,
      i.party?.name,
      i.state,
      i.tons,
      i.brand,
      i.status
    ]);
    printData('Sales Indent Registry', cols, rows);
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500 font-semibold">Loading Sales Indents...</div>;
  }

  // Formatting ResponsiveTable Headers & Rows
  const headers = ['Voucher No', 'Unit', 'Party', 'State', 'Tons', 'Status', 'Actions'];
  const tableRows = paginatedIndents.map((indent) => [
    <span className="font-bold text-gray-900">{indent.voucherNo}</span>,
    <span className="font-semibold text-gray-650">{indent.unit?.unitName}</span>,
    <div>
      <div className="font-bold text-gray-900">{indent.party?.name}</div>
      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">GST: {indent.gst}</div>
    </div>,
    <span className="font-semibold text-gray-650">{indent.state}</span>,
    <span className="font-semibold text-gray-900">{indent.tons}</span>,
    <Badge status={indent.status} />,
    <div className="flex items-center gap-1">
      <button
        onClick={() => setSelectedIndent(indent)}
        className="p-2 text-[#F15A2B] hover:bg-orange-50 rounded-xl transition"
        title="View Indent"
      >
        <Eye className="h-5 w-5" />
      </button>
      {isAdmin && indent.status === 'SUBMITTED' && (
        <>
          <button
            onClick={() => handleApprove(indent.id)}
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition"
            title="Approve"
          >
            <Check className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleReject(indent.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition"
            title="Reject"
          >
            <X className="h-5 w-5" />
          </button>
        </>
      )}
      {(isAdmin || (indent.status === 'DRAFT' && indent.agentId === user?.agentId)) && (
        <button
          onClick={() => handleDelete(indent.id)}
          className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition"
          title="Delete"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      )}
    </div>
  ]);

  // Table rows transformed to Mobile Cards
  const mobileCards = paginatedIndents.map((indent) => (
    <Card key={indent.id} className="space-y-4 border border-gray-150">
      <div className="flex items-center justify-between border-b border-gray-50 pb-2">
        <span className="text-sm font-extrabold text-gray-900">{indent.voucherNo}</span>
        <Badge status={indent.status} />
      </div>
      <div className="text-xs space-y-1.5 text-gray-500 font-semibold">
        <div><span className="text-gray-400 font-bold">Party:</span> {indent.party?.name}</div>
        <div><span className="text-gray-400 font-bold">Unit:</span> {indent.unit?.unitName}</div>
        <div><span className="text-gray-400 font-bold">Tons:</span> {indent.tons}</div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-gray-50 pt-2">
        {isAdmin && indent.status === 'SUBMITTED' && (
          <>
            <Button variant="secondary" onClick={() => handleApprove(indent.id)} className="py-2 px-3 text-xs">
              Approve
            </Button>
            <Button variant="ghost" onClick={() => handleReject(indent.id)} className="py-2 px-3 text-xs text-red-650">
              Reject
            </Button>
          </>
        )}
        {(isAdmin || (indent.status === 'DRAFT' && indent.agentId === user?.agentId)) && (
          <Button variant="ghost" onClick={() => handleDelete(indent.id)} className="p-2 text-red-500 hover:bg-red-50">
            <Trash2 className="h-5 w-5" />
          </Button>
        )}
      </div>
    </Card>
  ));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Indents"
        subtitle="Manage, approve, or submit indents"
        breadcrumb={[{ label: 'Home', href: '/dashboard' }, { label: 'Sales Indents' }]}
        actions={
          <>
            <button
              onClick={handlePrint}
              className="flex items-center justify-center border border-gray-200 bg-white rounded-[12px] h-[44px] w-[44px] text-gray-600 hover:bg-gray-50 active:scale-95 duration-100"
              title="Print Table"
            >
              <Printer className="h-[18px] w-[18px]" />
            </button>
            <Button variant="secondary" onClick={handleExportExcel}>
              <Download className="h-[18px] w-[18px]" /> Export Excel
            </Button>
            <Button variant="secondary" onClick={handleExportCSV}>
              Export CSV
            </Button>
            <Link href="/indents/create">
              <Button>
                <Plus className="h-[18px] w-[18px]" /> Create Indent
              </Button>
            </Link>
          </>
        }
      />

      {/* Filter panel */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Voucher, Party, Agent..."
            className="w-full rounded-[12px] border border-gray-200 h-[44px] px-4 text-sm text-gray-900 placeholder-gray-400 input-premium focus:outline-none focus:ring-1 focus:ring-[#F15A2B]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-[12px] border border-gray-200 h-[44px] px-4 text-sm text-gray-900 bg-white input-premium focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </Card>

      <ResponsiveTable
        headers={headers}
        rows={tableRows}
        mobileCards={mobileCards}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        emptyTitle="No Sales Indents Found"
        emptyDescription="Create your first Sales Indent to start managing approvals."
      />

      {/* View Indent Detail Modal */}
      {selectedIndent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-xl font-bold text-gray-800">Indent: {selectedIndent.voucherNo}</h3>
              <Badge status={selectedIndent.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-gray-600">
              <div><span className="text-gray-400 block uppercase">Company Name</span><span className="text-gray-800 font-bold">{selectedIndent.companyName || 'N/A'}</span></div>
              <div><span className="text-gray-400 block uppercase">Unit</span><span className="text-gray-800 font-bold">{selectedIndent.unit?.unitName}</span></div>
              <div><span className="text-gray-400 block uppercase">Party Name</span><span className="text-gray-800 font-bold">{selectedIndent.party?.name}</span></div>
              <div><span className="text-gray-400 block uppercase">GSTIN</span><span className="text-gray-800 font-bold">{selectedIndent.gst}</span></div>
              <div><span className="text-gray-400 block uppercase">Address</span><span className="text-gray-800 font-bold">{selectedIndent.address}</span></div>
              <div><span className="text-gray-400 block uppercase">State</span><span className="text-gray-800 font-bold">{selectedIndent.state}</span></div>
              <div><span className="text-gray-400 block uppercase">Agent / Rep</span><span className="text-gray-800 font-bold">{selectedIndent.agentName} ({selectedIndent.agentId})</span></div>
              <div><span className="text-gray-400 block uppercase">Team</span><span className="text-gray-800 font-bold">{selectedIndent.team || 'N/A'}</span></div>
              <div><span className="text-gray-400 block uppercase">Brand</span><span className="text-gray-800 font-bold">{selectedIndent.brand}</span></div>
              <div><span className="text-gray-400 block uppercase">Grade Segment</span><span className="text-gray-800 font-bold">{selectedIndent.gradeSegment}</span></div>
              <div><span className="text-gray-400 block uppercase">Tons</span><span className="text-gray-800 font-bold">{selectedIndent.tons}</span></div>
            </div>

            <div className="border border-gray-100 rounded-xl overflow-hidden mt-4">
              <table className="w-full text-left text-xs text-gray-500">
                <thead className="bg-gray-50 uppercase text-gray-400 font-bold">
                  <tr>
                    <th className="px-4 py-2">Group</th>
                    <th className="px-4 py-2">Item Name</th>
                    <th className="px-4 py-2">Qty (Nos)</th>
                    <th className="px-4 py-2">Qty (Sqm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {selectedIndent.items?.map((item: any, idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 font-semibold text-gray-800">{item.group?.name || 'N/A'}</td>
                      <td className="px-4 py-2 font-semibold text-gray-800">{item.item?.name || 'N/A'}</td>
                      <td className="px-4 py-2 font-bold text-gray-800">{item.qtyNos}</td>
                      <td className="px-4 py-2 font-bold text-gray-800">{item.qtySqm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-50">
              <Button onClick={() => setSelectedIndent(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
