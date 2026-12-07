import { useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import { Check, ChevronDown } from "lucide-react";
import styles from "./LanguageSwitcher.module.css";

const c = classNames.bind(styles);

function FlagIcon({ code, className }) {
  if (code === "en-us") {
    return (
      <svg viewBox="0 0 24 18" className={className} aria-hidden="true">
        <rect width="24" height="18" rx="3" fill="#B22234" />
        <path d="M0 2.77h24M0 5.54h24M0 8.31h24M0 11.08h24M0 13.85h24M0 16.62h24" stroke="#FFF" strokeWidth="1.38" />
        <rect width="10.5" height="9.7" rx="1.5" fill="#3C3B6E" />
        <circle cx="2.5" cy="2.5" r="0.7" fill="#FFF" />
        <circle cx="5.2" cy="2.5" r="0.7" fill="#FFF" />
        <circle cx="7.9" cy="2.5" r="0.7" fill="#FFF" />
        <circle cx="3.8" cy="4.8" r="0.7" fill="#FFF" />
        <circle cx="6.6" cy="4.8" r="0.7" fill="#FFF" />
        <circle cx="2.5" cy="7.1" r="0.7" fill="#FFF" />
        <circle cx="5.2" cy="7.1" r="0.7" fill="#FFF" />
        <circle cx="7.9" cy="7.1" r="0.7" fill="#FFF" />
      </svg>
    );
  }

  if (code === "en-gb") {
    return (
      <svg viewBox="0 0 24 18" className={className} aria-hidden="true">
        <rect width="24" height="18" fill="#012169" />
        <path d="M0 0L24 18M24 0L0 18" stroke="#FFF" strokeWidth="3.6" />
        <path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.8" />
        <path d="M12 0V18M0 9H24" stroke="#FFF" strokeWidth="5" />
        <path d="M12 0V18M0 9H24" stroke="#C8102E" strokeWidth="3" />
      </svg>
    );
  }

  if (code === "zh") {
    return (
      <svg viewBox="0 0 24 18" className={className} aria-hidden="true">
        <rect width="24" height="18" rx="3" fill="#DE2910" />
        <polygon
          points="5.2,2.4 5.9,4.5 8.1,4.5 6.3,5.8 7,7.9 5.2,6.6 3.4,7.9 4.1,5.8 2.3,4.5 4.5,4.5"
          fill="#FFDE00"
        />
        <circle cx="9.8" cy="2.6" r="0.65" fill="#FFDE00" />
        <circle cx="11.2" cy="4.3" r="0.65" fill="#FFDE00" />
        <circle cx="11.2" cy="6.5" r="0.65" fill="#FFDE00" />
        <circle cx="9.8" cy="8.1" r="0.65" fill="#FFDE00" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 18" className={className} aria-hidden="true">
      <rect width="24" height="18" rx="3" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
      <circle cx="12" cy="9" r="4.6" fill="#BC002D" />
    </svg>
  );
}

const LEARNING_LANGUAGES = [
  {
    code: "en-us",
    shortLabel: "US",
    name: "Tiếng Anh (Mỹ)",
    nativeName: "American English",
  },
  {
    code: "en-gb",
    shortLabel: "UK",
    name: "Tiếng Anh (Anh)",
    nativeName: "British English",
  },
  {
    code: "zh",
    shortLabel: "ZH",
    name: "Tiếng Trung",
    nativeName: "中文",
  },
  {
    code: "ja",
    shortLabel: "JA",
    name: "Tiếng Nhật",
    nativeName: "日本語",
  },
];

function LanguageSwitcher() {
  const [selectedCode, setSelectedCode] = useState("en-us");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const currentLang =
    LEARNING_LANGUAGES.find((lang) => lang.code === selectedCode) ||
    LEARNING_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleSelect = (code) => {
    setSelectedCode(code);
    setOpen(false);
    // TODO: Gọi API / cập nhật Context ngôn ngữ học tại đây
  };

  return (
    <div className={c("wrapper")} ref={wrapperRef}>
      <button
        type="button"
        className={c("triggerBadge", { active: open })}
        onClick={() => setOpen((prev) => !prev)}
        title={`Đang học: ${currentLang.name}`}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <FlagIcon code={currentLang.code} className={c("flagSvg")} />
        <span className={c("shortLabel", "d-none", "d-sm-inline")}>
          {currentLang.shortLabel}
        </span>
        <ChevronDown size={14} className={c("chevron", { rotated: open })} />
      </button>

      {open && (
        <div className={c("dropdown")} role="listbox" aria-label="Chọn ngôn ngữ học">
          <div className={c("dropdownTitle")}>Ngôn ngữ đang học</div>
          <div className={c("optionList")}>
            {LEARNING_LANGUAGES.map((lang) => {
              const isSelected = lang.code === selectedCode;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={c("optionItem", { selected: isSelected })}
                  onClick={() => handleSelect(lang.code)}
                >
                  <div className={c("optionLeft")}>
                    <FlagIcon code={lang.code} className={c("optionFlagSvg")} />
                    <div className={c("optionText")}>
                      <span className={c("optionName")}>{lang.name}</span>
                      <span className={c("optionNative")}>{lang.nativeName}</span>
                    </div>
                  </div>
                  {isSelected && <Check size={16} className={c("checkIcon")} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default LanguageSwitcher;
