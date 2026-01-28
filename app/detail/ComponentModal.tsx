"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  basicType: string;
  onClose: () => void;
};

const FAMILIES = ["IR", "OR", "AW", "CP", "SR", "SZ", "CJ", "SV"];

export default function ComponentModal({ basicType, onClose }: Props) {
  const [activeFamily, setActiveFamily] = useState<string | null>(null);

  // sementara hardcode (nanti dari API)
  const starting = 1000;
  const prUsed = 100;
  const rr = 50;

  const remainingAfterPR = starting - prUsed;
  const balance = remainingAfterPR + rr;

  if (typeof window === "undefined") return null;

  return createPortal(
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>
          Basic Type {basicType}
        </h2>

        {/* FAMILY SELECTOR */}
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          {FAMILIES.map((fam) => (
            <button
              key={fam}
              onClick={() => setActiveFamily(fam)}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: "1px solid",
                borderColor: activeFamily === fam ? "#2563eb" : "#e2e8f0",
                background: activeFamily === fam ? "#2563eb" : "#ffffff",
                color: activeFamily === fam ? "#ffffff" : "#000000",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {fam}
            </button>
          ))}
        </div>

        {/* DETAIL CATATAN */}
        {activeFamily && (
          <table style={{ width: "100%", marginTop: 20 }}>
            <tbody>
              <Row label="Starting Qty" value={starting} />
              <Row label="PR 1" value={`${remainingAfterPR} | ${prUsed}`} />
              <Row label="PR 2" value={`${remainingAfterPR} | ${prUsed}`} />
              <Row label="RR" value={`+ ${rr}`} />
              <Row label="Balance" value={balance} bold />
            </tbody>
          </table>
        )}

        {!activeFamily && (
          <p style={{ marginTop: 16, color: "#64748b" }}>
            Select family to view detail
          </p>
        )}

        <button onClick={onClose} style={closeBtn}>
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}

const overlay = {
  position: "fixed" as const,
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
};

const modal = {
  background: "#ffffff",
  borderRadius: 16,
  padding: 24,
  width: 420,
  maxWidth: "90%",
};

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string | number;
  bold?: boolean;
}) {
  return (
    <tr>
      <td style={{ padding: "8px 0", color: "#64748b" }}>{label}</td>
      <td
        style={{
          padding: "8px 0",
          textAlign: "right",
          fontWeight: bold ? 700 : 500,
        }}
      >
        {value}
      </td>
    </tr>
  );
}

const closeBtn = {
  marginTop: 24,
  width: "100%",
  padding: 12,
  borderRadius: 10,
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 600,
  cursor: "pointer",
};
