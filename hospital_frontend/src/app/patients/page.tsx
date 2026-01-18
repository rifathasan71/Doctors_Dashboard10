"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
}

export default function PatientListPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = [2, 3, 4, 5, 6, 7];

    async function fetchPatients() {
      const token = localStorage.getItem("token");
      try {
        console.log("Token used:", token);
        const results = await Promise.all(
          ids.map(async (id) => {
            const res = await fetch(`http://localhost:5000/patients/${id}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
            if (res.ok) return await res.json();
            return null;
          })
        );

        const filtered = results.filter((p) => p !== null);
        setPatients(filtered as Patient[]);
      } catch (err) {
        console.error("Error fetching patients", err);
      } finally {
        setLoading(false);
      }
    }

    fetchPatients();
  }, []);

  return (
    <div className="bg-[url('https://img.freepik.com/free-vector/doctor-taking-blood-sample-old-patient-hospital-man-doing-checkup-examination-clinic-senior-sitting-chair_575670-1318.jpg?semt=ais_hybrid&w=740')] bg-cover bg-center bg-no-repeat h-screen w-full">
      <h1 className="text-3xl font-bold text-blue-800 mb-8">My Patients</h1>

      {loading ? (
        <div className="text-center text-blue-600">Loading patients...</div>
      ) : patients.length === 0 ? (
        <div className="text-center text-gray-600">No patients found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {patients.map((patient) => (
            <div
              key={patient.id}
              className="bg-white shadow-md border border-blue-100 rounded-lg p-6 flex justify-between items-center hover:shadow-lg transition"
            >
              <div>
                <h2 className="text-lg font-semibold text-blue-700">
                  {patient.name}
                </h2>
                <p className="text-sm text-gray-600">
                  Age: {patient.age} | Gender: {patient.gender}
                </p>
              </div>

              <Link href={`/patients/${patient.id}`}>
                <button className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 text-sm rounded-md transition">
                  View
                </button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
