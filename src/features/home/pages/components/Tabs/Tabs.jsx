import { useNavigate, useLocation } from "react-router-dom";
import { bindClass } from "@/utils/classnames";
import styles from "./Tabs.module.css";

const c = bindClass(styles);

function Tabs() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { id: "home", label: "Trang chủ", path: "/" },
    { id: "MyWordSets", label: "Bộ từ vựng của tôi", path: "/my-wordsets" },
    { id: "popular_wordsets", label: "Bộ từ vựng", path: "/wordsets" },
  ];

  const activeTab = tabs.find((t) => t.path === location.pathname)?.id;

  return (
    <div className={c("tabsGroup")}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => navigate(t.path)}
          className={c("tabBtn", activeTab === t.id && "active")}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
