"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-green-50 p-4 flex flex-col justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-8 text-green-700">Doctor Dashboard</h2>
          <ul className="space-y-4">
            <li>
              <Link
                href="/dashboard"
                className="block bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg hover:bg-green-200 transition"
              >
               Home
              </Link>
            </li>
            <li>
              <Link
                href="/patients"
                className="block bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg hover:bg-green-200 transition"
              >
                Patients
              </Link>
            </li>
            <li>
              <Link
                href="/appointments"
                className="block bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg hover:bg-green-200 transition"
              >
                Appointments
              </Link>
            </li>
            <li>
              <Link
                href="/availability"
                className="block bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg hover:bg-green-200 transition"
              >
                Availability
              </Link>
            </li>
            <li>
              <Link
                href="/cancellation"
                className="block bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg hover:bg-green-200 transition"
              >
                Cancellation
              </Link>
            </li>
          </ul>
        </div>

        <button
          onClick={handleLogout}
          className="mt-8 bg-red-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </aside>

      <main className="flex-1 p-8 bg-base-100">{children}</main>
    </div>
  );
}
