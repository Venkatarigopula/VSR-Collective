"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const slides = [
  [
    "VSR Collective",
    "Discover Elegance.",
    "Celebrate Tradition.",
    "Jewellery, sarees and lifestyle treasures for every celebration.",
    "/hero.webp",
    "/shop",
    "Shop Now",
    "Wine silk saree with antique gold jewellery",
  ],
  [
    "Sarees",
    "Premium Handloom",
    "Sarees",
    "Discover the colours, textures and intricate borders of Indian handlooms.",
    "/slide0.webp",
    "/categories/sarees?collection=handloom",
    "Explore Sarees",
    "Handloom sarees with gold borders",
  ],
  [
    "Jewellery",
    "Golden Details.",
    "Timeless Charm.",
    "From delicate earrings to statement bangles, find your finishing touch.",
    "/slide1.webp",
    "/categories/jewellery",
    "Shop Jewellery",
    "Gold jhumkas with pearls",
  ],
  [
    "Dresses",
    "Grace in",
    "Every Fold.",
    "Explore dresses for festive gatherings and everyday moments.",
    "/slide2.webp",
    "/categories/dresses",
    "Shop Dresses",
    "Embroidered green anarkali",
  ],
  [
    "German Silver",
    "Silver Tones.",
    "Bold Designs.",
    "Explore sculpted motifs and intricate details in German silver.",
    "/slide3.webp",
    "/categories/german-silver",
    "Explore Silver",
    "Ornate German silver necklace",
  ],
  [
    "Home & Devotional",
    "A Little Light.",
    "A Sacred Space.",
    "Bring warmth to your home with diyas and devotional pieces.",
    "/slide4.webp",
    "/categories/home-devotional",
    "Explore Home",
    "Brass diya surrounded by marigolds",
  ],
];
export default function Hero() {
  const [index, setIndex] = useState(0),
    [paused, pause] = useState(false),
    [focus, setFocus] = useState(false);
  const reduced = useReducedMotion(),
    start = useRef<[number, number] | null>(null);
  const [label, title, accent, copy, image, url, cta, alt] = slides[index];
  function move(step: number) {
    setIndex((i) => (i + step + slides.length) % slides.length);
  }
  useEffect(() => {
    if (paused || focus || reduced) return;
    const id = setInterval(() => {
      if (!document.hidden) move(1);
    }, 6000);
    return () => clearInterval(id);
  }, [index, paused, focus, reduced]);
  return (
    <section
      className="hero"
      aria-label="Collection highlights"
      aria-roledescription="carousel"
      onTouchStart={(e) => {
        start.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const [x, y] = start.current;
        start.current = null;
        const dx = e.changedTouches[0].clientX - x;
        if (
          Math.abs(dx) > 50 &&
          Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)
        )
          move(dx < 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setFocus(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          className="absolute inset-0"
          key={image}
          initial={{ opacity: 0, x: "5%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: "-5%" }}
          transition={{ duration: reduced ? 0 : 0.75 }}
        >
          <Image
            src={image}
            alt={alt}
            fill
            priority
            sizes="(max-width:740px) 185vw,100vw"
          />
        </motion.div>
      </AnimatePresence>
      <div className="wrap">
        <div key={label} className="slideCopy">
          <div className="eyebrow">✦　{label}　✦</div>
          <h1>
            {title}
            <br />
            <em>{accent}</em>
          </h1>
          <p>{copy}</p>
          <div className="actions">
            <Link className="btn" href={url}>
              {cta} <ArrowRight size={16} />
            </Link>
            <Link className="btn outlineBtn" href="/categories">
              Explore Collections
            </Link>
          </div>
        </div>
        <div className="slideNav">
          <button aria-label="Previous slide" onClick={() => move(-1)}>
            <ChevronLeft size={19} />
          </button>
          {slides.map(([name], i) => (
            <button
              className="dot"
              key={name}
              aria-label={"Show " + name}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            />
          ))}
          <button aria-label="Next slide" onClick={() => move(1)}>
            <ChevronRight size={19} />
          </button>
          {!reduced && (
            <button
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => {
                pause(!paused);
                setFocus(false);
              }}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
        </div>
      </div>
      <span aria-hidden className="star">
        ✧
      </span>
    </section>
  );
}
