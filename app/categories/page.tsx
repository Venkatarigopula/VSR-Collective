import { Categories } from "@/components/Store";
export const metadata = { title: "Categories" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; sort?: string }>;
}) {
  const params = await searchParams;
  return <Categories />;
}
