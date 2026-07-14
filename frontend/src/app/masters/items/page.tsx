'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { Plus, Download, Upload, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function ItemsMaster() {
  const { token } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  // Create Modal Form Fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [groupId, setGroupId] = useState('');
  const [brand, setBrand] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    fetchItems();
    fetchGroups();
  }, [token]);

  async function fetchItems() {
    try {
      const response = await fetch(`http://localhost:3001/masters/items`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchGroups() {
    try {
      const response = await fetch('http://localhost:3001/masters/groups', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setGroups(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/masters/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, code, groupId, brand }),
      });
      if (response.ok) {
        setShowCreateModal(false);
        fetchItems();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`http://localhost:3001/masters/items/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchItems();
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

      const parsedItems = rawData.slice(1).map((row: any) => ({
        name: row[0],
      })).filter(i => i.name);

      setPreviewData(parsedItems);
      setShowPreviewModal(true);
    };
    reader.readAsBinaryString(file);
  };

  const handleConfirmImport = async () => {
    try {
      const res = await fetch('http://localhost:3001/masters/items/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: previewData }),
      });
      if (res.ok) {
        setShowPreviewModal(false);
        fetchItems();
        fetchGroups();
      } else {
        const err = await res.json();
        alert(`Failed to import: ${err.message || 'Unknown error'}`);
      }
    } catch (e: any) {
      alert(`Network error during import: ${e.message}`);
      console.error(e);
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Item Name'],
      ['Premium Club Plywood 19mm']
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Items_Template.xlsx');
  };

  const filteredItems = items.filter(i => 
    i.name?.toLowerCase().includes(search.toLowerCase()) || 
    i.code?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Item Master</h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">Configure individual items, SKU codes, categories, and brand tiers</p>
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
            Add Item
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Item Name or Code..."
          className="max-w-md w-full rounded-xl border border-gray-200 py-3 px-4 text-gray-900 focus:border-[#F15A2B]"
        />
      </div>

      <div className="overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4">Item Code</th>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">Group</th>
                <th className="px-6 py-4">Brand</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 border-t border-gray-100">
              {paginatedItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-bold text-gray-800">{item.code}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{item.name}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{item.group?.name}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{item.brand}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold bg-emerald-100 text-emerald-700">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-6 py-4">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500 font-semibold">Page {currentPage} of {totalPages || 1}</span>
          <button 
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-6">
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-3">Add Item</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Item Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Premium Club Plywood 19mm"
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Item Code</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="PLY-003"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. PlyStory Premium"
                    className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Group</label>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm bg-white"
                  required
                >
                  <option value="">Select Group</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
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
                  Save Item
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
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-3">Preview Uploaded Items</h3>
            <div className="max-h-60 overflow-y-auto border border-gray-100 rounded-xl">
              <table className="w-full border-collapse text-left text-xs text-gray-500">
                <thead className="bg-gray-50 text-gray-400 uppercase font-bold">
                  <tr>
                    <th className="px-4 py-2">Item Name</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {previewData.map((item, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-semibold text-gray-800">{item.name}</td>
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
