import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faBookOpen,
  faExternalLinkAlt,
  faSync,
  faCheck,
  faBan,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import useWordSetDashboard from "./useWordSetDashboard";
import { Image } from "@/assets/images";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";

function WordSetDashboard() {
  const { wordSetList, setWordSetList, isLoading, errorMsg, refetch } = useWordSetDashboard();
  const { fetcher } = useFetcher();
  const { showNotification } = useAppBase();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);

  const filteredList = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (wordSetList || []).filter((ws) => {
      const matchKeyword =
        !keyword ||
        (ws.title || "").toLowerCase().includes(keyword) ||
        (ws.creatorName || "").toLowerCase().includes(keyword);
      const matchStatus = statusFilter === "ALL" || ws.moderationStatus === statusFilter;
      return matchKeyword && matchStatus;
    });
  }, [wordSetList, search, statusFilter]);

  const handleModerate = async (id, status) => {
    setBusyId(id);
    try {
      await fetcher({
        url: `/api/v1/admin/wordsets/${id}/moderation`,
        method: "PATCH",
        data: { status, reason: status === "REJECTED" ? "Admin từ chối hiển thị" : "" },
      });
      setWordSetList((prev) =>
        prev.map((ws) => (ws.id === id ? { ...ws, moderationStatus: status } : ws))
      );
      showNotification(`Đã cập nhật trạng thái: ${status}`, "success");
    } catch (e) {
      showNotification(e?.message || "Lỗi cập nhật kiểm duyệt", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa bộ từ vựng này?")) return;
    setBusyId(id);
    try {
      await fetcher({
        url: `/api/v1/admin/wordsets/${id}`,
        method: "DELETE",
      });
      setWordSetList((prev) => prev.filter((ws) => ws.id !== id));
      showNotification("Đã xóa bộ từ vựng", "success");
    } catch (e) {
      showNotification(e?.message || "Không thể xóa bộ từ vựng", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faBookOpen} className="me-2 text-success" />
            Quản lý Bộ từ vựng
          </h2>
          <p className="text-muted mb-0 small">
            Duyệt, từ chối hoặc xóa các bộ từ vựng trong toàn hệ thống
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary d-inline-flex align-items-center gap-2"
            onClick={refetch}
            disabled={isLoading}
          >
            <FontAwesomeIcon icon={faSync} spin={isLoading} />
            <span>Làm mới</span>
          </button>
          <Link to="/createwordset" className="btn btn-primary">
            + Tạo bộ từ mới
          </Link>
        </div>
      </div>

      <div className="card border shadow-sm rounded-3 mb-4">
        <div className="card-body d-flex flex-wrap gap-3 align-items-center justify-content-between">
          <div className="input-group" style={{ maxWidth: "380px" }}>
            <span className="input-group-text bg-white">
              <FontAwesomeIcon icon={faSearch} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm theo tên bộ từ hoặc tác giả..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái duyệt</option>
            <option value="APPROVED">APPROVED</option>
            <option value="PENDING">PENDING</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
      </div>

      {errorMsg && <div className="alert alert-warning mb-4">{errorMsg}</div>}

      <div className="card border shadow-sm rounded-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">#</th>
                <th>Bộ từ vựng</th>
                <th>Tác giả</th>
                <th>Số từ</th>
                <th>Hiển thị</th>
                <th>Kiểm duyệt</th>
                <th className="text-end pe-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    Đang tải danh sách bộ từ vựng...
                  </td>
                </tr>
              ) : filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    Không tìm thấy bộ từ vựng phù hợp.
                  </td>
                </tr>
              ) : (
                filteredList.map((ws, i) => (
                  <tr key={ws.id}>
                    <td className="ps-4 text-muted small">#{i + 1}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Image src={ws.thumbnail} size="40px" />
                        <div>
                          <div className="fw-semibold">{ws.title}</div>
                          <div className="text-muted small">{ws.level || "ALL"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="small">{ws.creatorName}</td>
                    <td>{ws.wordCount} từ</td>
                    <td>
                      <span className="badge bg-secondary bg-opacity-10 text-dark">
                        {ws.visibility}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          ws.moderationStatus === "APPROVED"
                            ? "bg-success"
                            : ws.moderationStatus === "REJECTED"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                        }`}
                      >
                        {ws.moderationStatus}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <button
                        className="btn btn-sm btn-outline-success me-1"
                        title="Duyệt (APPROVED)"
                        disabled={busyId === ws.id}
                        onClick={() => handleModerate(ws.id, "APPROVED")}
                      >
                        <FontAwesomeIcon icon={faCheck} />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-warning me-1"
                        title="Từ chối (REJECTED)"
                        disabled={busyId === ws.id}
                        onClick={() => handleModerate(ws.id, "REJECTED")}
                      >
                        <FontAwesomeIcon icon={faBan} />
                      </button>
                      <Link
                        to={`/wordset/${ws.id}`}
                        className="btn btn-sm btn-outline-secondary me-1"
                        title="Mở bộ từ"
                      >
                        <FontAwesomeIcon icon={faExternalLinkAlt} />
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        title="Xóa bộ từ"
                        disabled={busyId === ws.id}
                        onClick={() => handleDelete(ws.id)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default WordSetDashboard;
