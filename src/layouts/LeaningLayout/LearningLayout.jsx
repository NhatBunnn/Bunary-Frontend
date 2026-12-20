import React from "react";
import classNames from "classnames/bind";
import styles from "./LearningLayout.module.css";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const cx = classNames.bind(styles);

function LearningLayout({ children }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const handleBack = () => {
    if (id) {
      navigate(`/wordset/${id}`);
    } else {
      navigate("/");
    }
  };

  return (
    <div className={cx("learning-layout")}>
      {/* Header */}
      <header className={cx("header")}>
        <div className={cx("container")}>
          <div className={cx("header-inner")}>
            {/* Nút Quay lại bộ từ */}
            <button
              onClick={handleBack}
              className={cx("home-btn")}
              title={id ? "Quay lại trang bộ từ vựng" : "Quay lại trang chủ"}
            >
              <ArrowLeft size={18} />
              <span className={cx("home-label")}>
                {id ? "Trở về bộ từ" : "Trang chủ"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className={cx("content")}>
        <div className={cx("container")}>{children}</div>
      </main>
    </div>
  );
}

export default LearningLayout;
