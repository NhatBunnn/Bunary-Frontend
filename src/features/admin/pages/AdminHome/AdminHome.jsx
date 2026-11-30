import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Chart from "chart.js/auto";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers,
  faBookOpen,
  faFire,
  faGem,
  faArrowRight,
  faRobot,
  faShieldAlt,
  faStore,
  faCreditCard,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";
import { useFetcher } from "@/api/fetcher";

const QUICK_MODULES = [
  {
    title: "Cửa hàng & Vật phẩm",
    desc: "Quản lý item Spark / Crystal",
    icon: faStore,
    color: "#6366f1",
    to: "/admin/shop",
  },
  {
    title: "Thanh toán VNPay",
    desc: "Gói nạp & lịch sử đơn hàng",
    icon: faCreditCard,
    color: "#10b981",
    to: "/admin/payments",
  },
  {
    title: "AI & BunSnap",
    desc: "Giám sát lượt gọi & quota",
    icon: faRobot,
    color: "#0ea5e9",
    to: "/admin/ai",
  },
  {
    title: "Kiểm duyệt báo cáo",
    desc: "Duyệt nội dung cộng đồng",
    icon: faShieldAlt,
    color: "#ef4444",
    to: "/admin/moderation",
  },
];

function AdminHome() {
  const { fetcher } = useFetcher();
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const res = await fetcher({ url: "/api/v1/admin/overview", method: "GET" });
        if (res?.data) setOverview(res.data);
      } catch {
        // Giữ fallback nếu backend chưa chạy
      }
    };
    loadOverview();
  }, [fetcher]);

  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    chartInstanceRef.current = new Chart(chartRef.current, {
      type: "bar",
      data: {
        labels: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
        datasets: [
          {
            label: "Phiên học (Flashcard / Quiz)",
            data: [2450, 2890, 3120, 2980, 3540, 4120, 3890],
            backgroundColor: "rgba(99, 102, 241, 0.85)",
            borderRadius: 6,
          },
          {
            label: "Lượt BunSnap AI",
            data: [620, 780, 910, 840, 1100, 1360, 1420],
            backgroundColor: "rgba(14, 165, 233, 0.75)",
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom" } },
        scales: {
          y: { beginAtZero: true, grid: { color: "#f1f5f9" } },
          x: { grid: { display: false } },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) chartInstanceRef.current.destroy();
    };
  }, []);

  const kpiCards = [
    {
      label: "Tổng học viên",
      value: overview ? overview.totalUsers?.toLocaleString("vi-VN") : "—",
      sub: "tài khoản trong hệ thống",
      icon: faUsers,
      color: "#4f46e5",
      bg: "#eef2ff",
      to: "/admin/user",
    },
    {
      label: "Bộ từ vựng",
      value: overview ? overview.totalWordSets?.toLocaleString("vi-VN") : "—",
      sub: `${overview?.totalWords ?? 0} từ vựng`,
      icon: faBookOpen,
      color: "#059669",
      bg: "#ecfdf5",
      to: "/admin/wordset",
    },
    {
      label: "Tổng phiên học",
      value: overview ? overview.totalSessions?.toLocaleString("vi-VN") : "—",
      sub: "lượt luyện tập",
      icon: faFire,
      color: "#d97706",
      bg: "#fffbeb",
      to: "/admin/ai",
    },
    {
      label: "Doanh thu Crystal",
      value: overview ? `${Number(overview.totalRevenue || 0).toLocaleString("vi-VN")} đ` : "—",
      sub: "tổng đơn thành công",
      icon: faGem,
      color: "#0284c7",
      bg: "#f0f9ff",
      to: "/admin/payments",
    },
  ];

  const recentWordSets = overview?.recentWordSets || [];
  const recentUsers = overview?.recentUsers || [];

  return (
    <div className="p-4">
      <div className="row g-3 mb-4">
        {kpiCards.map((card) => (
          <div className="col-xl-3 col-md-6" key={card.label}>
            <Link to={card.to} className="text-decoration-none">
              <div className="card border shadow-sm h-100 rounded-4">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-muted small fw-medium">{card.label}</span>
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center"
                      style={{ width: 40, height: 40, backgroundColor: card.bg, color: card.color }}
                    >
                      <FontAwesomeIcon icon={card.icon} />
                    </div>
                  </div>
                  <h3 className="fw-bold text-dark mb-1">{card.value}</h3>
                  <div className="small text-muted">{card.sub}</div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="card border shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 pt-3 px-4">
              <h5 className="fw-bold mb-0">Hoạt động học tập 7 ngày qua</h5>
              <small className="text-muted">So sánh lượt ôn tập và lượt dùng BunSnap AI</small>
            </div>
            <div className="card-body px-4 pb-4" style={{ height: 280 }}>
              <canvas ref={chartRef} />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 pt-3 px-4">
              <h5 className="fw-bold mb-0">Truy cập nhanh</h5>
            </div>
            <div className="card-body px-3 pb-3 d-flex flex-column gap-2">
              {QUICK_MODULES.map((m) => (
                <Link
                  key={m.to}
                  to={m.to}
                  className="d-flex align-items-center justify-content-between p-3 rounded-3 border text-decoration-none text-dark bg-light bg-opacity-50"
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: 38, height: 38, backgroundColor: `${m.color}18`, color: m.color }}
                    >
                      <FontAwesomeIcon icon={m.icon} />
                    </div>
                    <div>
                      <div className="fw-semibold small">{m.title}</div>
                      <div className="text-muted" style={{ fontSize: "0.78rem" }}>{m.desc}</div>
                    </div>
                  </div>
                  <FontAwesomeIcon icon={faArrowRight} className="text-muted small" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">Bộ từ vựng mới nhất</h5>
              <Link to="/admin/wordset" className="small text-decoration-none fw-semibold">
                Xem tất cả
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4">Tên bộ từ</th>
                    <th>Tác giả</th>
                    <th>Số từ</th>
                    <th>Kiểm duyệt</th>
                  </tr>
                </thead>
                <tbody>
                  {recentWordSets.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-4 text-muted small">
                        Chưa có dữ liệu bộ từ vựng.
                      </td>
                    </tr>
                  ) : (
                    recentWordSets.map((set) => (
                      <tr key={set.id}>
                        <td className="ps-4 fw-medium">{set.title}</td>
                        <td className="small">{set.author}</td>
                        <td className="small">{set.wordsCount} từ</td>
                        <td>
                          <span
                            className={`badge ${
                              set.moderationStatus === "APPROVED"
                                ? "bg-success bg-opacity-10 text-success"
                                : set.moderationStatus === "REJECTED"
                                ? "bg-danger bg-opacity-10 text-danger"
                                : "bg-warning bg-opacity-10 text-warning"
                            }`}
                          >
                            {set.moderationStatus}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">Học viên mới tham gia</h5>
              <Link to="/admin/user" className="small text-decoration-none fw-semibold">
                Xem tất cả
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4">Học viên</th>
                    <th>Email</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-center py-4 text-muted small">
                        Chưa có dữ liệu học viên.
                      </td>
                    </tr>
                  ) : (
                    recentUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="ps-4 fw-medium">{u.fullName || "Chưa đặt tên"}</td>
                        <td className="text-muted small">{u.email}</td>
                        <td>
                          <span className="badge bg-success bg-opacity-10 text-success">
                            <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                            Hoạt động
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminHome;
