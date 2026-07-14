'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { Plus, Download, Upload, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function PartiesMaster() {
  const { token } = useAuth();
  const [parties, setParties] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  // Create Modal Form Fields
  const [name, setName] = useState('');
  const [gst, setGst] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);

  useEffect(() => {
    fetchParties();
  }, [token, search]);

  async function fetchParties() {
    try {
      const response = await fetch(`http://localhost:3001/masters/parties?search=${search}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setParties(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/masters/parties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, gst, address, state, phone, email }),
      });
      if (response.ok) {
        setShowCreateModal(false);
        fetchParties();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this party?')) return;
    try {
      const res = await fetch(`http://localhost:3001/masters/parties/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchParties();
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
      const rawData: any[] = XLSX.utils.sheet_to_json(sheet);

      const parsedParties = rawData.map((row: any) => {
        const getVal = (possibleKeys: string[]) => {
          const key = Object.keys(row).find(k => possibleKeys.includes(k.trim().toLowerCase()));
          return key ? row[key] : null;
        };

        return {
          name: getVal(['party name', 'party', 'name']),
          gst: getVal(['gst', 'gstin'])?.toString() || null,
          address: getVal(['address']),
          state: getVal(['state']),
          phone: getVal(['phone', 'contact'])?.toString() || null,
          email: getVal(['email']) || null,
        };
      }).filter(p => p.name);

      setPreviewData(parsedParties);
      setShowPreviewModal(true);
    };
    reader.readAsBinaryString(file);
  };

  const handleConfirmImport = async () => {
    try {
      await fetch('http://localhost:3001/masters/parties/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ parties: previewData }),
      });
      setShowPreviewModal(false);
      fetchParties();
    } catch (e) {
      console.error(e);
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Party Name', 'GST', 'Address', 'State', 'Phone', 'Email'],
      ['Balaji Plywoods', '07AAAAA2222A1Z1', 'Shop 4, Timber Market', 'Delhi', '9898989898', 'balaji@example.com']
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Parties_Template.xlsx');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Party Master</h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">Configure distribution parties, dealers, and shipping addresses</p>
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
            Add Party
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Party Name or GST..."
          className="max-w-md w-full rounded-xl border border-gray-200 py-3 px-4 text-gray-900 focus:border-[#F15A2B]"
        />
      </div>

      <div className="overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4">Party Name</th>
                <th className="px-6 py-4">GST</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">State</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 border-t border-gray-100">
              {parties.map((party) => (
                <tr key={party.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-bold text-gray-800">{party.name}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{party.gst}</td>
                  <td className="px-6 py-4 text-gray-600 truncate max-w-xs">{party.address}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{party.state}</td>
                  <td className="px-6 py-4 text-gray-600">{party.phone || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold bg-emerald-100 text-emerald-700">
                      {party.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleDelete(party.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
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
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-3">Add Party</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Party Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Balaji Plywoods"
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={gst}
                    onChange={(e) => setGst(e.target.value)}
                    placeholder="e.g. 07AAAAA2222A1Z1"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Delhi"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street details..."
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  required
                />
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
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                  Save Party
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
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-3">Preview Uploaded Parties</h3>
            <div className="max-h-60 overflow-y-auto border border-gray-100 rounded-xl">
              <table className="w-full border-collapse text-left text-xs text-gray-500">
                <thead className="bg-gray-50 text-gray-400 uppercase font-bold">
                  <tr>
                    <th className="px-4 py-2">Party Name</th>
                    <th className="px-4 py-2">GST</th>
                    <th className="px-4 py-2">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {previewData.map((p, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-bold text-gray-800">{p.name}</td>
                      <td className="px-4 py-2 font-semibold text-gray-800">{p.gst}</td>
                      <td className="px-4 py-2 font-semibold text-gray-700">{p.state}</td>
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
