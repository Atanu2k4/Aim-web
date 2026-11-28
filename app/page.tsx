"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <Image
          src="/HV_logo_TM_nobg.png"
          alt="Harit Vikas"
          width={64}
          height={64}
          className="w-16 h-16 object-contain"
          priority
        />
        <span className="text-sm text-emerald-400 font-medium">
          Loading Saaya User Portal...
        </span>
      </div>
    </div>
  );
}
