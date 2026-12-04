import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faChevronLeft,
  faChevronRight,
  faLayerGroup,
  faMagnifyingGlass,
  faSearch,
  faSliders,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import TitleSection from "@/components/TitleSection";
import UserAvatar from "@/components/UserAvatar/UserAvatar";
import { useWebsocket } from "@/context/WebSocketProvider/WebSocketProvider";
import { WordSet } from "@/features/wordsets/components";
import { Images } from "@/assets/images";
import { bindClass } from "@/utils/classnames";
import { getPaginationPages } from "@/utils/pagination";
import useSearchPage from "./useSearchPage";
import styles from "./SearchPage.module.css";

const c = bindClass(styles);

function SearchPage() {
  const {
    wordSetList,
    pagination,
    userList,
    totalUsers,
    loadingWordSets,
    loadingUsers,
    fetchSearchResults,
  } = useSearchPage();

  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = (
    searchParams.get("keyword") ||
    searchParams.get("query") ||
    searchParams.get("q") ||
    ""
  ).trim();
  const sort = searchParams.get("sort") || "";
  const minRating = searchParams.get("minRating") || "";
  const activeTab = searchParams.get("tab") || "all";

  const [inputKeyword, setInputKeyword] = useState(keyword);

  useEffect(() => {
    setInputKeyword(keyword);
  }, [keyword]);

  useEffect(() => {
    fetchSearchResults(searchParams);
  }, [searchParams, fetchSearchResults]);

  const updateParams = (updates) => {
    setSearchParams((prev) => {
      const next = Object.fromEntries(prev);
      delete next.query;
      delete next.q;

      Object.entries(updates).forEach(([key, value]) => {
        if (value === "" || value == null) {
          delete next[key];
        } else {
          next[key] = String(value);
        }
      });
      return next;
    });
  };

  const handleSubmitSearch = (e) => {
    e.preventDefault();
    updateParams({ keyword: inputKeyword.trim(), page: "" });
  };

  const handleClearFilters = () => {
    setInputKeyword("");
    setSearchParams({});
  };

  const totalWordSets = pagination?.totalElements ?? wordSetList.length;
  const totalAll = totalWordSets + (keyword ? totalUsers : 0);

  const tabs = [
    {
      id: "all",
      label: "Tất cả",
      icon: faLayerGroup,
      count: totalAll,
    },
    {
      id: "wordsets",
      label: "Bộ từ vựng",
      icon: faBookOpen,
      count: totalWordSets,
    },
    {
      id: "users",
      label: "Người học",
      icon: faUser,
      count: keyword ? totalUsers : 0,
    },
  ];

  const showWordSetsSection = activeTab === "all" || activeTab === "wordsets";
  const showUsersSection =
    (activeTab === "all" && keyword && (loadingUsers || userList.length > 0)) ||
    activeTab === "users";

  const currentPage = (pagination?.currentPage ?? 0) + 1;
  const totalPages = pagination?.totalPages ?? 0;

  return (
    <div className={c("searchPage")}>
      <TitleSection
        icon={faSearch}
        title={keyword ? `Kết quả cho “${keyword}”` : "Tìm kiếm & Khám phá"}
        subtitle={
          keyword
            ? `Tìm thấy ${totalAll.toLocaleString("vi-VN")} kết quả phù hợp`
            : "Tìm kiếm bộ từ vựng và người học trên Bunary"
        }
        onTop={true}
      />

      {/* Search & Filter Panel */}
      <div className={c("toolbarCard")}>
        <form className={c("searchForm")} onSubmit={handleSubmitSearch}>
          <div className={c("searchInputWrap")}>
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className={c("searchInputIcon")}
            />
            <input
              type="text"
              className={c("searchInput")}
              placeholder="Nhập tên bộ từ vựng, chủ đề hoặc người học..."
              value={inputKeyword}
              onChange={(e) => setInputKeyword(e.target.value)}
            />
            {inputKeyword && (
              <button
                type="button"
                className={c("clearInputBtn")}
                onClick={() => {
                  setInputKeyword("");
                  if (keyword) updateParams({ keyword: "", page: "" });
                }}
                aria-label="Xóa từ khóa"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )}
          </div>
          <button type="submit" className={c("searchSubmitBtn")}>
            Tìm kiếm
          </button>
        </form>

        {activeTab !== "users" && (
          <div className={c("filterRow")}>
            <span className={c("filterLabel")}>
              <FontAwesomeIcon icon={faSliders} />
              <span>Bộ lọc:</span>
            </span>

            <select
              className={c("filterSelect")}
              value={sort}
              onChange={(e) =>
                updateParams({ sort: e.target.value, page: "" })
              }
              aria-label="Sắp xếp"
            >
              <option value="">Sắp xếp: Mặc định</option>
              <option value="popularityScore,desc">Phổ biến nhất</option>
              <option value="createdAt,desc">Mới nhất</option>
            </select>

            <select
              className={c("filterSelect")}
              value={minRating}
              onChange={(e) =>
                updateParams({ minRating: e.target.value, page: "" })
              }
              aria-label="Đánh giá tối thiểu"
            >
              <option value="">Đánh giá: Tất cả</option>
              <option value="3">Từ 3.0 ★ trở lên</option>
              <option value="4">Từ 4.0 ★ trở lên</option>
              <option value="5">5.0 ★</option>
            </select>

            {(keyword || sort || minRating) && (
              <button
                type="button"
                className={c("resetBtn")}
                onClick={handleClearFilters}
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className={c("tabs")}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={c("tabBtn", { active: activeTab === tab.id })}
            onClick={() => updateParams({ tab: tab.id === "all" ? "" : tab.id })}
          >
            <FontAwesomeIcon icon={tab.icon} className={c("tabIcon")} />
            <span>{tab.label}</span>
            <span className={c("tabCount")}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Results Content */}
      <div className={c("content")}>
        {showWordSetsSection && (
          <section className={c("section")}>
            {activeTab === "all" && (
              <div className={c("sectionHeader")}>
                <h3 className={c("sectionTitle")}>
                  <FontAwesomeIcon icon={faBookOpen} />
                  <span>Bộ từ vựng</span>
                </h3>
                {totalWordSets > 0 && (
                  <button
                    type="button"
                    className={c("seeMoreBtn")}
                    onClick={() => updateParams({ tab: "wordsets" })}
                  >
                    Xem tất cả ({totalWordSets})
                  </button>
                )}
              </div>
            )}

            {loadingWordSets ? (
              <div className={c("wordSetGrid")}>
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className={c("wordSetSkeleton")} />
                ))}
              </div>
            ) : wordSetList.length > 0 ? (
              <div className={c("wordSetGrid")}>
                {wordSetList.map((wordSet) => (
                  <WordSet
                    key={wordSet.id}
                    size="large"
                    wordSet={wordSet}
                    author={wordSet.author}
                  />
                ))}
              </div>
            ) : (
              <div className={c("emptyState")}>
                <div className={c("emptyIconWrap")}>
                  <FontAwesomeIcon icon={faBookOpen} />
                </div>
                <p className={c("emptyText")}>
                  Không tìm thấy bộ từ vựng nào phù hợp
                </p>
                <span className={c("emptySubtext")}>
                  Hãy thử từ khóa khác hoặc điều chỉnh bộ lọc tìm kiếm
                </span>
                {(keyword || sort || minRating) && (
                  <button
                    type="button"
                    className={c("emptyActionBtn")}
                    onClick={handleClearFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )}
              </div>
            )}

            {/* Pagination */}
            {!loadingWordSets && totalPages > 1 && (
              <div className={c("paginationWrap")}>
                <button
                  type="button"
                  className={c("pageBtn")}
                  disabled={currentPage <= 1}
                  onClick={() => updateParams({ page: currentPage - 1 })}
                  aria-label="Trang trước"
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                </button>

                {getPaginationPages(currentPage, totalPages).map((page, i) =>
                  page === "..." ? (
                    <span key={`dots-${i}`} className={c("pageDots")}>
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      className={c("pageBtn", {
                        pageActive: page === currentPage,
                      })}
                      onClick={() => updateParams({ page })}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  className={c("pageBtn")}
                  disabled={currentPage >= totalPages}
                  onClick={() => updateParams({ page: currentPage + 1 })}
                  aria-label="Trang sau"
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
            )}
          </section>
        )}

        {showUsersSection && (
          <section className={c("section")}>
            {activeTab === "all" && (
              <div className={c("sectionHeader")}>
                <h3 className={c("sectionTitle")}>
                  <FontAwesomeIcon icon={faUser} />
                  <span>Người học</span>
                </h3>
              </div>
            )}

            {!keyword ? (
              <div className={c("emptyState")}>
                <div className={c("emptyIconWrap")}>
                  <FontAwesomeIcon icon={faUser} />
                </div>
                <p className={c("emptyText")}>
                  Nhập từ khóa để tìm kiếm người học
                </p>
                <span className={c("emptySubtext")}>
                  Bạn có thể tìm theo tên hoặc tên người dùng
                </span>
              </div>
            ) : loadingUsers ? (
              <div className={c("userGrid")}>
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className={c("userSkeleton")} />
                ))}
              </div>
            ) : userList.length > 0 ? (
              <div className={c("userGrid")}>
                {userList.map((user) => (
                  <UserResultCard key={user.id} user={user} />
                ))}
              </div>
            ) : (
              <div className={c("emptyState")}>
                <div className={c("emptyIconWrap")}>
                  <FontAwesomeIcon icon={faUser} />
                </div>
                <p className={c("emptyText")}>
                  Không tìm thấy người học nào cho “{keyword}”
                </p>
                <span className={c("emptySubtext")}>
                  Hãy thử kiểm tra lại chính tả hoặc tìm từ khóa khác
                </span>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function UserResultCard({ user }) {
  const { isUserOnline } = useWebsocket() || {};
  const target = user?.username ? `/@${user.username}` : null;

  const cardInner = (
    <>
      <UserAvatar
        src={user?.avatar || Images.avatar}
        alt={user?.fullName}
        size={52}
        status={isUserOnline?.(user?.id) ? "online" : undefined}
      />
      <div className={c("userInfo")}>
        <div className={c("userName")}>{user?.fullName || "Người dùng"}</div>
        {user?.username && (
          <div className={c("userHandle")}>@{user.username}</div>
        )}
      </div>
      {target && <span className={c("userAction")}>Xem trang</span>}
    </>
  );

  if (!target) {
    return <div className={c("userCard")}>{cardInner}</div>;
  }

  return (
    <Link to={target} className={c("userCard")}>
      {cardInner}
    </Link>
  );
}

export default SearchPage;
