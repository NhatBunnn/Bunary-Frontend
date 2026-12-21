import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Folder,
  Globe,
  Lock,
  Plus,
  Star,
  Users,
  X,
} from "lucide-react";
import styles from "./WordSetList.module.css";
import { bindClass } from "@/utils/classnames";
import { useMyWordSetList, useWordSetList } from "@/features/wordsets/hooks";
import FilterBar from "./FilterBar/FilterBar";
import { WordSet } from "@/features/wordsets/components";
import Tabs from "../components/Tabs/Tabs";
import { getPaginationPages } from "@/utils/pagination";

const c = bindClass(styles);

function WordSetList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    topicsOverview,
    systemWordSetList,
    wordSetList,
    pagination,
    fetchTopicsOverview,
    createWordSetTopic,
    fetchSystemWordSets,
    fetchWordSets,
  } = useWordSetList();
  const { myWordSetList } = useMyWordSetList();

  const [ugcScope, setUgcScope] = useState("COMMUNITY"); // COMMUNITY | MINE
  const [kindFilter, setKindFilter] = useState("ALL"); // ALL | TOPIC | WORDSET

  // Create Topic modal state
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [topicName, setTopicName] = useState("");
  const [topicDesc, setTopicDesc] = useState("");
  const [topicVis, setTopicVis] = useState("PRIVATE");
  const [topicErr, setTopicErr] = useState("");
  const [creatingTopic, setCreatingTopic] = useState(false);

  useEffect(() => {
    fetchTopicsOverview();
  }, [fetchTopicsOverview]);

  useEffect(() => {
    fetchSystemWordSets(searchParams.get("keyword") || "");
    fetchWordSets(searchParams);
  }, [searchParams, fetchSystemWordSets, fetchWordSets]);

  const updateSearchParams = (updates) => {
    setSearchParams((prev) => {
      const params = Object.fromEntries(prev);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === "" || value == null) {
          delete params[key];
        } else {
          params[key] = value;
        }
      });

      return params;
    });
  };

  const keywordLower = (searchParams.get("keyword") || "").trim().toLowerCase();

  const filteredSystemTopics = useMemo(() => {
    const list = topicsOverview.systemTopics || [];
    if (!keywordLower) return list;
    return list.filter(
      (t) =>
        (t.title || "").toLowerCase().includes(keywordLower) ||
        (t.description || "").toLowerCase().includes(keywordLower)
    );
  }, [topicsOverview.systemTopics, keywordLower]);

  const filteredMyWordSets = useMemo(() => {
    if (!keywordLower) return myWordSetList;
    return myWordSetList.filter(
      (w) =>
        (w.title || "").toLowerCase().includes(keywordLower) ||
        (w.description || "").toLowerCase().includes(keywordLower)
    );
  }, [myWordSetList, keywordLower]);

  const filteredUserTopics = useMemo(() => {
    const source =
      ugcScope === "MINE"
        ? topicsOverview.myTopics || []
        : topicsOverview.publicTopics || [];
    if (!keywordLower) return source;
    return source.filter(
      (t) =>
        (t.title || "").toLowerCase().includes(keywordLower) ||
        (t.description || "").toLowerCase().includes(keywordLower)
    );
  }, [ugcScope, topicsOverview, keywordLower]);

  const activeUserSets = ugcScope === "MINE" ? filteredMyWordSets : wordSetList;

  const showTopics = kindFilter !== "WORDSET";
  const showWordSets = kindFilter !== "TOPIC";

  const totalSystemCount = filteredSystemTopics.length + systemWordSetList.length;
  const totalUgcCount =
    (showTopics ? filteredUserTopics.length : 0) +
    (showWordSets ? activeUserSets.length : 0);

  const currentPage = (pagination?.currentPage ?? 0) + 1;
  const totalPages = pagination?.totalPages ?? 1;

  const handleSubmitTopic = async (e) => {
    e.preventDefault();
    setTopicErr("");
    if (!topicName.trim()) {
      setTopicErr("Vui lòng nhập tên Topic.");
      return;
    }
    setCreatingTopic(true);
    try {
      await createWordSetTopic({
        title: topicName.trim(),
        description: topicDesc.trim(),
        visibility: topicVis,
      });
      setTopicName("");
      setTopicDesc("");
      setTopicVis("PRIVATE");
      setUgcScope("MINE");
      setTopicModalOpen(false);
    } catch {
      setTopicErr("Không thể tạo Topic. Vui lòng thử lại.");
    } finally {
      setCreatingTopic(false);
    }
  };

  return (
    <div className={c("wordSetList")}>
      <Tabs />

      {/* PHẦN TRÊN: BỘ TỪ VỰNG CÓ SẴN (HỆ THỐNG) */}
      <section className={c("sectionBlock")}>
        <div className={c("sectionHeaderRow")}>
          <div className={c("sectionTitleGroup")}>
            <div className={c("sectionTitleLine")}>
              <h2 className={c("sectionTitle")}>Bộ từ vựng có sẵn</h2>
              <span className={c("sectionCountBadge")}>
                {totalSystemCount} mục hệ thống
              </span>
            </div>
            <p className={c("sectionSubtitle")}>
              Các chủ đề (Topic) và bộ từ vựng chuẩn được biên soạn sẵn để bạn học ngay.
            </p>
          </div>
        </div>

        {totalSystemCount === 0 ? (
          <div className={c("emptyBox")}>
            <BookOpen size={24} color="#6366f1" />
            <p style={{ margin: "8px 0 0" }}>
              Chưa có Topic hoặc Bộ từ vựng hệ thống nào được đánh dấu (<code>isSystem = true</code>).
              Các bài do cộng đồng tạo đang hiển thị ở phần bên dưới.
            </p>
          </div>
        ) : (
          <>
            {filteredSystemTopics.length > 0 && (
              <div className={c("topicsGrid")}>
                {filteredSystemTopics.map((col) => (
                  <article
                    key={`sys-col-${col.id}`}
                    className={c("systemFolderCard")}
                    onClick={() => navigate(`/wordsets/topics/${col.id}`)}
                  >
                    <div className={c("systemFolderTab")}>
                      <Folder size={11} />
                      Topic · Hệ thống
                    </div>

                    <div className={c("ugcTopMeta")}>
                      <span className={c("kindTagSystemFolder")}>
                        <Folder size={12} />
                        Thư mục · {col.wordSetCount || 0} bộ từ
                      </span>
                      {col.ratingCount > 0 && (
                        <span className={c("ratingSummaryPill")}>
                          <Star size={11} fill="#f59e0b" color="#f59e0b" />
                          <strong>{Number(col.ratingAvg || 0).toFixed(1)}</strong>
                          <span>({col.ratingCount})</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className={c("folderTitle")}>{col.title}</h3>
                      {col.description && (
                        <p className={c("folderDesc")}>{col.description}</p>
                      )}
                    </div>

                    <div className={c("folderFooter")}>
                      <span className={c("authorText")}>
                        Tác giả: <strong>{col.authorName || "Bunary"}</strong>
                      </span>
                      <span className={c("ctaSystemFolder")}>
                        Mở thư mục <ArrowRight size={13} />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {systemWordSetList.length > 0 && (
              <div className={c("grid")}>
                {systemWordSetList.map((d, i) => (
                  <div className={c("gridItem")} key={d.id || i}>
                    <WordSet wordSet={d} index={i} size="large" author={d.author} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <hr className={c("sectionDivider")} />

      {/* PHẦN DƯỚI: BỘ TỪ VỰNG TỰ TẠO & CỘNG ĐỒNG */}
      <section className={c("sectionBlock")}>
        <div className={c("sectionHeaderRow")}>
          <div className={c("sectionTitleGroup")}>
            <div className={c("sectionTitleLine")}>
              <h2 className={c("sectionTitle")}>Bộ từ vựng tự tạo &amp; Cộng đồng</h2>
              <span className={c("sectionCountBadge")}>
                {totalUgcCount} mục
              </span>
            </div>
            <p className={c("sectionSubtitle")}>
              <strong>Topic (Thư mục)</strong> gom nhiều bộ từ vựng bên trong ·{" "}
              <strong>Bộ từ lẻ (File)</strong> bấm vào là học ngay.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={c("secondaryBtn")}
              onClick={() => {
                setTopicErr("");
                setTopicModalOpen(true);
              }}
            >
              <Folder size={15} color="#b45309" />
              + Tạo Topic
            </button>
            <button
              type="button"
              className={c("createBtn")}
              onClick={() => navigate("/createwordset")}
            >
              <Plus size={16} />
              Tạo bộ từ vựng
            </button>
          </div>
        </div>

        <div className={c("communityToolbar")}>
          <div className={c("scopeTabs")}>
            <button
              type="button"
              className={c("scopeTab", {
                scopeTabActive: ugcScope === "COMMUNITY",
              })}
              onClick={() => setUgcScope("COMMUNITY")}
            >
              <Users size={14} />
              Cộng đồng (Public)
            </button>
            <button
              type="button"
              className={c("scopeTab", {
                scopeTabActive: ugcScope === "MINE",
              })}
              onClick={() => setUgcScope("MINE")}
            >
              <Lock size={14} />
              Của tôi (Private &amp; Public)
            </button>
          </div>

          <div className={c("kindFilterChips")}>
            <button
              type="button"
              className={c("kindChip", {
                kindChipActive: kindFilter === "ALL",
              })}
              onClick={() => setKindFilter("ALL")}
            >
              Tất cả
            </button>
            <button
              type="button"
              className={c("kindChip", {
                kindChipActive: kindFilter === "TOPIC",
              })}
              onClick={() => setKindFilter("TOPIC")}
            >
              <Folder size={13} />
              Topic (Thư mục)
            </button>
            <button
              type="button"
              className={c("kindChip", {
                kindChipActive: kindFilter === "WORDSET",
              })}
              onClick={() => setKindFilter("WORDSET")}
            >
              <FileText size={13} />
              Bộ từ lẻ (File)
            </button>
          </div>
        </div>

        {ugcScope === "COMMUNITY" && showWordSets && (
          <FilterBar
            className={c("filterBar")}
            queryParams={Object.fromEntries(searchParams)}
            updateSearchParams={updateSearchParams}
          />
        )}

        {totalUgcCount === 0 ? (
          <div className={c("emptyBox")}>
            {ugcScope === "MINE"
              ? "Bạn chưa tạo Topic hoặc bộ từ vựng nào."
              : "Không tìm thấy Topic hoặc bộ từ vựng cộng đồng nào phù hợp."}
          </div>
        ) : (
          <>
            {/* User / Community Topics (Folder Cards) */}
            {showTopics && filteredUserTopics.length > 0 && (
              <div className={c("topicsGrid")}>
                {filteredUserTopics.map((col) => (
                  <article
                    key={`col-${col.id}`}
                    className={c("folderCard")}
                    onClick={() => navigate(`/wordsets/topics/${col.id}`)}
                  >
                    <div className={c("folderTab")}>
                      <Folder size={11} />
                      Topic
                    </div>

                    <div className={c("ugcTopMeta")}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span className={c("kindTagFolder")}>
                          <Folder size={12} />
                          Thư mục · {col.wordSetCount || 0} bộ từ
                        </span>
                        {col.ratingCount > 0 && (
                          <span className={c("ratingSummaryPill")}>
                            <Star size={11} fill="#f59e0b" color="#f59e0b" />
                            <strong>{Number(col.ratingAvg || 0).toFixed(1)}</strong>
                            <span>({col.ratingCount})</span>
                          </span>
                        )}
                      </div>
                      {col.visibility === "PUBLIC" ? (
                        <span className={c("visBadgePublicInline")}>
                          <Globe size={11} /> Public
                        </span>
                      ) : (
                        <span className={c("visBadgePrivateInline")}>
                          <Lock size={11} /> Private
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className={c("folderTitle")}>{col.title}</h3>
                      {col.description && (
                        <p className={c("folderDesc")}>{col.description}</p>
                      )}
                    </div>

                    <div className={c("folderFooter")}>
                      <span className={c("authorText")}>
                        Tạo bởi <strong>{col.authorName || "Người dùng"}</strong>
                      </span>
                      <span className={c("ctaFolder")}>
                        Mở thư mục <ArrowRight size={13} />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* User / Community WordSets (File Cards) */}
            {showWordSets && activeUserSets.length > 0 && (
              <div className={c("grid")}>
                {activeUserSets.map((d, i) => (
                  <div className={c("gridItem")} key={d.id || i}>
                    <div className={c("cardWrap")}>
                      {ugcScope === "MINE" && (
                        <span
                          className={c(
                            d.visibility === "PUBLIC" ? "visBadgePublic" : "visBadgePrivate"
                          )}
                        >
                          {d.visibility === "PUBLIC" ? (
                            <>
                              <Globe size={11} /> Public
                            </>
                          ) : (
                            <>
                              <Lock size={11} /> Private
                            </>
                          )}
                        </span>
                      )}
                      <WordSet wordSet={d} index={i} size="large" author={d.author} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Pagination for Community WordSets */}
        {ugcScope === "COMMUNITY" && showWordSets && totalPages > 1 && (
          <div className={c("paginationWrap")}>
            <ul className="pagination mb-0">
              <li className={`page-item ${currentPage <= 1 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => updateSearchParams({ page: 1 })}
                  disabled={currentPage <= 1}
                >
                  Trang đầu
                </button>
              </li>

              {getPaginationPages(currentPage, totalPages).map((page, i) => (
                <li
                  className={`page-item ${page === currentPage ? "active" : ""}`}
                  key={i}
                >
                  {page === "..." ? (
                    <span className="page-link">...</span>
                  ) : (
                    <button
                      className="page-link"
                      onClick={() => updateSearchParams({ page })}
                    >
                      {page}
                    </button>
                  )}
                </li>
              ))}

              <li className={`page-item ${currentPage >= totalPages ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => updateSearchParams({ page: totalPages })}
                  disabled={currentPage >= totalPages}
                >
                  Cuối
                </button>
              </li>
            </ul>
          </div>
        )}
      </section>

      {/* Create Topic Modal */}
      {topicModalOpen && (
        <div className={c("modalOverlay")} onClick={() => setTopicModalOpen(false)}>
          <div
            className={c("modalCard")}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Tạo Topic bộ từ vựng"
          >
            <div className={c("modalHeader")}>
              <div>
                <h3 className={c("modalTitle")}>Tạo Topic (Thư mục từ vựng)</h3>
                <p className={c("modalSub")}>
                  Gom nhiều bộ từ vựng liên quan vào chung một thư mục theo chủ đề.
                </p>
              </div>
              <button
                type="button"
                className={c("modalCloseBtn")}
                onClick={() => setTopicModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitTopic} className={c("modalForm")}>
              <label className={c("formField")}>
                <span className={c("formLabel")}>Tên Topic *</span>
                <input
                  type="text"
                  className={c("formInput")}
                  placeholder="VD: Từ vựng IELTS Reading"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                />
              </label>

              <label className={c("formField")}>
                <span className={c("formLabel")}>Mô tả ngắn</span>
                <textarea
                  rows={2}
                  className={c("formTextarea")}
                  placeholder="Mô tả nội dung các bộ từ vựng trong Topic này..."
                  value={topicDesc}
                  onChange={(e) => setTopicDesc(e.target.value)}
                />
              </label>

              <div className={c("formField")}>
                <span className={c("formLabel")}>Chế độ hiển thị</span>
                <div className={c("visGroup")}>
                  <button
                    type="button"
                    className={c("visBtn", { visBtnActive: topicVis === "PRIVATE" })}
                    onClick={() => setTopicVis("PRIVATE")}
                  >
                    <Lock size={14} /> Private
                  </button>
                  <button
                    type="button"
                    className={c("visBtn", { visBtnActive: topicVis === "PUBLIC" })}
                    onClick={() => setTopicVis("PUBLIC")}
                  >
                    <Globe size={14} /> Public
                  </button>
                </div>
              </div>

              {topicErr && <div className={c("formError")}>{topicErr}</div>}

              <div className={c("modalFooter")}>
                <button
                  type="button"
                  className={c("secondaryBtn")}
                  onClick={() => setTopicModalOpen(false)}
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  className={c("createBtn")}
                  disabled={creatingTopic}
                >
                  {creatingTopic ? "Đang tạo..." : "Tạo Topic"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WordSetList;
