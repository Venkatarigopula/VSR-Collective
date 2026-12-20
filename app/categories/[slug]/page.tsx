import { catalog } from "@/lib/db";
import { notFound } from "next/navigation";
import { Listing } from "@/components/Store";
type Props = {
  searchParams: Promise<{ collection?: string }>;
  params: Promise<{ slug: string }>;
};
async function find({ params }: Props) {
  const { slug } = await params;
  return (
    (await catalog()).categories.find((v) => v.slug === slug) || notFound()
  );
}
export async function generateMetadata(props: Props) {
  const p = await find(props);
  return {
    title: p.name,
    description: p.description,
    openGraph: { title: p.name, description: p.description, images: [p.image] },
  };
}
export default async function Page(props: Props) {
  const p = await find(props);
  const sub =
    (await props.searchParams).collection === "handloom"
      ? p.subcategories.find((s) => s.name === "Premium Handloom Sarees")?.id
      : undefined;
  return (
    <Listing
      key={p.slug + sub}
      slug={p.slug}
      initialSub={sub ? String(sub) : ""}
    />
  );
}
