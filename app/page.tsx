"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useRef } from "react";
import ComponentModal from "./detail/ComponentModal";

type ProductRow = {
  basic_type: string;
  component_type: string;
  qty: number;
};

type DetailRow = {
  family: string;
  supplier: string;
  location: string;
  qty: number;
};

const COMPONENTS = ["IR", "OR", "AW", "CP", "SR", "SZ", "CJ", "SV"];


export default function Home() {
  const [rawData, setRawData] = useState<Record<string, any>>({});
  const [search, setSearch] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState<DetailRow[]>([]);
  const [detailTitle, setDetailTitle] = useState("");
  const INDEX_LABEL_MAP: Record<string, string> = {
    IR: "IP",
    OR: "OP",
  };

  const [modalPos, setModalPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const [detailBasicType, setDetailBasicType] = useState<string | null>(null);
  
const onMouseDown = (e: React.MouseEvent) => {
  setDragging(true);
  dragOffset.current = {
    x: e.clientX - modalPos.x,
    y: e.clientY - modalPos.y,
  };
};

const onMouseMove = (e: MouseEvent) => {
  if (!dragging) return;
  setModalPos({
    x: e.clientX - dragOffset.current.x,
    y: e.clientY - dragOffset.current.y,
  });
};

const onMouseUp = () => setDragging(false);

useEffect(() => {
  if (detailOpen) {
    setModalPos({ x: 0, y: 0 }); // reset ke tengah
  }
}, [detailOpen]);


useEffect(() => {
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseup", onMouseUp);
  return () => {
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  };
}, [dragging]);



  const openDetail = async (basicType: string, family: string) => {
  try {
    const res = await fetch(
      `/api/product/detail?basicType=${basicType}&family=${family}`
    );

    if (!res.ok) {
      console.error("API error", res.status);
      setDetailData([]);
      setDetailOpen(true);
      return;
    }

    const text = await res.text();

    if (!text) {
      setDetailData([]);
    } else {
      setDetailData(JSON.parse(text));
    }

    setDetailTitle(`Basic Type ${basicType} - ${family}`);
    setDetailOpen(true);
  } catch (err) {
    console.error("Failed to fetch detail", err);
    setDetailData([]);
    setDetailOpen(true);
  }
};

  useEffect(() => {
  fetch("/api/product")
    .then(res => res.json())
    .then((rows) => {
      if (!Array.isArray(rows)) {
        console.error("Invalid product response:", rows);
        setRawData({});
        return;
      }

      const grouped: Record<string, any> = {};

      rows.forEach((row: ProductRow) => {
        if (!grouped[row.basic_type]) {
          grouped[row.basic_type] = {};
        }
        grouped[row.basic_type][row.component_type] = row.qty;
      });

      setRawData(grouped);
    })
    .catch(err => {
      console.error("Fetch product failed:", err);
      setRawData({});
    });
}, []);

  const filteredData = useMemo(() => {
    if (!search.trim()) return rawData;

    return Object.fromEntries(
      Object.entries(rawData).filter(([basic]) =>
        basic.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [rawData, search]);

  const [activeTab, setActiveTab] = useState<"summary" | "detail">("summary");

  return (
    <div className="product-app">
      {/* SIDEBAR */}

      <aside className="sidebar">
      <div className="sidebar-logo">
        <Image
          src="/SKF_logotype_white_RGB.png"
          alt="SKF"
          fill
          priority
          className="logo-img"
        />
      </div>
    </aside>



      {/* MAIN */}
      <main className="main-area">
        <header className="topbar" style={{ alignItems: "flex-start" }}>
          <div>
            <h1 className="page-title">Component Information</h1>

            {/* TAB BUTTON */}
            <div className="tab-buttons">
            <button
              className={`tab-btn ${activeTab === "summary" ? "active" : ""}`}
              onClick={() => setActiveTab("summary")}
            >
              Summary
            </button>

            <button
              className={`tab-btn ${activeTab === "detail" ? "active" : ""}`}
              onClick={() => setActiveTab("detail")}
            >
              Detail
            </button>
          </div>

          </div>

          {/* SEARCH */}
          <div className="search-wrapper">
            <input
              placeholder="Search product..."
              className="search-input"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="clear-btn"
              >
                ✕
              </button>
            )}
          </div>

          </header>

        <section className="content">
        {activeTab === "summary" && (
          <div className="table-card">
            <table className="product-table">
              <thead>
                <tr>
                  <th>Basic Type</th>
                  {COMPONENTS.map(c => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {Object.keys(filteredData).length === 0 && (
                  <tr>
                    <td
                      colSpan={COMPONENTS.length + 1}
                      style={{
                        textAlign: "center",
                        padding: "24px",
                        color: "#999",
                      }}
                    >
                      No data found
                    </td>
                  </tr>
                )}

                {Object.entries(filteredData).map(([basic, values]) => (
                  <tr key={basic}>
                    <td>{basic}</td>
                    {COMPONENTS.map(c => (
                      <td
                        key={c}
                        style={{ cursor: values[c] ? "pointer" : "default", color: "#2563eb" }}
                        onClick={() => values[c] && openDetail(basic, c)}
                      >
                        {values[c]
                        ? Number(values[c]).toLocaleString("id-ID")
                        : "-"}

                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "detail" && (
        <div className="table-card" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            Component Detail
          </h2>

          <p style={{ marginTop: 8, color: "#64748b" }}>
            Select a basic type to view component detail.
          </p>

          <div
              style={{
              marginTop: 32,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 16,
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {Object.keys(rawData).length === 0 && (
        <div style={{ color: "#94a3b8" }}>
          No basic type data available
        </div>
      )}

      {Object.keys(rawData)
        .sort()
        .map((basicType) => (
          <button
            key={basicType}
            onClick={() => setDetailBasicType(basicType)}
            style={{
              padding: "18px 12px",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2563eb";
              e.currentTarget.style.color = "#ffffff";
              e.currentTarget.style.borderColor = "#2563eb";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.color = "#000000";
              e.currentTarget.style.borderColor = "#e2e8f0";
            }}
          >
            {basicType}
          </button>
      ))}


              
          </div>
        </div>
      )}

      </section>

      </main>

     {detailOpen && (
      <div className="modal-overlay">
        <div
          className="skf-modal draggable"
          style={{
            transform: `translate(${modalPos.x}px, ${modalPos.y}px)`
          }}
        >
          {/* HEADER (PEGANG DI SINI) */}
          <div
            className="skf-modal-header drag-handle"
            onMouseDown={onMouseDown}
          >
            <span>Detail Component</span>
            <button onClick={() => setDetailOpen(false)}>✕</button>
          </div>

          <div className="skf-modal-body">
            <div className="skf-modal-title">{detailTitle}</div>

            <table className="skf-modal-table">
              <thead>
                <tr>
                  <th>INDEX</th>
                  <th>SUPPLIER</th>
                  <th>LOCATION</th>
                  <th>QTY</th>
                </tr>
              </thead>
              <tbody>
                {detailData.map((row, i) => (
                  <tr key={i}>
                    <td>
                      {INDEX_LABEL_MAP[row.family] ?? row.family}
                    </td>
                    <td>{row.supplier}</td>
                    <td>{row.location}</td>
                    <td className="qty">
                      {Number(row.qty).toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )}

    {detailBasicType && (
      <ComponentModal
        basicType={detailBasicType}
        onClose={() => setDetailBasicType(null)}
      />
    )}

    </div>
  );
}
