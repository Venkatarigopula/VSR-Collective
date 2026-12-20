import "./style.css";
import { catalog } from "@/lib/db";
import Shell from "@/components/Shell";
export const dynamic = "force-dynamic";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: "VSR Collective | Discover Elegance. Celebrate Tradition.",
    template: "%s | VSR Collective",
  },
  description:
    "Discover Indian jewellery, sarees, dresses and devotional pieces from VSR Collective, Bengaluru.",
  openGraph: { title: "VSR Collective", images: ["/hero.webp"] },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN">
      <body>
        <Shell data={await catalog()}>{children}</Shell>
      </body>
    </html>
  );
}
