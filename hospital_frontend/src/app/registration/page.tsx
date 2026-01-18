'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [degree, setDegree] = useState('');
  const [specialization, setSpecialization] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch('http://localhost:5000/doctor/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        phone,
        email,
        password,
        degree,
        specialization,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert(data.message || 'Registration successful!');
      router.push('/login');
    } else {
      alert(data.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md max-w-md w-full space-y-5"
      >
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-4">
          Doctor Registration
        </h1>

        <input
          type="text"
          placeholder="Full Name"
          className="input input-bordered w-full bg-white text-black"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="tel"
          placeholder="Phone"
          className="input input-bordered w-full bg-white text-black"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          className="input input-bordered w-full bg-white text-black"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="input input-bordered w-full bg-white text-black"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <select
          className="select select-bordered w-full bg-white text-black"
          value={degree}
          onChange={(e) => setDegree(e.target.value)}
          required
        >
          <option value="">Select Degree</option>
          <option>MBBS</option>
          <option>FCPS</option>
          <option>BDS</option>
          <option>MD</option>
          <option>MS</option>
        </select>

        <select
          className="select select-bordered w-full bg-white text-black"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          required
        >
          <option value="">Select Specialization</option>
          <option>Medicine</option>
          <option>Pediatrics</option>
          <option>Cardiology</option>
          <option>Neurology</option>
          <option>Surgery</option>
          <option>ENT</option>
        </select>

        <button
          type="submit"
          className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-semibold py-2 px-4 rounded-full shadow-md hover:scale-105 transition duration-300 w-full"
        >
          Register
        </button>
      </form>
    </div>
  );
}
