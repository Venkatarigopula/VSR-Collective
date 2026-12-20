import Image from "next/image";
import { WhatsApp } from "@/components/Shell";
export const metadata = { title: "Contact Us" };
export default function Contact() {
  return (
    <section className="wrap split">
      <div>
        <h1>Contact Us</h1>
        <h3>VSR COLLECTIVE</h3>
        <p>
          Sai Enclave, Kodichikkanahalli,
          <br /> Bengaluru, Karnataka – 560076.
        </p>
        <a href="tel:+919739749971">+91 9739749971</a>
        <div className="actions">
          <WhatsApp />
          <a
            className="btn outlineBtn"
            href="https://www.google.com/maps/dir/?api=1&destination=Sai+Enclave+Kodichikkanahalli+Bengaluru+560076"
          >
            Get Directions
          </a>
        </div>
      </div>
      <Image
        priority
        src="/5.webp"
        width={540}
        height={540}
        alt="A glowing lotus diya"
      />
    </section>
  );
}
