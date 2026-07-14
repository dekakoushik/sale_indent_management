'use client';

import { useState } from 'react';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [agentId, setAgentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Verification failed');
      setMessage(`Reset requested. Use token: ${data.resetToken} to reset password.`);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="PlyStory Logo" className="h-16 w-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">Reset Password</h2>
          <p className="text-sm text-gray-500 text-center">Enter your Agent ID to receive reset instructions</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700 border border-green-200 break-all">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Agent ID</label>
            <input
              type="text"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-3 px-4 text-gray-900 focus:border-[#F15A2B] focus:outline-none focus:ring-1 focus:ring-[#F15A2B]"
              placeholder="e.g. AG001"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#F15A2B] py-3 text-center font-bold text-white transition hover:bg-[#d94a1d] disabled:opacity-50"
          >
            {loading ? 'Sending Request...' : 'Send Request'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center">
          <a href="/login" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 font-semibold transition">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </a>
        </div>
      </div>
    </div>
  );
}
