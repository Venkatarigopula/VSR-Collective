import { catalog } from "@/lib/db";
import { notFound } from "next/navigation";
import { Detail } from "@/components/Store";
type Props = { params: Promise<{ slug: string }> };
async function find({ params }: Props) {
  const { slug } = await params;
  return (await catalog()).products.find((v) => v.slug === slug) || notFound();
}
export async function generateMetadata(props: Props) {
  const p = await find(props);
  return {
    title: p.name,
    description: p.description,
    openGraph: {
      title: p.name,
      description: p.description,
      images: [p.images[0]],
    },
  };
}
export default async function Page(props: Props) {
  const p = await find(props);
  return <Detail key={p.slug} slug={p.slug} />;
}
