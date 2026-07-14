'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { Plus, BadgeCheck, Trash2 } from 'lucide-react';
import { PageHeader, Card, Button, Input, Badge } from '../../components/ui/kit';
import { ResponsiveTable } from '../../components/ui/table';

export default function UnitsMaster() {
  const { token } = useAuth();
  const [units, setUnits] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  
  // Create Modal
  const [unitName, setUnitName] = useState('');
  const [unitCode, setUnitCode] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUnits();
  }, [token]);

  async function fetchUnits() {
    try {
      const response = await fetch('http://localhost:3001/masters/units', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setUnits(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('http://localhost:3001/masters/units', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ unitName, unitCode: unitCode.toUpperCase() }),
      });
      if (response.ok) {
        setUnitName('');
        setUnitCode('');
        setShowCreateModal(false);
        fetchUnits();
      } else {
        const errData = await response.json();
        setError(errData.message || 'Failed to save unit. Code/Name may already exist.');
      }
    } catch (e: any) {
      setError(e.message || 'Network error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this unit?')) return;
    try {
      const res = await fetch(`http://localhost:3001/masters/units/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchUnits();
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = units.filter(u =>
    u.unitName.toLowerCase().includes(search.toLowerCase()) ||
    u.unitCode.toLowerCase().includes(search.toLowerCase())
  );

  const headers = ['Unit Name', 'Code', 'Actions'];
  const tableRows = filtered.map(u => [
    <span key="name" className="font-bold text-gray-900">{u.unitName}</span>,
    <span key="code" className="font-mono font-bold text-[#F15A2B] bg-orange-50 px-2.5 py-1 rounded-lg text-xs">{u.unitCode}</span>,
    <button key="delete" onClick={() => handleDelete(u.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
      <Trash2 className="h-4 w-4" />
    </button>
  ]);

  const mobileCards = filtered.map(u => (
    <Card key={u.id} className="flex justify-between items-center border border-gray-150">
      <div className="flex flex-col">
        <span className="font-bold text-gray-900">{u.unitName}</span>
        <span className="font-mono font-bold text-[#F15A2B] bg-orange-50 px-2 py-1 rounded-lg text-xs w-max mt-1">{u.unitCode}</span>
      </div>
      <button onClick={() => handleDelete(u.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
        <Trash2 className="h-5 w-5" />
      </button>
    </Card>
  ));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unit Master"
        subtitle="Manage manufacturing or sales units"
        actions={
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-5 w-5" /> Add Unit
          </Button>
        }
      />

      <Card className="max-w-md">
        <Input
          placeholder="Search by Unit name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      <ResponsiveTable
        headers={headers}
        rows={tableRows}
        mobileCards={mobileCards}
      />

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-6">
            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-2">Add New Unit</h3>
            
            {error && (
              <div className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600 border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Unit Name"
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                placeholder="e.g. Unit V"
                required
              />
              <Input
                label="Unit Code"
                value={unitCode}
                onChange={(e) => setUnitCode(e.target.value)}
                placeholder="e.g. U5"
                className="uppercase"
                required
              />
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Save Unit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
