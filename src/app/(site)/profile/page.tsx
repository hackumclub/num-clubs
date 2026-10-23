"use client";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import ProfileHero from "@/components/profile/ProfileHero";
import StudentProfile from "@/components/profile/StudentProfile";
import PresidentProfile from "@/components/profile/PresidentProfile";
import AdminProfile from "@/components/profile/AdminProfile";

export default function Profile() {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user)
    return (
      <div className="px-5 py-32 text-center">
        <p className="text-xl">Профайл харахын тулд нэвтэрнэ үү.</p>
        <Link href="/sign-in" className="btn mt-6">Нэвтрэх</Link>
      </div>
    );

  return (  
    <>
      <ProfileHero user={user} />
      {user.role === "client" && <StudentProfile />}
      {user.role === "club-admin" && <PresidentProfile />}
      {user.role === "admin" && <AdminProfile />}
    </>
  );
}
