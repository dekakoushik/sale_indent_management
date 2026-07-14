'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { Plus, Download, Upload, Eye, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function AgentsMaster() {
  const { token } = useAuth();
  const [agents, setAgents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  
  // Create Modal Form Fields
  const [agentId, setAgentId] = useState('');
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [doj, setDoj] = useState('');
  const [phone, setPhone] = useState('');
  const [remarks, setRemarks] = useState('');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);

  useEffect(() => {
    fetchAgents();
  }, [token, search]);

  async function fetchAgents() {
    try {
      const response = await fetch(`http://localhost:3001/masters/agents?search=${search}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setAgents(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/masters/agents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ agentId, name, designation, doj, phone, remarks }),
      });
      if (response.ok) {
        setShowCreateModal(false);
        fetchAgents();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) return;
    try {
      const res = await fetch(`http://localhost:3001/masters/agents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchAgents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const bstr = event.target?.result;
      const workbook = XLSX.read(bstr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rawData: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      // Expected Template: | Agent ID | Name | Designation | DOJ | Phone |
      // Row 0 is header. Verify row data.
      const parsedAgents = rawData.slice(1).map((row: any) => ({
        agentId: row[0]?.toString(),
        name: row[1],
        designation: row[2],
        doj: row[3], // Expecting date string or excel date
        phone: row[4]?.toString(),
        remarks: row[5] || '',
      })).filter(a => a.agentId && a.name);

      setPreviewData(parsedAgents);
      setShowPreviewModal(true);
    };
    reader.readAsBinaryString(file);
  };

  const handleConfirmImport = async () => {
    try {
      await fetch('http://localhost:3001/masters/agents/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ agents: previewData }),
      });
      setShowPreviewModal(false);
      fetchAgents();
    } catch (e) {
      console.error(e);
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Agent ID', 'Name', 'Designation', 'DOJ', 'Phone', 'Remarks'],
      ['AG002', 'Jane Smith', 'Sales Executive', '2025-06-01', '9999911111', 'Assigned North Zone']
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Sales_Agent_Template.xlsx');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Sales Agent Master</h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">Configure active sales representatives and credentials</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={downloadTemplate}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 font-bold text-gray-600 hover:bg-gray-50 transition"
          >
            <Download className="h-5 w-5" />
            Template
          </button>
          <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 font-bold text-gray-600 hover:bg-gray-50 cursor-pointer transition">
            <Upload className="h-5 w-5" />
            Bulk Import
            <input type="file" onChange={handleFileUpload} accept=".xlsx, .xls, .csv" className="hidden" />
          </label>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 rounded-xl bg-[#F15A2B] px-5 py-3 font-bold text-white transition hover:bg-[#d94a1d] shadow-md shadow-orange-500/20"
          >
            <Plus className="h-5 w-5" />
            Add Agent
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Agent ID or Name..."
          className="max-w-md w-full rounded-xl border border-gray-200 py-3 px-4 text-gray-900 focus:border-[#F15A2B]"
        />
      </div>

      <div className="overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4">Agent ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Designation</th>
                <th className="px-6 py-4">DOJ</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 border-t border-gray-100">
              {agents.map((agent) => (
                <tr key={agent.agentId} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-bold text-gray-800">{agent.agentId}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{agent.name}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{agent.designation}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">
                    {new Date(agent.doj).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{agent.phone || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold bg-emerald-100 text-emerald-700">
                      {agent.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleDelete(agent.agentId)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-6">
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-3">Add Sales Agent</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Agent ID</label>
                  <input
                    type="text"
                    value={agentId}
                    onChange={(e) => setAgentId(e.target.value)}
                    placeholder="AG002"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Smith"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Designation</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Executive"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date of Joining</label>
                  <input
                    type="date"
                    value={doj}
                    onChange={(e) => setDoj(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Remarks</label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#F15A2B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d94a1d]"
                >
                  Save Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* IMPORT PREVIEW MODAL */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-6">
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-3">Preview Uploaded Agents</h3>
            <div className="max-h-60 overflow-y-auto border border-gray-100 rounded-xl">
              <table className="w-full border-collapse text-left text-xs text-gray-500">
                <thead className="bg-gray-50 text-gray-400 uppercase font-bold">
                  <tr>
                    <th className="px-4 py-2">Agent ID</th>
                    <th className="px-4 py-2">Name</th>
                    <th className="px-4 py-2">Designation</th>
                    <th className="px-4 py-2">DOJ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {previewData.map((agent, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-bold text-gray-800">{agent.agentId}</td>
                      <td className="px-4 py-2 font-semibold text-gray-800">{agent.name}</td>
                      <td className="px-4 py-2 font-semibold text-gray-700">{agent.designation}</td>
                      <td className="px-4 py-2 font-semibold text-gray-700">{agent.doj}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                Confirm Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
