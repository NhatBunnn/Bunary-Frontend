import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRobot, faCamera, faBolt, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { MOCK_AI_LOGS } from "../adminMockData";

function AiMonitorDashboard() {
  const [freeQuota, setFreeQuota] = useState(5);
  const [vipQuota, setVipQuota] = useState(50);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveQuota = (e) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="p-4">
      <div className="mb-4">
        <h2 className="fw-bold text-dark mb-1">
          <FontAwesomeIcon icon={faRobot} className="me-2 text-primary" />
          Giám sát AI & BunSnap
        </h2>
        <p className="text-muted mb-0 small">
          Theo dõi lượt gọi AI Vision (BunSnap), tạo bộ từ vựng bằng AI, token và giới hạn quota
        </p>
      </div>

      {/* KPIs */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3">
            <div className="text-muted small">Lượt BunSnap hôm nay</div>
            <h4 className="fw-bold mb-0 text-primary">
              <FontAwesomeIcon icon={faCamera} className="me-2" />
              1,420
            </h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3">
            <div className="text-muted small">Tổng Tokens tiêu thụ</div>
            <h4 className="fw-bold mb-0 text-dark">2.45M</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3">
            <div className="text-muted small">Độ trễ trung bình</div>
            <h4 className="fw-bold mb-0 text-success">
              <FontAwesomeIcon icon={faBolt} className="me-1" />
              890 ms
            </h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-3 p-3">
            <div className="text-muted small">Lỗi / Rate Limit (24h)</div>
            <h4 className="fw-bold mb-0 text-danger">
              <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
              14
            </h4>
          </div>
        </div>
      </div>

      {/* Quota Config */}
      <form onSubmit={handleSaveQuota} className="card border-0 shadow-sm rounded-3 mb-4 p-3">
        <h6 className="fw-bold mb-3">Cấu hình giới hạn lượt dùng AI / ngày (Mockup)</h6>
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Tài khoản thường (lượt/ngày)</label>
            <input
              type="number"
              className="form-control"
              min={1}
              value={freeQuota}
              onChange={(e) => setFreeQuota(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Tài khoản VIP / Crystal (lượt/ngày)</label>
            <input
              type="number"
              className="form-control"
              min={1}
              value={vipQuota}
              onChange={(e) => setVipQuota(e.target.value)}
            />
          </div>
          <div className="col-md-4 d-flex align-items-center gap-3">
            <button type="submit" className="btn btn-primary">
              Lưu cấu hình
            </button>
            {savedNotice && <span className="text-success small fw-semibold">Đã lưu (Mockup)!</span>}
          </div>
        </div>
      </form>

      {/* Logs */}
      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-header bg-white border-0 py-3">
          <h5 className="fw-bold mb-0">Nhật ký AI gần đây</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Tính năng</th>
                <th>Người dùng</th>
                <th>Model</th>
                <th>Tokens</th>
                <th>Độ trễ</th>
                <th>Thời gian</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_AI_LOGS.map((log) => (
                <tr key={log.id}>
                  <td className="ps-4 fw-semibold">{log.feature}</td>
                  <td>@{log.user}</td>
                  <td className="font-monospace small">{log.model}</td>
                  <td>{log.tokens.toLocaleString("vi-VN")}</td>
                  <td>{log.latencyMs} ms</td>
                  <td className="text-muted small">{log.createdAt}</td>
                  <td>
                    <span
                      className={`badge ${
                        log.status === "SUCCESS" ? "bg-success" : "bg-warning text-dark"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AiMonitorDashboard;
