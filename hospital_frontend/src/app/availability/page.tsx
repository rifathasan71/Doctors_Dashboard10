'use client';

import { useEffect, useState } from 'react';

type Availability = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
};

export default function AvailabilityPage() {
  const [availabilityList, setAvailabilityList] = useState<Availability[]>([]);
  const [formData, setFormData] = useState<Availability>({
    dayOfWeek: '',
    startTime: '',
    endTime: '',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const fetchAvailability = async () => {
  try {
    const res = await fetch('http://localhost:5000/availability', {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (res.ok) {
      const list = Array.isArray(data) ? data : data.availability;
      setAvailabilityList(list || []);
    } else {
      setMessage(data.message || 'Failed to fetch availability');
    }
  } catch (err) {
    console.error('Fetch error:', err);
    setMessage('An error occurred while loading availability');
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    if (token) fetchAvailability();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
       body: JSON.stringify({
  availability: [formData],
}),

      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Availability set successfully');
        setFormData({ dayOfWeek: '', startTime: '', endTime: '' });
        fetchAvailability(); // Refresh the list
      } else {
        setMessage(data.message || 'Failed to set availability');
      }
    } catch (err) {
      console.error('Submit error:', err);
      setMessage('An error occurred while setting availability');
    }
  };

  return (
    <div className="p-6 space-y-6 bg-blue-800 min-h-screen text-white">
      <h1 className="text-3xl font-bold">Doctor Availability</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white text-black p-6 rounded-xl shadow space-y-4 max-w-xl"
      >
        <h2 className="text-xl font-semibold text-blue-800">Set Your Availability</h2>

        <div className="space-y-2">
          <label className="block font-medium">Day of Week</label>
          <select
            className="select select-bordered w-full"
            value={formData.dayOfWeek}
            onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
            required
          >
            <option value="">Select Day</option>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
              (day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              )
            )}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">Start Time</label>
            <input
              type="time"
              className="input input-bordered w-full"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block font-medium">End Time</label>
            <input
              type="time"
              className="input input-bordered w-full"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-semibold py-2 px-6 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition duration-300"
        >
          Submit Availability
        </button>

        {message && <p className="text-sm mt-2 text-blue-700">{message}</p>}
      </form>

      {/* Availability Display */}
      <div className="bg-white text-black p-6 rounded-xl shadow max-w-xl space-y-4">
        <h2 className="text-xl font-semibold text-blue-800">Your Current Availability</h2>

        {loading ? (
          <p>Loading...</p>
        ) : availabilityList.length === 0 ? (
          <p className="text-gray-500">No availability set.</p>
        ) : (
          <ul className="space-y-2">
            {availabilityList.map((a, index) => (
              <li
                key={index}
                className="flex justify-between items-center bg-blue-50 px-4 py-2 rounded-lg"
              >
                <span className="font-medium">{a.dayOfWeek}</span>
                <span className="text-sm">
                  {a.startTime} - {a.endTime}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
