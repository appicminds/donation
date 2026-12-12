import { Bloom } from "@/components/layout/Bloom";

/** Comfort Kwaw mark on the admin login, forgot-password and reset screens (replaces Payload's logo). */
export function AdminLogo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Bloom className="ckmf-logo" />
      <span style={{ fontFamily: "Georgia, 'Times New Roman', serif", lineHeight: 1.1 }}>
        <span style={{ display: "block", fontSize: 24, fontWeight: 600, color: "var(--theme-elevation-1000)" }}>
          Comfort Kwaw
        </span>
        <span
          style={{
            display: "block",
            fontSize: 13,
            letterSpacing: ".18em",
            textTransform: "uppercase",
            color: "#70228a",
          }}
        >
          Memorial Fund
        </span>
      </span>
    </div>
  );
}
