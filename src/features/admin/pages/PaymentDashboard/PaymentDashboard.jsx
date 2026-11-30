import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCreditCard,
  faGem,
  faMoneyBillWave,
  faCheckCircle,
  faClock,
  faTimesCircle,
  faSync,
} from "@fortawesome/free-solid-svg-icons";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";

const STATUS_META = {
  SUCCESS: { label: "Thành công", badge: "bg-success", icon: faCheckCircle },
  PENDING: { label: "Đang xử lý", badge: "bg-warning text-dark", icon: faClock },
  FAILED: { label: "Thất bại", badge: "bg-danger", icon: faTimesCircle },
};

function PaymentDashboard() {
  const { fetcher } = useFetcher();
  const { showNotification } = useAppBase();

  const [packages, setPackages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcher({ url: "/api/v1/admin/payments", method: "GET" });
      if (res?.data) {
        setPackages(res.data.packages || []);
        setOrders(res.data.orders || []);
        setTotalRevenue(res.data.totalRevenue || 0);
      }
    } catch (e) {
      showNotification(e?.message || "Không thể tải dữ liệu thanh toán", "error");
    } finally {
      setLoading(false);
    }
  }, [fetcher, showNotification]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const filteredTx = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((t) => t.status === statusFilter);
  }, [orders, statusFilter]);

  const togglePackage = async (id) => {
    try {
      const res = await fetcher({ url: `/api/v1/admin/packages/${id}/toggle`, method: "PATCH" });
      if (res?.data) {
        setPackages((prev) => prev.map((p) => (p.id === id ? res.data : p)));
        showNotification("Đã cập nhật trạng thái gói nạp", "success");
      }
    } catch (e) {
      showNotification(e?.message || "Lỗi cập nhật gói nạp", "error");
    }
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faCreditCard} className="me-2 text-primary" />
            Thanh toán & Doanh thu Crystal
          </h2>
          <p className="text-muted mb-0 small">
            Quản lý gói nạp Crystal và lịch sử đơn hàng VNPay từ Database
          </p>
        </div>
        <button className="btn btn-outline-primary" onClick={loadPayments} disabled={loading}>
          <FontAwesomeIcon icon={faSync} spin={loading} className="me-2" />
          Làm mới
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border shadow-sm rounded-3 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Tổng doanh thu thành công</div>
                <h4 className="fw-bold mb-0 text-success">
                  {Number(totalRevenue).toLocaleString("vi-VN")} đ
                </h4>
              </div>
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle">
                <FontAwesomeIcon icon={faMoneyBillWave} size="lg" />
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border shadow-sm rounded-3 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Gói Crystal đang bật</div>
                <h4 className="fw-bold mb-0 text-info">
                  {packages.filter((p) => p.isActive).length} / {packages.length} gói
                </h4>
              </div>
              <div className="bg-info bg-opacity-10 text-info p-3 rounded-circle">
                <FontAwesomeIcon icon={faGem} size="lg" />
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border shadow-sm rounded-3 p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Tổng đơn giao dịch</div>
                <h4 className="fw-bold mb-0 text-primary">{orders.length}</h4>
              </div>
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle">
                <FontAwesomeIcon icon={faCheckCircle} size="lg" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Packages */}
      <div className="card border shadow-sm rounded-3 mb-4">
        <div className="card-header bg-white border-0 py-3">
          <h5 className="fw-bold mb-0">Cấu hình Gói nạp Crystal</h5>
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Tên gói</th>
                <th>Số Crystal</th>
                <th>Giá VNĐ</th>
                <th>Trạng thái</th>
                <th className="text-end pe-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {packages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Chưa có gói nạp nào.
                  </td>
                </tr>
              ) : (
                packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="ps-4 fw-semibold">{pkg.name}</td>
                    <td className="text-info fw-semibold">{pkg.crystalAmount} Crystal</td>
                    <td>{Number(pkg.price || 0).toLocaleString("vi-VN")} đ</td>
                    <td>
                      <span className={`badge ${pkg.isActive ? "bg-success" : "bg-secondary"}`}>
                        {pkg.isActive ? "Đang bật" : "Đang tắt"}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => togglePackage(pkg.id)}
                      >
                        {pkg.isActive ? "Tạm tắt" : "Kích hoạt"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transactions */}
      <div className="card border shadow-sm rounded-3">
        <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h5 className="fw-bold mb-0">Lịch sử đơn thanh toán</h5>
          <select
            className="form-select w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="SUCCESS">Thành công</option>
            <option value="PENDING">Đang xử lý</option>
            <option value="FAILED">Thất bại</option>
          </select>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Mã đơn</th>
                <th>Người dùng</th>
                <th>Gói nạp</th>
                <th>Số tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {filteredTx.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Chưa có giao dịch nào.
                  </td>
                </tr>
              ) : (
                filteredTx.map((tx) => {
                  const meta = STATUS_META[tx.status] || STATUS_META.PENDING;
                  return (
                    <tr key={tx.id}>
                      <td className="ps-4 font-monospace small">{tx.orderCode}</td>
                      <td className="fw-semibold">@{tx.username}</td>
                      <td>
                        {tx.packageName} ({tx.crystalAmount} Crystal)
                      </td>
                      <td>{Number(tx.amount || 0).toLocaleString("vi-VN")} đ</td>
                      <td>
                        <span className={`badge ${meta.badge}`}>
                          <FontAwesomeIcon icon={meta.icon} className="me-1" />
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default PaymentDashboard;
