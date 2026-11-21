import AuthForm from "@/components/AuthForm";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ confirmation?: string; next?: string }>;
}) {
  const params = await searchParams;
  return <AuthForm mode="in" confirmationError={params.confirmation === "error"} next={params.next} />;
}
