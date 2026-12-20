"use client";
export default function Failure() {
  return (
    <html lang="en">
      <body style={{ padding: "8%", background: "#fffcf7", color: "#711b30" }}>
        <h1>VSR Collective</h1>
        <p>Our catalogue is temporarily unavailable.</p>
        <button onClick={() => location.reload()}>Retry</button>{" "}
        <a href="https://wa.me/919739749971">Contact us on WhatsApp</a>
      </body>
    </html>
  );
}
