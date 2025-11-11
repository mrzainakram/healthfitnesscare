"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

const schema = z
  .object({
    fullName: z.string().min(3, "Naam kam az kam 3 letters ka ho"),
    email: z.string().email("Email sahi format mein honi chahiye"),
    password: z.string().min(6, "Password kam az kam 6 characters ka ho"),
    confirmPassword: z.string().min(6, "Password confirm karna zaroori hai"),
    dateOfBirth: z.string().optional(),
    heightCm: z
      .string()
      .optional()
      .refine(
        (value) =>
          !value || value.trim() === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0 && Number(value) <= 300),
        "Height number format mein (0-300) honi chahiye"
      ),
    weightKg: z
      .string()
      .optional()
      .refine(
        (value) =>
          !value || value.trim() === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0 && Number(value) <= 350),
        "Weight number format mein (0-350) honi chahiye"
      ),
    activityLevel: z.string().optional(),
    primaryGoal: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password match nahin kar rahe",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      activityLevel: "moderate",
      primaryGoal: "maintain",
      heightCm: "",
      weightKg: "",
      dateOfBirth: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      await registerUser({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        dateOfBirth: values.dateOfBirth || undefined,
        heightCm:
          values.heightCm && values.heightCm.trim() !== ""
            ? Number(values.heightCm)
            : undefined,
        weightKg:
          values.weightKg && values.weightKg.trim() !== ""
            ? Number(values.weightKg)
            : undefined,
        activityLevel: values.activityLevel,
        primaryGoal: values.primaryGoal,
      });
      router.push("/dashboard");
    } catch (error: any) {
      const message =
        error?.response?.data ?? "Registration filhaal nahin ho pa rahi.";
      setServerError(typeof message === "string" ? message : "Signup failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16">
      <div className="w-full max-w-2xl space-y-8 rounded-2xl border border-white/10 bg-slate-900/60 p-10 shadow-2xl shadow-cyan-500/10 backdrop-blur">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold text-white">Create your account</h1>
          <p className="text-sm text-slate-300">
            Apni daily routine ko track karein aur AI se personal guidance lein.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="fullName">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              {...register("fullName")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              placeholder="Aap ka poora naam"
            />
            {errors.fullName && (
              <p className="text-sm text-rose-400">{errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              {...register("email")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              placeholder="aap@example.com"
            />
            {errors.email && (
              <p className="text-sm text-rose-400">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="dateOfBirth">
              Date of birth
            </label>
            <input
              id="dateOfBirth"
              type="date"
              {...register("dateOfBirth")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            />
            {errors.dateOfBirth && (
              <p className="text-sm text-rose-400">{errors.dateOfBirth.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="heightCm">
              Height (cm)
            </label>
            <input
              id="heightCm"
              type="number"
              {...register("heightCm")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              placeholder="175"
            />
            {errors.heightCm && (
              <p className="text-sm text-rose-400">{errors.heightCm.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="weightKg">
              Weight (kg)
            </label>
            <input
              id="weightKg"
              type="number"
              {...register("weightKg")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              placeholder="70"
            />
            {errors.weightKg && (
              <p className="text-sm text-rose-400">{errors.weightKg.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="activityLevel">
              Activity level
            </label>
            <select
              id="activityLevel"
              {...register("activityLevel")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            >
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
            </select>
            {errors.activityLevel && (
              <p className="text-sm text-rose-400">{errors.activityLevel.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="primaryGoal">
              Primary goal
            </label>
            <select
              id="primaryGoal"
              {...register("primaryGoal")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            >
              <option value="lose">Lose weight</option>
              <option value="maintain">Maintain</option>
              <option value="gain">Gain muscle</option>
            </select>
            {errors.primaryGoal && (
              <p className="text-sm text-rose-400">{errors.primaryGoal.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              {...register("password")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              placeholder="********"
            />
            {errors.password && (
              <p className="text-sm text-rose-400">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="confirmPassword">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword")}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              placeholder="********"
            />
            {errors.confirmPassword && (
              <p className="text-sm text-rose-400">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {serverError && (
            <div className="md:col-span-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200">
              {serverError}
            </div>
          )}

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-cyan-400 px-4 py-2.5 text-base font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Account ban raha hai..." : "Sign up"}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-slate-400">
          Pehle se account hai?{" "}
          <Link href="/login" className="text-cyan-300 hover:text-cyan-200">
            Login karein
          </Link>
        </p>
      </div>
    </div>
  );
}

