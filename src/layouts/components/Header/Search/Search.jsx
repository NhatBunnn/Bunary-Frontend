import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faBookOpen,
  faUser,
  faXmark,
  faArrowRight,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import styles from "./Search.module.css";
import { bindClass } from "@utils/classnames";
import useSearch from "./useSearch";
import { Image, Images } from "@assets/images";
import UserAvatar from "@components/UserAvatar/UserAvatar";

const c = bindClass(styles);

function buildWordSetUrl(id, title = "") {
  const slug = title
    .split(" ")
    .filter(Boolean)
    .map((d) => d.toLowerCase())
    .join("-");
  return slug ? `/wordset/${id}/${slug}` : `/wordset/${id}`;
}

export default function Search() {
  const [isFocused, setIsFocused] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const {
    keyword,
    setKeyword,
    wordsets,
    users,
    totalResult,
    loading,
    hasSearched,
    clearSearch,
  } = useSearch();

  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsFocused(false);
        setIsMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmedKeyword = keyword.trim();
  const showDropdown = isFocused && trimmedKeyword.length > 0;
  const hasAnyResult = (wordsets?.length || 0) + (users?.length || 0) > 0;

  const closeSearch = () => {
    setIsFocused(false);
    setIsMobileOpen(false);
    inputRef.current?.blur();
  };

  const goToSearchPage = () => {
    if (!trimmedKeyword) return;
    navigate(`/search?keyword=${encodeURIComponent(trimmedKeyword)}`);
    closeSearch();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      goToSearchPage();
    } else if (e.key === "Escape") {
      closeSearch();
    }
  };

  const handleOpenMobileSearch = () => {
    if (!isMobileOpen) {
      setIsMobileOpen(true);
      setIsFocused(true);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  return (
    <div
      className={c("search", { "search--mobile-open": isMobileOpen })}
      ref={containerRef}
    >
      <div
        className={c("wrapper", { "wrapper--focused": isFocused })}
        onClick={handleOpenMobileSearch}
      >
        <div className={c("icon")}>
          <FontAwesomeIcon icon={faMagnifyingGlass} />
        </div>
        <input
          ref={inputRef}
          type="text"
          className={c("input")}
          placeholder="Tìm kiếm bộ từ vựng, người học..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          aria-label="Tìm kiếm"
        />
        {keyword && (
          <button
            type="button"
            className={c("clearBtn")}
            onClick={(e) => {
              e.stopPropagation();
              clearSearch();
              inputRef.current?.focus();
            }}
            aria-label="Xóa từ khóa"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
      </div>
      {isMobileOpen && (
        <button
          type="button"
          className={c("mobileCloseBtn")}
          onClick={closeSearch}
          aria-label="Đóng tìm kiếm"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      )}

      <div className={c("result", { "result--visible": showDropdown })}>
        <div className={c("header")}>
          <FontAwesomeIcon icon={faMagnifyingGlass} className={c("headerIcon")} />
          <span className={c("headerText")}>
            Kết quả cho <strong>“{trimmedKeyword}”</strong>
          </span>
          {loading && (
            <FontAwesomeIcon
              icon={faSpinner}
              spin
              className={c("headerSpinner")}
            />
          )}
        </div>

        <div className={c("result-body")}>
          {loading && !hasAnyResult && (
            <div className={c("loadingState")}>
              <div className={c("skeletonRow")} />
              <div className={c("skeletonRow")} />
              <div className={c("skeletonRow")} />
            </div>
          )}

          {wordsets?.length > 0 && (
            <Section
              title="Bộ từ vựng"
              icon={faBookOpen}
              count={totalResult?.totalWordSet}
            >
              {wordsets.map((item) => (
                <WordsetItem
                  key={item.id}
                  {...item}
                  onSelect={closeSearch}
                />
              ))}
            </Section>
          )}

          {users?.length > 0 && (
            <Section
              title="Người học"
              icon={faUser}
              count={totalResult?.totalUser}
            >
              {users.map((user) => (
                <UserItem
                  key={user.id}
                  {...user}
                  onSelect={closeSearch}
                />
              ))}
            </Section>
          )}

          {!loading && hasSearched && !hasAnyResult && (
            <div className={c("empty")}>
              <FontAwesomeIcon icon={faMagnifyingGlass} className={c("emptyIcon")} />
              <p className={c("emptyTitle")}>
                Không tìm thấy kết quả cho “{trimmedKeyword}”
              </p>
              <span className={c("emptyHint")}>
                Thử tìm kiếm với từ khóa ngắn hoặc khác hơn
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          className={c("footerBtn")}
          onClick={goToSearchPage}
        >
          <span>Xem tất cả kết quả cho “{trimmedKeyword}”</span>
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </div>
  );
}

function Section({ title, icon, count, children }) {
  return (
    <div className={c("section")}>
      <div className={c("section-title")}>
        <span className={c("sectionLabel")}>
          <FontAwesomeIcon icon={icon} className={c("sectionIcon")} />
          <span>{title}</span>
        </span>
        {count !== undefined && <span className={c("count")}>{count}</span>}
      </div>
      <div className={c("result-list")}>{children}</div>
    </div>
  );
}

function WordsetItem({ id, title, thumbnail, stat, level, onSelect }) {
  const url = buildWordSetUrl(id, title);
  const wordCount = stat?.wordCount ?? 0;

  return (
    <Link to={url} className={c("item")} onClick={onSelect}>
      <div className={c("item-icon")}>
        {thumbnail ? (
          <Image src={thumbnail} fallback={Images.flashCardNoImage} alt={title} />
        ) : (
          <FontAwesomeIcon icon={faBookOpen} />
        )}
      </div>
      <div className={c("item-content")}>
        <h4 className={c("item-title")}>{title}</h4>
        <div className={c("item-meta")}>
          <span>{wordCount} từ vựng</span>
          {level && <span className={c("levelTag")}>{level}</span>}
        </div>
      </div>
      <span className={c("item-action")}>Học ngay</span>
    </Link>
  );
}

function UserItem({ fullName, username, avatar, onSelect }) {
  const target = username ? `/u/${username}` : null;

  const content = (
    <>
      <UserAvatar
        src={avatar || Images.avatar}
        alt={fullName}
        size={38}
      />
      <div className={c("item-content")}>
        <h4 className={c("item-title")}>{fullName}</h4>
        {username && <div className={c("item-meta")}>@{username}</div>}
      </div>
    </>
  );

  if (!target) {
    return <div className={c("item")}>{content}</div>;
  }

  return (
    <Link to={target} className={c("item")} onClick={onSelect}>
      {content}
    </Link>
  );
}
