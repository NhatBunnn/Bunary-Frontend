import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate, useLocation } from "react-router-dom";

function Tabs() {
  const navigate = useNavigate();
  const location = useLocation(); // Lấy path hiện tại

  const tabs = [
    { id: "home", label: "Trang chủ", path: "/" },
    { id: "MyWordSets", label: "Bộ từ vựng của tôi", path: "/my-wordsets" },
    { id: "popular_wordsets", label: "Bộ từ vựng", path: "/wordsets" },
  ];

  // Tự xác định tab active dựa trên path hiện tại
  const activeTab = tabs.find((t) => t.path === location.pathname)?.id;

  return (
    <div className="d-flex justify-content-center justify-content-sm-end mt-3">
      <div
        className="p-2 rounded-pill d-flex gap-1 gap-sm-2 shadow-sm"
        style={{
          backgroundColor: "#fff",
          maxWidth: "100%",
          overflowX: "auto",
          scrollbarWidth: "none",
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => navigate(t.path)}
            className="btn btn-sm px-2 px-sm-3 text-nowrap"
            style={{
              borderRadius: "999px",
              background:
                activeTab === t.id ? "var(--color-primary)" : "transparent",
              color: activeTab === t.id ? "#fff" : "#555",
              border: "none",
              transition: "all 0.2s ease",
              flexShrink: 0,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Tabs;
