'use client';

import { useEffect, useState } from 'react';

type Appointment = {
  id: number;
  patientName: string;
  reason: string;
  appointmentDate: string;
  status: string;
  discount_percentage: number;
};

export default function AllAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [loading, setLoading] = useState(true);
const [discountUpdate, setDiscountUpdate] = useState(0);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const fetchAppointments = async () => {
    try {
      const res = await fetch('http://localhost:5000/appointments/all', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setAppointments(data);
      } else {
        alert(data.message || 'Failed to load appointments');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Could not fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchAppointments();
  }, [token]);

  const handleEditClick = (appt: Appointment) => {
    setEditingId(appt.id);
    setStatusUpdate(appt.status);
     setDiscountUpdate(appt.discount_percentage || 0);
  };

 const handleSaveStatus = async (id: number) => {
  try {
    const res = await fetch(`http://localhost:5000/appointments/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: statusUpdate,
        discount_percentage: discountUpdate,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert('Updated successfully');
      setEditingId(null);
      fetchAppointments();
    } else {
      alert(data.message || 'Update failed');
    }
  } catch (err) {
    console.error('Update error:', err);
  }
};


  if (loading)
    return <div className="text-center p-6 text-blue-600">Loading appointments...</div>;

  return (
    <div className="p-8 min-h-screen bg-blue-50">
      <h1 className="text-3xl font-bold text-blue-800 mb-6">All Appointments</h1>

      {appointments.length === 0 ? (
        <p className="text-gray-600">No appointments found.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-blue-100 shadow-sm">
          <table className="min-w-full text-sm text-left text-gray-800">
            <thead className="text-xs uppercase bg-blue-100 text-blue-900">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Patient</th>
                <th className="px-6 py-3">Reason</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Discount (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {appointments.map((appt, index) => (
                <tr
                  key={appt.id}
                  className={`${
                    index % 2 === 0 ? 'bg-blue-50' : 'bg-white'
                  } hover:bg-blue-100 transition-colors`}
                >
                  <td className="px-6 py-4 font-medium">{appt.id}</td>
                  <td className="px-6 py-4">{appt.patientName}</td>
                  <td className="px-6 py-4">{appt.reason}</td>
                  <td className="px-6 py-4">
                    {new Date(appt.appointmentDate).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === appt.id ? (
                      <select
                        className="border border-blue-300 rounded-md px-2 py-1 text-sm bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                        value={statusUpdate}
                        onChange={(e) => setStatusUpdate(e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    ) : (
                      <span className="capitalize font-medium text-gray-700">
                        {appt.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === appt.id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveStatus(appt.id)}
                          className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded-md"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="bg-gray-300 hover:bg-gray-400 text-sm px-3 py-1 rounded-md"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEditClick(appt)}
                        className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1 rounded-md"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                  <td>
  {editingId === appt.id ? (
    <input
      type="number"
      min="0"
      max="100"
      className="input input-bordered w-24 bg-white text-black"
      value={discountUpdate}
      onChange={(e) => setDiscountUpdate(Number(e.target.value))}
    />
  ) : (
    `${appt.discount_percentage}%`
  )}
</td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
