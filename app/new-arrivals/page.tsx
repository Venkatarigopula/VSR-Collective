import { Listing } from "@/components/Store";
export const metadata = { title: "New Arrivals" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; sort?: string }>;
}) {
  const params = await searchParams;
  return (
    <Listing
      key={JSON.stringify(params)}
      focus={!!params.focus}
      initialSort={params.sort}
      mode="New Arrivals"
    />
  );
}
