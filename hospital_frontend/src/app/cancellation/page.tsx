'use client';

import { useEffect, useState } from 'react';

type CancellationRequest = {
  doctorId: number;
  targetDate: string;
  reason: string;
  status?: string; // optionally used for future admin actions
};

export default function CancellationPage() {
  const [formData, setFormData] = useState<CancellationRequest>({
    doctorId: 1,
    targetDate: '',
    reason: '',
  });

  const [pendingRequests, setPendingRequests] = useState<CancellationRequest[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // Fetch pending requests
  const fetchPendingRequests = async () => {
    try {
      const res = await fetch('http://localhost:5000/cancellation/pending', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setPendingRequests(Array.isArray(data) ? data : []);
      } else {
        setMessage(data.message || 'Failed to load pending cancellations');
      }
    } catch (err) {
      console.error('Error fetching cancellations:', err);
      setMessage('Could not load pending cancellations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchPendingRequests();
  }, [token]);

  // Submit new cancellation request
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:5000/cancellation/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Cancellation request submitted successfully');
        setFormData({ doctorId: 1, targetDate: '', reason: '' });
        fetchPendingRequests(); // refresh list
      } else {
        setMessage(data.message || 'Submission failed');
      }
    } catch (err) {
      console.error('Submission error:', err);
      setMessage('An error occurred while submitting request');
    }
  };

  return (
    <div className="p-6 space-y-6 bg-blue-800 min-h-screen text-white">
      <h1 className="text-3xl font-bold">Request Cancellation</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white text-black p-6 rounded-xl shadow space-y-4 max-w-xl"
      >
        <h2 className="text-xl font-semibold text-blue-800">Submit a Cancellation Request</h2>

        <div>
          <label className="block font-medium">Target Date</label>
          <input
            type="date"
            className="input input-bordered w-full"
            value={formData.targetDate}
            onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block font-medium">Reason</label>
          <textarea
            className="textarea textarea-bordered w-full"
            placeholder="Reason for cancellation"
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            required
          ></textarea>
        </div>

        <button
          type="submit"
          className="bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold py-2 px-6 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition duration-300"
        >
          Submit Request
        </button>

        {message && <p className="text-blue-800 text-sm mt-2">{message}</p>}
      </form>

      {/* Pending Requests */}
      <div className="bg-white text-black p-6 rounded-xl shadow max-w-xl space-y-4">
        <h2 className="text-xl font-semibold text-blue-800">Your Pending Requests</h2>

        {loading ? (
          <p>Loading...</p>
        ) : pendingRequests.length === 0 ? (
          <p className="text-gray-500">No pending requests found.</p>
        ) : (
          <ul className="space-y-2">
            {pendingRequests.map((req, index) => (
              <li
                key={index}
                className="flex justify-between items-center bg-blue-50 px-4 py-2 rounded-lg"
              >
                <div>
                  <p className="font-medium">{req.targetDate}</p>
                  <p className="text-sm text-gray-600">{req.reason}</p>
                </div>
                <span className="text-sm capitalize text-blue-700">
                  {req.status || 'pending'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
