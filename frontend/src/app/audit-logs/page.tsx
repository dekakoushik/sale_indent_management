'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/auth-context';
import { ShieldCheck, Database, Calendar } from 'lucide-react';

export default function AuditLogs() {
  const { token } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const response = await fetch('http://localhost:3001/dashboard/audit-logs', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setLogs(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (token) fetchLogs();
  }, [token]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500 font-semibold">Loading Audit Trails...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Security Audit Logs</h1>
        <p className="text-sm text-gray-500 font-semibold mt-1">Trace administrative changes, bulk uploads, and authentication attempts</p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Agent ID / User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">IP Address</th>
                <th className="px-6 py-4">Payload Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 border-t border-gray-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-semibold text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-800">{log.username}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold bg-amber-55/10 text-amber-800">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 font-mono text-xs">{log.ipAddress}</td>
                  <td className="px-6 py-4 max-w-xs truncate text-xs text-gray-400 font-mono" title={log.newValue}>
                    {log.newValue}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-medium">
                    No logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
