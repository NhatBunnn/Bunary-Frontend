import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  Sparkles,
  X,
  PlusSquare,
  Library,
  BarChart,
  Trophy,
  Target,
  ShoppingBag,
  Camera,
  Youtube,
  CalendarCheck,
  BookOpen,
  BookA,
  BookMarked,
  Lightbulb,
  History,
} from "lucide-react";
import { KeyboardIcon } from "@animateicons/react/lucide";
import styles from "./MenuSidebar.module.css";
import classNames from "classnames/bind";

const c = classNames.bind(styles);

const MENU_GROUPS = [
  {
    title: "Học tập",
    items: [
      { icon: Home, label: "Trang chủ", to: "/" },
      { icon: CalendarCheck, label: "Lịch học", to: "/study-plan" },
      { icon: BookA, label: "Từ vựng", to: "/wordsets" },
      { icon: BookOpen, label: "Ngữ pháp", to: "/grammar" },
      { icon: KeyboardIcon, label: "Luyện viết", to: "/sentence-typing" },
      { icon: BookMarked, label: "Từ điển", to: "/dictionary" },
      { icon: Youtube, label: "Học qua Video", to: "/yt-lessons" },
      { icon: Sparkles, label: "Trợ lý AI", badge: "Sắp có" },
    ],
  },
  {
    title: "Thư viện",
    items: [
      { icon: Library, label: "Bộ sưu tập", to: "/collection" },
      { icon: PlusSquare, label: "Tạo bộ thẻ", to: "/createwordset" },
    ],
  },
  {
    title: "Cộng đồng",
    items: [
      { icon: Users, label: "Cộng đồng", to: "/community" },
      { icon: Camera, label: "BunSnap", to: "/bunsnap" },
    ],
  },
  {
    title: "Tiến độ",
    items: [
      { icon: Target, label: "Nhiệm vụ", to: "/quests" },
      { icon: Trophy, label: "Xếp hạng", to: "/leaderboard" },
      { icon: BarChart, label: "Thống kê", to: "/stats" },
    ],
  },
  {
    title: "Cửa hàng",
    items: [{ icon: ShoppingBag, label: "Cửa hàng", to: "/shop" }],
  },
  {
    title: "Khác",
    items: [
      { icon: Lightbulb, label: "Yêu cầu tính năng", to: "/feature-requests" },
      { icon: History, label: "Lịch sử cập nhật", to: "/changelog" },
    ],
  },
];

function MenuSidebar({ collapsed, className, onClose }) {
  const location = useLocation();

  return (
    <div
      className={c("menuSidebar", className, { collapsed })}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={c("content")}>
        {onClose && (
          <div
            className={c(
              "header",
              "title",
              "d-flex",
              "align-items-center",
              "justify-content-between"
            )}
          >
            <div>Bunnary.site</div>
            <X
              size={20}
              className={c("icon", "cursor-pointer")}
              onClick={onClose}
            />
          </div>
        )}

        <div className={c("menuItem-list")}>
          {MENU_GROUPS.map((group, groupIndex) => (
            <div key={group.title} className={c("menuGroup")}>
              {groupIndex > 0 && <hr className={c("groupDivider")} />}
              {!collapsed && (
                <div className={c("groupLabel")}>{group.title}</div>
              )}

              {group.items.map((item) => {
                const isActive =
                  item.to &&
                  (item.to === "/"
                    ? location.pathname === "/"
                    : location.pathname === item.to ||
                      location.pathname.startsWith(item.to + "/"));
                return (
                  <Link
                    key={item.label}
                    to={item.to || "#"}
                    title={collapsed ? item.label : undefined}
                    onClick={(e) => {
                      if (!item.to) e.preventDefault();
                      onClose?.();
                    }}
                    className={c(
                      "menuItem",
                      "d-flex",
                      "align-items-center",
                      "link-no-style",
                      { active: isActive, disabledItem: !item.to }
                    )}
                  >
                    <div
                      className={c(
                        "item-content",
                        "d-flex",
                        "align-items-center",
                        "justify-content-between"
                      )}
                    >
                      <div className={c("d-flex", "align-items-center")}>
                        <item.icon
                          size={collapsed ? 21 : 19}
                          className={c("icon")}
                          strokeWidth={1.9}
                        />
                        {!collapsed && (
                          <span className={c("label", "ms-3", "font-medium")}>
                            {item.label}
                          </span>
                        )}
                      </div>
                      {!collapsed && item.badge && (
                        <span className={c("itemBadge")}>{item.badge}</span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MenuSidebar;
