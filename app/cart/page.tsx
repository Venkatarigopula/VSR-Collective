import { Cart } from "@/components/Store";
export const metadata = { title: "Cart" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; sort?: string }>;
}) {
  const params = await searchParams;
  return <Cart />;
}
