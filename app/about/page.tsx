import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Flower2 } from "lucide-react";
import { Reveal, WhatsApp } from "@/components/Shell";
import styles from "./about.module.css";

const description =
  "Meet VSR Collective in Bengaluru. Explore our love of Madhavaram handloom sarees, jewellery and everyday treasures, with daily collection updates.";
export const metadata = {
  title: "About Us",
  description,
  openGraph: {
    title: "Our Story | VSR Collective",
    description,
    images: ["/slide0.webp"],
  },
};

export default function About() {
  return (
    <article className={`wrap ${styles.story}`}>
      <section className={styles.chapter}>
        <div className={styles.pair}>
          <Image
            priority
            src="/1.webp"
            alt="Rose silk saree with a floral gold border"
            width={600}
            height={600}
            sizes="(max-width:800px) 78vw, 36vw"
          />
          <Image
            priority
            src="/0.webp"
            alt="A pair of green and gold jhumkas"
            width={360}
            height={360}
            sizes="(max-width:800px) 38vw, 18vw"
          />
        </div>
        <div>
          <div className={styles.kicker}>About VSR Collective</div>
          <h1>
            What we love
            <br />
            <em>about collecting.</em>
          </h1>
          <p>
            Sometimes a whole collection starts with one detail. A glint of gold
            in a saree border catches our eye, and soon we’re looking for just
            the right pair of jhumkas to go with it.
          </p>
          <p>
            That’s our favourite part of choosing pieces for VSR Collective.
            Here in Bengaluru, we bring together handloom sarees, jewellery,
            dresses and accessories, along with pieces for your home and daily
            rituals.
          </p>
          <Link className="btn" href="/shop">
            Shop the collection <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <Reveal>
        <section className={styles.chapter}>
          <div>
            <div className={styles.kicker}>Premium handloom sarees</div>
            <h2>
              From the looms of <em>Madhavaram</em>
            </h2>
            <p>
              Our premium handloom sarees come from Madhavaram. We love the
              moment a saree unfolds and the full design comes into view, from
              the contrast along the border to the pattern across the pallu.
            </p>
            <p>
              Choosing one for a special occasion? Tell us the colours you love
              and how you like your saree to drape. We’ll help you narrow down
              the choices.
            </p>
            <Link
              className={styles.textLink}
              href="/categories/sarees?collection=handloom"
            >
              Explore Madhavaram handlooms <ArrowRight size={17} />
            </Link>
          </div>
          <div className={styles.fabric}>
            <Image
              src="/slide0.webp"
              alt="Folded teal and magenta sarees with woven gold motifs and tassels"
              fill
              sizes="(max-width:800px) 90vw, 43vw"
            />
          </div>
        </section>
      </Reveal>
      <Reveal>
        <section className={styles.updates}>
          <Flower2 size={32} strokeWidth={1.25} aria-hidden />
          <h2>Daily collection updates</h2>
          <p>
            Check New Arrivals for our latest finds, or message us on WhatsApp
            to ask what’s new today. We’re happy to help you match a saree,
            choose a gift or check availability.
          </p>
          <div className={styles.links}>
            <Link className="btn outlineBtn" href="/new-arrivals">
              See new arrivals
            </Link>
            <WhatsApp />
          </div>
        </section>
      </Reveal>
    </article>
  );
}
