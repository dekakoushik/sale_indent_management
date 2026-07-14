'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { Plus, Download, Upload, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { PageHeader, Card, Button, Input, Select, Badge } from '../../components/ui/kit';
import { ResponsiveTable } from '../../components/ui/table';
import { exportToExcel, exportToCSV } from '../../utils/export';

export default function GroupsMaster() {
  const { token } = useAuth();
  const [groups, setGroups] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  
  // Create Modal
  const [name, setName] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchGroups();
  }, [token]);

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
    setError('');
    try {
      const response = await fetch('http://localhost:3001/masters/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });
      if (response.ok) {
        setName('');
        setShowCreateModal(false);
        fetchGroups();
      } else {
        const errData = await response.json();
        setError(errData.message || 'Failed to save group. It may already exist.');
      }
    } catch (e: any) {
      setError(e.message || 'Network error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this group?')) return;
    try {
      const res = await fetch(`http://localhost:3001/masters/groups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchGroups();
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const headers = ['Group Name', 'Status', 'Actions'];
  const tableRows = paginated.map(g => [
    <span key="name" className="font-bold text-gray-900">{g.name}</span>,
    <Badge key="status" status={g.status} />,
    <button key="delete" onClick={() => handleDelete(g.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
      <Trash2 className="h-4 w-4" />
    </button>
  ]);

  const mobileCards = paginated.map(g => (
    <Card key={g.id} className="flex justify-between items-center border border-gray-150">
      <div className="flex flex-col">
        <span className="font-bold text-gray-900">{g.name}</span>
        <Badge status={g.status} />
      </div>
      <button onClick={() => handleDelete(g.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
        <Trash2 className="h-5 w-5" />
      </button>
    </Card>
  ));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Group Master"
        subtitle="Manage inventory item groups"
        actions={
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-5 w-5" /> Add Group
          </Button>
        }
      />

      <Card className="max-w-md">
        <Input
          placeholder="Search by Group name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      <ResponsiveTable
        headers={headers}
        rows={tableRows}
        mobileCards={mobileCards}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-6">
            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-2">Add New Group</h3>
            
            {error && (
              <div className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600 border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Group Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Block Board"
                required
              />
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Save Group
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
