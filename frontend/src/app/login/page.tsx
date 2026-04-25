"use client";

import api from "@/src/lib/api";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useUserStore } from "@/src/store/useUserStore";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    emailOrPhone: "",
    password: "",
  });
  const setToken = useAuthStore((s) => s.setToken);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("Login form submitted:", formData);
    try {
      const response = await api.post("/auth/login", {
        emailOrPhone: formData.emailOrPhone,
        password: formData.password,
      });
      toast.success("Login submitted. Connect this to backend later.");
      // TODO: delete the above toast and uncomment the below lines once backend is ready
      toast.success(
        `Login successful. Welcome, ${JSON.stringify(response.data)}!`,
      );
      setToken(response.data.access_token);
      useUserStore.getState().setUser({
        id: response.data.user_id,
        role: response.data.role,
        fullName: response.data.user.fullName,
        email: response.data.user.email,
      });

      router.push("/");
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Login failed.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
          <p className="mt-2 text-sm text-gray-600">
            Login to view alerts, submit reports, and manage your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="emailOrPhone"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email or Phone Number
            </label>
            <input
              id="emailOrPhone"
              name="emailOrPhone"
              type="text"
              value={formData.emailOrPhone}
              onChange={handleChange}
              placeholder="Enter your email or phone number"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
              required
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-sm text-gray-500 hover:text-black"
              >
                Forgot password?
              </Link>
            </div>

            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Login
          </button>
        </form>

        <div className="mt-6">
          <button
            type="button"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            Continue with Google
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link href="/register" className="font-semibold text-black underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
