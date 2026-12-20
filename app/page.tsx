import { Home } from "@/components/Store";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; sort?: string }>;
}) {
  const params = await searchParams;
  return <Home />;
}
