import { Listing } from "@/components/Store";
export const metadata = { title: "Featured Collections" };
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
      mode="Featured Collections"
    />
  );
}
