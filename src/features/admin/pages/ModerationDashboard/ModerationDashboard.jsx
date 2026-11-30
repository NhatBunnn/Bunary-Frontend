import React, { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldAlt, faCheck, faEyeSlash, faBan } from "@fortawesome/free-solid-svg-icons";
import { MOCK_REPORTS } from "../adminMockData";

function ModerationDashboard() {
  const [reports, setReports] = useState(MOCK_REPORTS);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  const resolveReport = (id, actionLabel) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "RESOLVED", resolution: actionLabel } : r))
    );
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faShieldAlt} className="me-2 text-danger" />
            Kiểm duyệt nội dung & Báo cáo
          </h2>
          <p className="text-muted mb-0 small">
            Xử lý báo cáo vi phạm đối với Bộ từ vựng công khai và Bài viết cộng đồng
          </p>
        </div>
        <select
          className="form-select w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Tất cả báo cáo</option>
          <option value="PENDING">Chờ xử lý</option>
          <option value="RESOLVED">Đã xử lý</option>
        </select>
      </div>

      <div className="card border-0 shadow-sm rounded-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Loại</th>
                <th>Nội dung bị báo cáo</th>
                <th>Tác giả</th>
                <th>Lý do</th>
                <th>Mức độ</th>
                <th>Trạng thái</th>
                <th className="text-end pe-4">Xử lý</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rep) => (
                <tr key={rep.id}>
                  <td className="ps-4">
                    <span className="badge bg-secondary">{rep.targetType}</span>
                  </td>
                  <td className="fw-semibold">{rep.targetTitle}</td>
                  <td>@{rep.author}</td>
                  <td className="small text-muted" style={{ maxWidth: "260px" }}>
                    {rep.reason}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        rep.severity === "HIGH" ? "bg-danger" : "bg-info text-dark"
                      }`}
                    >
                      {rep.severity}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        rep.status === "PENDING" ? "bg-warning text-dark" : "bg-success"
                      }`}
                    >
                      {rep.status === "PENDING" ? "Chờ xử lý" : rep.resolution || "Đã xử lý"}
                    </span>
                  </td>
                  <td className="text-end pe-4">
                    {rep.status === "PENDING" ? (
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-success"
                          title="Bỏ qua báo cáo"
                          onClick={() => resolveReport(rep.id, "Đã giữ lại")}
                        >
                          <FontAwesomeIcon icon={faCheck} />
                        </button>
                        <button
                          className="btn btn-outline-warning"
                          title="Ẩn nội dung"
                          onClick={() => resolveReport(rep.id, "Đã ẩn nội dung")}
                        >
                          <FontAwesomeIcon icon={faEyeSlash} />
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          title="Khóa tác giả"
                          onClick={() => resolveReport(rep.id, "Đã khóa tác giả")}
                        >
                          <FontAwesomeIcon icon={faBan} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted small">Hoàn tất</span>
                    )}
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

export default ModerationDashboard;
