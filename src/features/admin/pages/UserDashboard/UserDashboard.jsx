import React, { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faUsers,
  faEye,
  faSync,
  faGem,
  faShieldAlt,
  faTimes,
  faUserShield,
} from "@fortawesome/free-solid-svg-icons";
import useUserDashboard from "./useUserDashboard";
import { Image } from "@/assets/images";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";

function UserDashboard() {
  const { userList, setUserList, isLoading, errorMsg, refetch } = useUserDashboard();
  const { fetcher } = useFetcher();
  const { showNotification } = useAppBase();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [selectedUser, setSelectedUser] = useState(null);
  const [crystalModalUser, setCrystalModalUser] = useState(null);
  const [crystalDelta, setCrystalDelta] = useState(50);
  const [crystalReason, setCrystalReason] = useState("Admin thưởng / hỗ trợ");
  const [submitting, setSubmitting] = useState(false);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (userList || []).filter((u) => {
      const matchKeyword =
        !keyword ||
        (u.fullName || "").toLowerCase().includes(keyword) ||
        (u.email || "").toLowerCase().includes(keyword) ||
        (u.username || "").toLowerCase().includes(keyword);

      const userRoles = (u.roles || []).map((r) => r.name);
      const matchRole = roleFilter === "ALL" || userRoles.includes(roleFilter);
      return matchKeyword && matchRole;
    });
  }, [userList, search, roleFilter]);

  const stats = useMemo(() => {
    const total = userList.length;
    const admins = userList.filter((u) =>
      (u.roles || []).some((r) => r.name === "ADMIN")
    ).length;
    const withCrystal = userList.filter((u) => (u.crystalBalance || 0) > 0).length;
    return { total, admins, withCrystal };
  }, [userList]);

  const handleToggleAdmin = async (user) => {
    if (!user?.id) return;
    setSubmitting(true);
    try {
      const res = await fetcher({
        url: `/api/v1/admin/users/${user.id}/toggle-admin`,
        method: "PUT",
      });
      if (res?.data) {
        setUserList((prev) => prev.map((u) => (u.id === user.id ? res.data : u)));
        showNotification("Đã cập nhật quyền ADMIN thành công", "success");
      }
    } catch (e) {
      showNotification(e?.message || "Không thể cập nhật quyền", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjustCrystal = async (e) => {
    e.preventDefault();
    if (!crystalModalUser?.id) return;
    setSubmitting(true);
    try {
      const res = await fetcher({
        url: `/api/v1/admin/users/${crystalModalUser.id}/crystal`,
        method: "PATCH",
        data: { amount: Number(crystalDelta), reason: crystalReason },
      });
      if (res?.data) {
        setUserList((prev) => prev.map((u) => (u.id === crystalModalUser.id ? res.data : u)));
        showNotification("Đã điều chỉnh Crystal thành công", "success");
        setCrystalModalUser(null);
      }
    } catch (err) {
      showNotification(err?.message || "Không thể điều chỉnh Crystal", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faUsers} className="me-2 text-primary" />
            Quản lý Học viên
          </h2>
          <p className="text-muted mb-0 small">
            Phân quyền ADMIN, điều chỉnh số dư Crystal và xem thông tin tài khoản
          </p>
        </div>
        <button
          className="btn btn-outline-primary d-inline-flex align-items-center gap-2"
          onClick={refetch}
          disabled={isLoading}
        >
          <FontAwesomeIcon icon={faSync} spin={isLoading} />
          <span>Làm mới</span>
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border shadow-sm rounded-3 p-3">
            <div className="text-muted small">Tổng học viên</div>
            <h4 className="fw-bold mb-0">{stats.total}</h4>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border shadow-sm rounded-3 p-3">
            <div className="text-muted small">Quản trị viên (ADMIN)</div>
            <h4 className="fw-bold mb-0 text-primary">{stats.admins}</h4>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border shadow-sm rounded-3 p-3">
            <div className="text-muted small">Tài khoản có Crystal</div>
            <h4 className="fw-bold mb-0 text-info">{stats.withCrystal}</h4>
          </div>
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
              placeholder="Tìm theo tên, username hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select w-auto"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="ADMIN">ADMIN</option>
            <option value="USER">USER</option>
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
                <th>Học viên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Crystal</th>
                <th className="text-end pe-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    Đang tải danh sách học viên...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    Không có học viên nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, i) => {
                  const isAdmin = (user?.roles || []).some((r) => r.name === "ADMIN");
                  return (
                    <tr key={user?.id || i}>
                      <td className="ps-4 text-muted small">#{i + 1}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <Image src={user?.avatar} size="38px" />
                          <div>
                            <div className="fw-semibold">{user?.fullName || "Chưa đặt tên"}</div>
                            <div className="text-muted small">@{user?.username || "unknown"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="small">{user?.email || "—"}</td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {(user?.roles || []).map((role, idx) => (
                            <span
                              key={role?.id || role?.name || idx}
                              className={`badge ${
                                role?.name === "ADMIN"
                                  ? "bg-primary"
                                  : "bg-secondary bg-opacity-10 text-dark"
                              }`}
                            >
                              {role?.name === "ADMIN" && (
                                <FontAwesomeIcon icon={faShieldAlt} className="me-1" />
                              )}
                              {role?.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className="text-info fw-semibold small">
                          <FontAwesomeIcon icon={faGem} className="me-1" />
                          {user?.crystalBalance ?? 0}
                        </span>
                      </td>
                      <td className="text-end pe-4">
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          title="Xem chi tiết"
                          onClick={() => setSelectedUser(user)}
                        >
                          <FontAwesomeIcon icon={faEye} />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-info me-2"
                          title="Cộng/Trừ Crystal"
                          onClick={() => {
                            setCrystalModalUser(user);
                            setCrystalDelta(50);
                          }}
                        >
                          <FontAwesomeIcon icon={faGem} />
                        </button>
                        <button
                          className={`btn btn-sm ${isAdmin ? "btn-warning" : "btn-outline-dark"}`}
                          title={isAdmin ? "Gỡ quyền ADMIN" : "Cấp quyền ADMIN"}
                          disabled={submitting}
                          onClick={() => handleToggleAdmin(user)}
                        >
                          <FontAwesomeIcon icon={faUserShield} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Chi tiết */}
      {selectedUser && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setSelectedUser(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Chi tiết học viên</h5>
                <button
                  type="button"
                  className="btn btn-sm btn-light rounded-circle"
                  onClick={() => setSelectedUser(null)}
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="modal-body">
                <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                  <Image src={selectedUser.avatar} size="56px" />
                  <div>
                    <h6 className="fw-bold mb-0">{selectedUser.fullName || "Chưa đặt tên"}</h6>
                    <div className="text-muted small">@{selectedUser.username}</div>
                    <div className="text-muted small">{selectedUser.email}</div>
                  </div>
                </div>
                <div className="row g-2 small">
                  <div className="col-6">
                    <span className="text-muted">Crystal:</span>{" "}
                    <strong className="text-info">{selectedUser.crystalBalance ?? 0}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted">Giới tính:</span>{" "}
                    <span>{selectedUser.gender || "Chưa cập nhật"}</span>
                  </div>
                  <div className="col-12">
                    <span className="text-muted">Địa chỉ:</span>{" "}
                    <span>{selectedUser.address || "Chưa cập nhật"}</span>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button className="btn btn-secondary btn-sm" onClick={() => setSelectedUser(null)}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Điều chỉnh Crystal */}
      {crystalModalUser && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
          onClick={() => setCrystalModalUser(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleAdjustCrystal} className="modal-content border-0 shadow rounded-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">
                  Điều chỉnh Crystal — @{crystalModalUser.username}
                </h5>
                <button
                  type="button"
                  className="btn btn-sm btn-light rounded-circle"
                  onClick={() => setCrystalModalUser(null)}
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    Số lượng cộng / trừ (nhập số âm để trừ)
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    value={crystalDelta}
                    onChange={(e) => setCrystalDelta(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label small fw-semibold">Lý do ghi nhận</label>
                  <input
                    type="text"
                    className="form-control"
                    value={crystalReason}
                    onChange={(e) => setCrystalReason(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-light btn-sm"
                  onClick={() => setCrystalModalUser(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
