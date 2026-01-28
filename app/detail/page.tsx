"use client";

import { useState } from "react";
import ComponentModal from "./ComponentModal";

type DetailPageProps = {
  basicTypes: string[];
};

export default function DetailPage({ basicTypes }: DetailPageProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div style={{ padding: 40 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>
        Component Detail
      </h1>

      <p style={{ marginTop: 8, color: "#64748b" }}>
        Select a basic type to view component detail.
      </p>

      <div
        style={{
          marginTop: 32,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
          gap: 16,
          maxWidth: 900,
        }}
      >
        {basicTypes.map((bt) => (
          <button
            key={bt}
            onClick={() => setSelected(bt)}
            style={{
              padding: 16,
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              background: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {bt}
          </button>
        ))}
      </div>

      {selected && (
        <ComponentModal
          basicType={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
