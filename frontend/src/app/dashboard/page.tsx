'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/auth-context';
import { ShoppingCart, CheckCircle, XCircle, AlertCircle, TrendingUp, Layers, Users, Map } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [groups, setGroups] = useState<any[]>([]);

  // Load Groups master for the filter selector
  useEffect(() => {
    async function loadGroups() {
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
    if (token) loadGroups();
  }, [token]);

  useEffect(() => {
    async function fetchSummary() {
      try {
        setLoading(true);
        let url = 'http://localhost:3001/dashboard/summary';
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (selectedGroup) params.append('groupId', selectedGroup);
        
        const queryString = params.toString();
        if (queryString) url += `?${queryString}`;

        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setSummary(data.cards);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (token) fetchSummary();
  }, [token, startDate, endDate, selectedGroup]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded bg-gray-200 animate-pulse" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-gray-100 p-6 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Mock data for trends
  const trendData = [
    { name: 'Jul 08', amount: 4000 },
    { name: 'Jul 09', amount: 3000 },
    { name: 'Jul 10', amount: 2000 },
    { name: 'Jul 11', amount: 2780 },
    { name: 'Jul 12', amount: 1890 },
    { name: 'Jul 13', amount: 3490 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">BI Dashboard</h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">Real-time Sales Indent Analytics</p>
        </div>
        
        {/* Date & Group Filters Card */}
        <div className="flex flex-wrap items-center gap-3 bg-white p-3 border border-gray-200 rounded-[12px] shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase">Group</span>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="rounded-lg border border-gray-200 py-1.5 px-3 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#F15A2B] bg-white"
            >
              <option value="">All Groups</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase">From</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-gray-200 py-1.5 px-3 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#F15A2B]"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase">To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-gray-200 py-1.5 px-3 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#F15A2B]"
            />
          </div>
          {(startDate || endDate || selectedGroup) && (
            <button
              onClick={() => { setStartDate(''); setEndDate(''); setSelectedGroup(''); }}
              className="text-xs font-bold text-red-500 hover:text-red-650 px-2"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Today's Orders</span>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.todayOrders || 0}</h3>
          </div>
          <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
            <ShoppingCart className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Monthly Orders</span>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.monthlyOrders || 0}</h3>
          </div>
          <div className="p-3 bg-purple-50 text-purple-500 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Pending Review</span>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.pending || 0}</h3>
          </div>
          <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
            <AlertCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Approved Orders</span>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.approved || 0}</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-500 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Metrics Section */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm">
          <span className="text-xs font-bold text-gray-400 uppercase">Today's SQM</span>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.todaySqm || 0}</h3>
        </div>
        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm">
          <span className="text-xs font-bold text-gray-400 uppercase">Today's Tons</span>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.todayTons || 0}</h3>
        </div>
        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm">
          <span className="text-xs font-bold text-gray-400 uppercase">Monthly SQM</span>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.monthlySqm || 0}</h3>
        </div>
        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm">
          <span className="text-xs font-bold text-gray-400 uppercase">Monthly Tons</span>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">{summary?.monthlyTons || 0}</h3>
        </div>
      </div>

      {/* BI Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly Trend</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F15A2B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#F15A2B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="amount" stroke="#F15A2B" strokeWidth={2} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Group and Item Stats distribution tables */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Group Distribution</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-500">
                <thead className="bg-gray-50 uppercase font-bold text-gray-400">
                  <tr>
                    <th className="px-4 py-2">Group</th>
                    <th className="px-4 py-2">Orders</th>
                    <th className="px-4 py-2">SQM</th>
                    <th className="px-4 py-2">Tons</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-semibold text-gray-700">
                  {summary?.groupStats?.map((g: any, idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 font-bold text-gray-900">{g.name}</td>
                      <td className="px-4 py-2">{g.orders}</td>
                      <td className="px-4 py-2">{Number(g.sqm).toFixed(2)}</td>
                      <td className="px-4 py-2">{Number(g.tons).toFixed(2)}</td>
                    </tr>
                  ))}
                  {(!summary?.groupStats || summary.groupStats.length === 0) && (
                    <tr><td colSpan={4} className="text-center py-4 text-gray-400">No group data seeded</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Item Distribution</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-500">
                <thead className="bg-gray-50 uppercase font-bold text-gray-400">
                  <tr>
                    <th className="px-4 py-2">Item Name</th>
                    <th className="px-4 py-2">Orders</th>
                    <th className="px-4 py-2">SQM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-semibold text-gray-700">
                  {summary?.itemStats?.map((it: any, idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 font-bold text-gray-900">{it.name}</td>
                      <td className="px-4 py-2">{it.orders}</td>
                      <td className="px-4 py-2">{Number(it.sqm).toFixed(2)}</td>
                    </tr>
                  ))}
                  {(!summary?.itemStats || summary.itemStats.length === 0) && (
                    <tr><td colSpan={3} className="text-center py-4 text-gray-400">No item data seeded</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
