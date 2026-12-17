import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faShieldAlt, faExternalLinkAlt } from "@fortawesome/free-solid-svg-icons";
import styles from "./AdminLayout.module.css";
import { bindClass } from "@utils/classnames";
import AdminSidebar from "./AdminSidebar/AdminSidebar";
import { useUser } from "@context/UserProvider/UserProvider";

const c = bindClass(styles);

const ROUTE_TITLES = {
  "/admin": "Tổng quan hệ thống",
  "/admin/user": "Quản lý Học viên",
  "/admin/wordset": "Quản lý Bộ từ vựng",
  "/admin/shop": "Cửa hàng & Vật phẩm",
  "/admin/payments": "Thanh toán & Doanh thu Crystal",
  "/admin/gamification": "Nhiệm vụ & Huy hiệu",
  "/admin/ai": "Giám sát AI & BunSnap",
  "/admin/moderation": "Kiểm duyệt báo cáo",
  "/admin/changelog": "Quản lý Lịch sử cập nhật",
};

function AdminLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useUser();

  const currentTitle = ROUTE_TITLES[location.pathname] || "Bunary Admin";

  return (
    <div className={c("adminLayout")}>
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={c("mainWrapper")}>
        <header className={c("topbar")}>
          <div className={c("topbarLeft")}>
            <button
              type="button"
              className={c("mobileMenuBtn")}
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu quản trị"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
            <h1 className={c("pageTitle")}>{currentTitle}</h1>
          </div>

          <div className={c("topbarRight")}>
            <Link
              to="/"
              className="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-2"
            >
              <FontAwesomeIcon icon={faExternalLinkAlt} />
              <span>Xem trang học</span>
            </Link>
            <span className={c("adminBadge")}>
              <FontAwesomeIcon icon={faShieldAlt} />
              <span>{user?.fullName || user?.username || "Admin"}</span>
            </span>
          </div>
        </header>

        <main className={c("content")}>{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
