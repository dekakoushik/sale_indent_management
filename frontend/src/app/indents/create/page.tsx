'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Send, Plus, Trash2 } from 'lucide-react';
import { PageHeader, Card, Button, Input, Select } from '../../components/ui/kit';

export default function CreateIndent() {
  const { token, user } = useAuth();
  const router = useRouter();

  const [units, setUnits] = useState<any[]>([]);
  const [parties, setParties] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [itemsList, setItemsList] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);

  // Selected party details
  const [selectedParty, setSelectedParty] = useState<any>(null);

  // Form Fields
  const [unitId, setUnitId] = useState('');
  const [indentDate, setIndentDate] = useState(new Date().toISOString().split('T')[0]);
  const [partyId, setPartyId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [brand, setBrand] = useState('');
  const [gradeSegment, setGradeSegment] = useState('');
  const [tons, setTons] = useState('');
  const [remarks, setRemarks] = useState('');
  
  // Sales Person Fields
  const [agentId, setAgentId] = useState('');
  const [agentName, setAgentName] = useState('');
  const [designation, setDesignation] = useState('');
  const [team, setTeam] = useState('');

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  // Selected Items in indent
  const [selectedItems, setSelectedItems] = useState<any[]>([
    { groupId: '', itemId: '', qtyNos: '', qtySqm: '' }
  ]);

  useEffect(() => {
    async function loadMasters() {
      const headers = { Authorization: `Bearer ${token}` };
      const [resUnits, resParties, resGroups, resItems, resAgents] = await Promise.all([
        fetch('http://localhost:3001/masters/units', { headers }),
        fetch('http://localhost:3001/masters/parties', { headers }),
        fetch('http://localhost:3001/masters/groups', { headers }),
        fetch('http://localhost:3001/masters/items', { headers }),
        fetch('http://localhost:3001/masters/agents', { headers }),
      ]);

      const [unitsData, partiesData, groupsData, itemsData, agentsData] = await Promise.all([
        resUnits.json(),
        resParties.json(),
        resGroups.json(),
        resItems.json(),
        resAgents.json(),
      ]);

      setUnits(Array.isArray(unitsData) ? unitsData : []);
      setParties(Array.isArray(partiesData) ? partiesData : []);
      setGroups(Array.isArray(groupsData) ? groupsData : []);
      setItemsList(Array.isArray(itemsData) ? itemsData : []);
      setAgents(Array.isArray(agentsData) ? agentsData : []);
    }
    if (token) loadMasters();
  }, [token]);

  // Set default details if Sales user logged in
  useEffect(() => {
    if (user && user.role === 'SALES_PERSON') {
      setAgentId(user.agentId);
      setAgentName(user.name);
      // Fetch agent details for designation
      const matched = agents.find(a => a.agentId === user.agentId);
      if (matched) {
        setDesignation(matched.designation);
      }
    }
  }, [user, agents]);

  const handlePartyChange = (id: string) => {
    setPartyId(id);
    const party = parties.find(p => p.id === id);
    setSelectedParty(party || null);
  };

  const handleAgentChange = (selectedId: string) => {
    setAgentId(selectedId);
    const agent = agents.find(a => a.agentId === selectedId);
    if (agent) {
      setAgentName(agent.name);
      setDesignation(agent.designation);
    } else {
      setAgentName('');
      setDesignation('');
    }
  };

  const handleAddItemRow = () => {
    setSelectedItems([...selectedItems, { groupId: '', itemId: '', qtyNos: '', qtySqm: '', thickness: '', length: '', breadth: '' }]);
  };

  const handleRemoveItemRow = (index: number) => {
    const updated = [...selectedItems];
    updated.splice(index, 1);
    setSelectedItems(updated);
  };

  const handleItemRowChange = (index: number, field: string, value: string) => {
    const updated = [...selectedItems];
    updated[index][field] = value;
    setSelectedItems(updated);
  };

  const handleSubmit = async (status: 'DRAFT' | 'SUBMITTED') => {
    try {
      const payload = {
        unitId,
        indentDate: new Date(indentDate),
        partyId,
        companyName,
        brand: brand.toUpperCase(),
        gradeSegment: gradeSegment.toUpperCase(),
        tons: parseFloat(tons || '0'),
        remarks,
        agentId,
        team: team.toUpperCase(),
        items: selectedItems.map(item => ({
          groupId: item.groupId,
          itemId: item.itemId,
          qtyNos: parseInt(item.qtyNos || '0'),
          qtySqm: parseFloat(item.qtySqm || '0'),
          thickness: item.thickness ? parseFloat(item.thickness) : null,
          length: item.length ? parseFloat(item.length) : null,
          breadth: item.breadth ? parseFloat(item.breadth) : null,
        }))
      };

      const response = await fetch('http://localhost:3001/indents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Creation failed');

      if (status === 'SUBMITTED') {
        await fetch(`http://localhost:3001/indents/${data.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...payload, status: 'SUBMITTED' }),
        });
      }

      router.push('/indents');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-150 rounded-xl transition">
          <ArrowLeft className="h-6 w-6 text-gray-600" />
        </button>
        <PageHeader title="Create Indent" subtitle="Initialize a new sales indent document" />
      </div>

      <Card className="space-y-6">
        <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2">General Details</h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Select
            label="Unit"
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            options={[{ value: '', label: 'Select Unit' }, ...units.map(u => ({ value: u.id, label: `${u.unitName} (${u.unitCode})` }))]}
            required
          />

          <Input
            label="Indent Date"
            type="date"
            value={indentDate}
            onChange={(e) => setIndentDate(e.target.value)}
            required
          />

          <Select
            label="Party Name"
            value={partyId}
            onChange={(e) => handlePartyChange(e.target.value)}
            options={[{ value: '', label: 'Select Party' }, ...parties.map(p => ({ value: p.id, label: p.name }))]}
            required
          />
        </div>

        {selectedParty && (
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="font-bold text-gray-400 block uppercase">Address</span>
              <span className="font-semibold text-gray-700">{selectedParty.address}</span>
            </div>
            <div>
              <span className="font-bold text-gray-400 block uppercase">State</span>
              <span className="font-semibold text-gray-700">{selectedParty.state}</span>
            </div>
            <div>
              <span className="font-bold text-gray-400 block uppercase">GSTIN</span>
              <span className="font-semibold text-gray-700">{selectedParty.gst}</span>
            </div>
          </div>
        )}

        <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2 pt-4">Sales Agent Information</h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isAdmin ? (
            <Select
              label="Sales Agent ID"
              value={agentId}
              onChange={(e) => handleAgentChange(e.target.value)}
              options={[{ value: '', label: 'Select Agent' }, ...agents.map(a => ({ value: a.agentId, label: `${a.agentId} - ${a.name}` }))]}
              required
            />
          ) : (
            <Input label="Agent ID" value={agentId} readOnly className="bg-gray-50" />
          )}
          <Input label="Sales Person Name" value={agentName} readOnly className="bg-gray-50" />
          <Input label="Designation" value={designation} readOnly className="bg-gray-50" />
          <Input
            label="Team"
            value={team}
            onChange={(e) => setTeam(e.target.value.toUpperCase())}
            placeholder="e.g. CORE TEAM"
            className="uppercase"
          />
        </div>

        <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2 pt-4">Segment & Volume</h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
          <Input
            label="Company Name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. PlyStory Corporate"
          />
          <Input
            label="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. PREMIUM"
            className="uppercase"
          />
          <Input
            label="Grade Segment"
            value={gradeSegment}
            onChange={(e) => setGradeSegment(e.target.value)}
            placeholder="e.g. CLUB"
            className="uppercase"
          />
          <Input
            label="Tons"
            type="number"
            step="0.01"
            value={tons}
            onChange={(e) => setTons(e.target.value)}
            placeholder="0.0"
          />
        </div>

        <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2 pt-4">Order Items</h3>
        <div className="space-y-4">
          {selectedItems.map((item, index) => (
            <div key={index} className="flex flex-col sm:flex-row flex-wrap items-end gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50/50">
              <div className="flex-1 w-full">
                <Select
                  label="Group"
                  value={item.groupId}
                  onChange={(e) => handleItemRowChange(index, 'groupId', e.target.value)}
                  options={[{ value: '', label: 'Select Group' }, ...groups.map(g => ({ value: g.id, label: g.name }))]}
                />
              </div>

              <div className="flex-1 w-full">
                <Select
                  label="Item"
                  value={item.itemId}
                  onChange={(e) => handleItemRowChange(index, 'itemId', e.target.value)}
                  options={[{ value: '', label: 'Select Item' }, ...itemsList
                    .map(i => ({ value: i.id, label: i.code ? `${i.name} (${i.code})` : i.name }))
                  ]}
                />
              </div>

              <div className="w-full sm:w-20">
                <Input
                  label="Thick (mm)"
                  type="number"
                  step="0.01"
                  value={item.thickness || ''}
                  onChange={(e) => handleItemRowChange(index, 'thickness', e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="w-full sm:w-20">
                <Input
                  label="Len"
                  type="number"
                  step="0.01"
                  value={item.length || ''}
                  onChange={(e) => handleItemRowChange(index, 'length', e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="w-full sm:w-20">
                <Input
                  label="Brd (ft)"
                  type="number"
                  step="0.01"
                  value={item.breadth || ''}
                  onChange={(e) => handleItemRowChange(index, 'breadth', e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="w-full sm:w-24">
                <Input
                  label="Qty (Nos)"
                  type="number"
                  value={item.qtyNos}
                  onChange={(e) => handleItemRowChange(index, 'qtyNos', e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="w-full sm:w-24">
                <Input
                  label="Qty (SQM)"
                  type="number"
                  step="0.01"
                  value={item.qtySqm}
                  onChange={(e) => handleItemRowChange(index, 'qtySqm', e.target.value)}
                  placeholder="0.0"
                />
              </div>

              {selectedItems.length > 1 && (
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => handleRemoveItemRow(index)}
                  className="p-3 text-red-500 hover:bg-red-50 rounded-xl"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddItemRow}
            className="flex items-center gap-2 text-[#F15A2B] font-bold text-sm hover:underline"
          >
            <Plus className="h-4 w-4" /> Add Item Row
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Remarks</label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={3}
            placeholder="Additional requirements or shipping notes..."
            className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm text-gray-900 focus:border-[#F15A2B] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-4 border-t border-gray-100 pt-6">
          <Button variant="secondary" onClick={() => handleSubmit('DRAFT')}>
            Save Draft
          </Button>
          <Button onClick={() => handleSubmit('SUBMITTED')}>
            Submit Indent
          </Button>
        </div>
      </Card>
    </div>
  );
}
