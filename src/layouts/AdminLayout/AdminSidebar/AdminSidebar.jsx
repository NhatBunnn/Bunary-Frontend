import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartBar,
  faUsers,
  faBookOpen,
  faGraduationCap,
  faKeyboard,
  faStore,
  faCreditCard,
  faTrophy,
  faRobot,
  faShieldAlt,
  faBullhorn,
  faChevronLeft,
  faChevronRight,
  faArrowLeft,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import { Link, useLocation } from "react-router-dom";
import styles from "./AdminSidebar.module.css";
import { bindClass } from "@utils/classnames";

const c = bindClass(styles);

const menuGroups = [
  {
    section: "Tổng quan & Dữ liệu",
    items: [
      { label: "Tổng quan", icon: faChartBar, path: "/admin" },
      { label: "Người dùng", icon: faUsers, path: "/admin/user" },
      { label: "Bộ từ vựng", icon: faBookOpen, path: "/admin/wordset" },
      { label: "Ngữ pháp", icon: faGraduationCap, path: "/admin/grammar" },
      { label: "Luyện gõ câu", icon: faKeyboard, path: "/admin/typing" },
    ],
  },
  {
    section: "Kinh doanh & Gamification",
    items: [
      { label: "Cửa hàng & Vật phẩm", icon: faStore, path: "/admin/shop" },
      { label: "Thanh toán & Crystal", icon: faCreditCard, path: "/admin/payments" },
      { label: "Nhiệm vụ & Huy hiệu", icon: faTrophy, path: "/admin/gamification" },
    ],
  },
  {
    section: "Hệ thống & Kiểm duyệt",
    items: [
      { label: "AI & BunSnap", icon: faRobot, path: "/admin/ai" },
      { label: "Kiểm duyệt báo cáo", icon: faShieldAlt, path: "/admin/moderation" },
      { label: "Lịch sử cập nhật", icon: faBullhorn, path: "/admin/changelog" },
    ],
  },
];

function AdminSidebar({ mobileOpen = false, onCloseMobile }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <>
      {mobileOpen && <div className={c("backdrop")} onClick={onCloseMobile} />}

      <aside
        className={c("sidebar", {
          collapsed,
          mobileOpen,
        })}
      >
        <div className={c("header")}>
          <Link to="/admin" className={c("brand")}>
            <span className={c("brandMark")}>B</span>
            <span className={c("brandText")}>Bunary Admin</span>
          </Link>

          <button
            type="button"
            className={`${c("toggleBtn")} d-none d-lg-inline-flex`}
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Thu gọn thanh bên"
          >
            <FontAwesomeIcon icon={collapsed ? faChevronRight : faChevronLeft} />
          </button>

          <button
            type="button"
            className={`${c("toggleBtn")} d-lg-none`}
            onClick={onCloseMobile}
            aria-label="Đóng menu"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <nav className={c("nav")}>
          {menuGroups.map((group) => (
            <div key={group.section} className="mb-2">
              <div className={c("sectionLabel")}>{group.section}</div>
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onCloseMobile}
                    className={c("navLink", { active: isActive })}
                    title={collapsed ? item.label : ""}
                  >
                    <FontAwesomeIcon icon={item.icon} className={c("icon")} />
                    <span className={c("label")}>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={c("footer")}>
          <Link
            to="/"
            className={c("navLink")}
            title={collapsed ? "Về trang chủ" : ""}
          >
            <FontAwesomeIcon icon={faArrowLeft} className={c("icon")} />
            <span className={c("label")}>Về trang chủ</span>
          </Link>
          {!collapsed && <div className={c("copyright")}>© 2026 Bunary Platform</div>}
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
