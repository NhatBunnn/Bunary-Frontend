import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/Header/Header";
import MenuSidebar from "../components/MenuSidebar/MenuSidebar";
import styles from "./DefaultLayout.module.css";
import classNames from "classnames/bind";

const c = classNames.bind(styles);

function DefaultLayout({ children }) {
  const { pathname } = useLocation();
  const isBunSnap = pathname === "/bunsnap";

  const [collapsed, setCollapsed] = useState(false);
  const [displayMenu, setDisplayMenu] = useState(false);

  useEffect(() => {
    const handleOpenMenu = () => setDisplayMenu(true);
    window.addEventListener("bunsnap:open-menu", handleOpenMenu);
    return () => window.removeEventListener("bunsnap:open-menu", handleOpenMenu);
  }, []);

  useLayoutEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 992) {
        setCollapsed(false);
      } else {
        setCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className={c("defaultLayout", "g-dreamy-gradient", { bunSnapMobile: isBunSnap })}>
      <div className={c("headerWrap")}>
        <Header onMenuClick={() => setDisplayMenu(true)} />
      </div>
      <div className={c("px-0", "content", "d-flex")}>
        <div
          className={c("menuOverlay", { show: displayMenu })}
          onClick={(e) => {
            setDisplayMenu(false);
          }}
        >
          <MenuSidebar
            onClose={() => setDisplayMenu(false)}
            className={c("menuSidebar", { show: displayMenu })}
          />
        </div>
        <MenuSidebar
          collapsed={collapsed}
          className={isBunSnap ? "d-none d-md-flex" : "d-none d-sm-flex"}
        />
        <main className={c("mainContent", { bunSnapMain: isBunSnap })}>
          <div className={c("mainInner", { bunSnapInner: isBunSnap })}>
            {children}
          </div>
        </main>
        {/* Symmetric right spacer matching left sidebar width to center lesson content */}
        <div
          className={c("rightSpacer", "d-none d-xl-block")}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default DefaultLayout;
