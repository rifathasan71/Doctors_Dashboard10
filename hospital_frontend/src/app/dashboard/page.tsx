'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

type DashboardData = {
  total: number;
  accepted: number;
  pending: number;
  rejected: number;
  cancelled: number;
  from: string;
  to: string;
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
    const [timeRange, setTimeRange] = useState("monthly");


  useEffect(() => {
  const fetchDashboard = async () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/login");

    try {
      const res = await axios.get(`http://localhost:5000/appointments/dashboard?type=${timeRange}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setData(res.data);
    } catch (err) {
      console.error("Dashboard fetch failed:", err);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  fetchDashboard();
}, [router, timeRange]);


  if (loading)
    return <div className="p-6 text-center text-blue-700">Loading dashboard...</div>;

  if (!data)
    return (
      <div className="p-6 text-center text-red-500">
        Failed to load dashboard data.
      </div>
    );

  const calculatedIncome = data.accepted * 500;

<div className="mb-4">
  <label className="mr-2 font-medium">Select Time Range:</label>
  <select
    className="select select-bordered bg-white text-black"
    value={timeRange}
    onChange={(e) => setTimeRange(e.target.value)}
  >
    <option value="daily">Daily</option>
    <option value="monthly">Monthly</option>
    <option value="yearly">Yearly</option>
  </select>
</div>

  const cards = [
    { label: 'Total Appointments', value: data.total, color: 'bg-blue-100 text-blue-900' },
    { label: 'Accepted', value: data.accepted, color: 'bg-green-100 text-green-900' },
    { label: 'Pending', value: data.pending, color: 'bg-yellow-100 text-yellow-900' },
    { label: 'Rejected', value: data.rejected, color: 'bg-red-100 text-red-900' },
    { label: 'Cancelled', value: data.cancelled, color: 'bg-gray-100 text-gray-900' },
    { label: 'Total Income', value: `${calculatedIncome}`, color: 'bg-purple-100 text-purple-900' },
    { label: 'From', value: new Date(data.from).toLocaleDateString(), color: 'bg-indigo-100 text-indigo-900' },
    { label: 'To', value: new Date(data.to).toLocaleDateString(), color: 'bg-indigo-200 text-indigo-900' },
  ];

  return (
  <div className="bg-[url('https://cdn.prod.website-files.com/621e4d52f1ad2b06f94db1e5/65b13a298198f78918d1e4bd_doctor.jpg')] bg-cover bg-center bg-no-repeat h-screen w-full">
    <div className="flex justify-between items-center mb-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <select
        className="select select-bordered bg-white text-black"
        value={timeRange}
        onChange={(e) => setTimeRange(e.target.value)}
      >
        <option value="daily">Daily</option>
        <option value="monthly">Monthly</option>
        <option value="yearly">Yearly</option>
      </select>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div key={index} className={`rounded-xl ${card.color} text-white p-4 shadow-md`}>
          <div className="text-sm uppercase tracking-wide">{card.label}</div>
          <div className="text-2xl font-bold">{card.value}</div>
        </div>
      ))}
    </div>
  </div>
);

}
