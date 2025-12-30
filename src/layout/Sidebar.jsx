import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { socket } from "../lib/socket";

const linkStyle = ({ isActive }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "10px 12px",
  borderRadius: 10,
  textDecoration: "none",
  color: isActive ? "#ffffff" : "#1e3a8a",
  background: isActive ? "#2563eb" : "transparent",
  fontWeight: isActive ? 700 : 500,
  transition: "all 0.2s ease",
});

const badge = {
  minWidth: 20,
  height: 20,
  padding: "0 6px",
  borderRadius: 999,
  background: "#dc2626",
  color: "#fff",
  fontSize: 12,
  fontWeight: 800,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const sectionTitle = {
  fontSize: 12,
  fontWeight: 800,
  color: "#1e3a8a",
  opacity: 0.85,
  margin: "14px 0 6px",
  padding: "0 4px",
  textTransform: "uppercase",
  letterSpacing: 0.6,
};

export default function Sidebar() {
  const location = useLocation();

  const [followupCount, setFollowupCount] = useState(0);
  const [inventoryCount, setInventoryCount] = useState(0);

  // ✅ NEW badges
  const [bookingCount, setBookingCount] = useState(0);
  const [costEstimateCount, setCostEstimateCount] = useState(0);

  /* =====================
     REALTIME SOCKET (SYNC DARI BACKEND)
     backend kirim TOTAL count, bukan +1
  ====================== */
  useEffect(() => {
    const onFollowupCount = (total) => {
      if (Number.isInteger(total)) setFollowupCount(total);
    };

    const onInventoryCount = (total) => {
      if (Number.isInteger(total)) setInventoryCount(total);
    };

    // ✅ NEW: booking & cost estimate approvals
    const onBookingCount = (total) => {
      if (Number.isInteger(total)) setBookingCount(total);
    };

    const onCostEstimateCount = (total) => {
      if (Number.isInteger(total)) setCostEstimateCount(total);
    };

    socket.on("followup.count", onFollowupCount);
    socket.on("inventory.count", onInventoryCount);

    // ✅ kalau backend belum emit event ini, aman (count tetap 0)
    socket.on("booking.count", onBookingCount);
    socket.on("costestimate.count", onCostEstimateCount);

    return () => {
      socket.off("followup.count", onFollowupCount);
      socket.off("inventory.count", onInventoryCount);

      socket.off("booking.count", onBookingCount);
      socket.off("costestimate.count", onCostEstimateCount);
    };
  }, []);

  /* =====================
     AUTO CLEAR BADGE SAAT PAGE DIBUKA
  ====================== */
  useEffect(() => {
    if (location.pathname.startsWith("/followups")) {
      setFollowupCount(0);
    }
    if (location.pathname.startsWith("/inventory")) {
      setInventoryCount(0);
    }

    // ✅ NEW clears
    if (location.pathname.startsWith("/bookings")) {
      setBookingCount(0);
    }
    if (location.pathname.startsWith("/cost-estimates")) {
      setCostEstimateCount(0);
    }
  }, [location.pathname]);

  return (
    <aside
      style={{
        width: 260,
        padding: 16,
        background: "#bfdbfe",
        color: "#0f172a",
        height: "100vh",
        position: "sticky",
        top: 0,
        overflowY: "auto",
      }}
    >
      <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 10 }}>
        Admin Panel
      </div>

      <nav style={{ display: "grid", gap: 8 }}>
        <div style={sectionTitle}>Overview</div>
        <NavLink to="/" end style={linkStyle}>
          Dashboard
        </NavLink>

        <div style={sectionTitle}>Master</div>
        <NavLink to="/users" style={linkStyle}>
          Driver & Teknisi
        </NavLink>

        <NavLink to="/vehicles" style={linkStyle}>
          Kendaraan
        </NavLink>

        <NavLink to="/assignments" style={linkStyle}>
          Assign Kendaraan
        </NavLink>

        <div style={sectionTitle}>Operasional</div>
        <NavLink to="/followups" style={linkStyle}>
          <span>Follow-up Teknisi</span>
          {followupCount > 0 && <span style={badge}>{followupCount}</span>}
        </NavLink>

        {/* ✅ NEW: Booking approvals */}
        <NavLink to="/bookings" style={linkStyle}>
          <span>Approval Booking</span>
          {bookingCount > 0 && <span style={badge}>{bookingCount}</span>}
        </NavLink>

        {/* ✅ NEW: Cost estimate approvals */}
        <NavLink to="/cost-estimates" style={linkStyle}>
          <span>Approval Estimasi</span>
          {costEstimateCount > 0 && (
            <span style={badge}>{costEstimateCount}</span>
          )}
        </NavLink>

        <NavLink to="/repairs" style={linkStyle}>
          Riwayat Perbaikan
        </NavLink>

        <div style={sectionTitle}>Inventory & Finance</div>
        <NavLink to="/inventory" style={linkStyle}>
          <span>Suku Cadang</span>
          {inventoryCount > 0 && <span style={badge}>{inventoryCount}</span>}
        </NavLink>

        <NavLink to="/finance" style={linkStyle}>
          Keuangan
        </NavLink>
      </nav>

      <div style={{ marginTop: 14, fontSize: 12, opacity: 0.7 }}>
        v1 • realtime badge via socket
      </div>
    </aside>
  );
}
