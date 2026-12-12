import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Info,
  Search,
  X,
} from "lucide-react";
import styles from "./GrammarRoadmap.module.css";
import { bindClass } from "@/utils/classnames";
import { GRAMMAR_STAGES } from "../../data/grammarStages";
import { getAllCollections } from "../../data/grammarStore";
import { fetchPublishedGrammarCollections } from "../../services/grammarApi";

const c = bindClass(styles);
const STORAGE_KEY = "bunary_grammar_completed_v1";

function GrammarRoadmap() {
  const navigate = useNavigate();
  const [collections, setCollections] = useState(() => getAllCollections());

  useEffect(() => {
    let active = true;
    fetchPublishedGrammarCollections()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setCollections(data);
        }
      })
      .catch(() => {
        // Fallback to local seed when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);
  const collectionsByStt = useMemo(
    () => Object.fromEntries(collections.map((col) => [col.stt, col])),
    [collections]
  );

  const [selectedStage, setSelectedStage] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCard, setSelectedCard] = useState(null);
  const [completedStts, setCompletedStts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedStts));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedStts]);

  useEffect(() => {
    if (!selectedCard) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedCard(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCard]);

  const totalCollections = useMemo(
    () => GRAMMAR_STAGES.reduce((sum, st) => sum + st.items.length, 0),
    []
  );

  const validSttSet = useMemo(
    () => new Set(GRAMMAR_STAGES.flatMap((st) => st.items.map((i) => i.stt))),
    []
  );
  const completedCount = useMemo(
    () => completedStts.filter((stt) => validSttSet.has(stt)).length,
    [completedStts, validSttSet]
  );
  const progressPct = totalCollections
    ? Math.round((completedCount / totalCollections) * 100)
    : 0;

  const nextRecommendedStt = useMemo(() => {
    for (const stage of GRAMMAR_STAGES) {
      for (const item of stage.items) {
        if (!completedStts.includes(item.stt)) return item.stt;
      }
    }
    return null;
  }, [completedStts]);

  const visibleStages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const baseStages =
      selectedStage === "all"
        ? GRAMMAR_STAGES
        : GRAMMAR_STAGES.filter((s) => s.id === selectedStage);

    return baseStages
      .map((stage) => {
        const stageCols = collections.filter(
          (col) => col.stageId === stage.id && col.published !== false
        );
        const filteredItems = stageCols.filter((item) => {
          if (!q) return true;
          return (
            item.vi.toLowerCase().includes(q) ||
            item.en.toLowerCase().includes(q) ||
            (item.scope && item.scope.toLowerCase().includes(q)) ||
            item.stt.includes(q)
          );
        });
        return { ...stage, items: filteredItems };
      })
      .filter((stage) => stage.items.length > 0);
  }, [selectedStage, searchQuery, collections]);

  const toggleCompleted = (stt) => {
    setCompletedStts((prev) =>
      prev.includes(stt) ? prev.filter((x) => x !== stt) : [...prev, stt]
    );
  };

  return (
    <div className={c("grammarPage")}>
      {/* Header */}
      <header className={c("pageHeader")}>
        <div>
          <div className={c("eyebrow")}>
            <BookOpen size={14} />
            <span>Lộ trình Ngữ pháp • A0 đến C2</span>
          </div>
          <h1 className={c("title")}>Ngữ pháp Tiếng Anh</h1>
          <p className={c("subtitle")}>
            6 giai đoạn với {totalCollections} bộ sưu tập ngữ pháp đã mở sẵn toàn bộ. Học theo
            thứ tự gợi ý hoặc chọn thẳng chủ điểm phù hợp với trình độ của bạn.
          </p>
        </div>

        <div className={c("progressSummaryCard")}>
          <div className={c("progressIconWrap")}>
            <BookOpen size={18} />
          </div>
          <div className={c("progressMeta")}>
            <div className={c("progressTop")}>
              <span className={c("progressLabel")}>Tiến độ tổng</span>
              <span className={c("progressValue")}>
                {completedCount} / {totalCollections}
              </span>
            </div>
            <div className={c("progressTrack")}>
              <div
                className={c("progressFill")}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Toolbar: Search + Stage Filters */}
      <section className={c("toolbar")}>
        <div className={c("searchRow")}>
          <div className={c("searchBox")}>
            <Search size={15} className={c("searchIcon")} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bộ sưu tập (VD: 12 thì, Đảo ngữ, Bị động...)"
              className={c("searchInput")}
            />
          </div>
          <span className={c("toolbarHint")}>
            Đã mở sẵn toàn bộ {totalCollections}/{totalCollections} bộ sưu tập — chọn học tự do theo trình độ
          </span>
        </div>

        <div className={c("stageTabs")}>
          <button
            type="button"
            onClick={() => setSelectedStage("all")}
            className={c("stageTab", { stageTabActive: selectedStage === "all" })}
          >
            Tất cả ({totalCollections})
          </button>
          {GRAMMAR_STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedStage(stage.id)}
              className={c("stageTab", {
                stageTabActive: selectedStage === stage.id,
              })}
            >
              {stage.stageLabel} ({stage.level})
            </button>
          ))}
        </div>
      </section>

      {/* Stages & Cards */}
      <section className={c("stagesList")}>
        {visibleStages.length === 0 ? (
          <div className={c("emptyState")}>
            <Search size={24} />
            <h3 className={c("emptyTitle")}>Không tìm thấy bộ sưu tập phù hợp</h3>
            <p className={c("emptyDesc")}>
              Thử từ khóa khác hoặc chọn &ldquo;Tất cả&rdquo; để xem đủ {totalCollections} bộ sưu tập.
            </p>
          </div>
        ) : (
          visibleStages.map((stage) => {
            const fullStage = GRAMMAR_STAGES.find((s) => s.id === stage.id);
            const stageDone = fullStage.items.filter((i) =>
              completedStts.includes(i.stt)
            ).length;

            return (
              <div key={stage.id} className={c("stageSection")}>
                <div className={c("stageHeader")}>
                  <div>
                    <div className={c("stageTitleRow")}>
                      <span
                        className={c("stageTag")}
                        style={{
                          color: stage.accent,
                          backgroundColor: stage.accentSoft,
                        }}
                      >
                        {stage.stageLabel} • {stage.level}
                      </span>
                      <h2 className={c("stageTitle")}>
                        {stage.title}{" "}
                        <span className={c("stageVi")}>({stage.enTitle})</span>
                      </h2>
                    </div>
                    {stage.goal && (
                      <p className={c("stageGoal")}>{stage.goal}</p>
                    )}
                    {stage.note && (
                      <div className={c("stageNote")}>
                        <Info size={13} />
                        <span>{stage.note}</span>
                      </div>
                    )}
                  </div>

                  <span className={c("stageCounter")}>
                    {stageDone} / {fullStage.items.length} hoàn thành
                  </span>
                </div>

                <div className={c("cardsGrid")}>
                  {stage.items.map((item) => {
                    const isDone = completedStts.includes(item.stt);
                    const isNext = !isDone && item.stt === nextRecommendedStt;

                    return (
                      <button
                        key={item.stt}
                        type="button"
                        onClick={() => {
                          const col = collectionsByStt[item.stt];
                          if (col && col.lessons && col.lessons.length > 0) {
                            navigate(`/grammar/${item.stt}`);
                          } else {
                            setSelectedCard({ item, stage });
                          }
                        }}
                        className={c("collectionCard", {
                          collectionCardNext: isNext,
                          collectionCardDone: isDone,
                        })}
                      >
                        <div className={c("cardTop")}>
                          <span className={c("cardIndex")}>{item.stt}</span>
                          <div className={c("cardBadges")}>
                            {isNext && (
                              <span className={c("nextPill")}>Gợi ý tiếp</span>
                            )}
                            {collectionsByStt[item.stt]?.lessons?.length > 1 && (
                              <span className={c("levelPill")}>
                                {collectionsByStt[item.stt].lessons.length} thẻ học
                              </span>
                            )}
                            <span className={c("levelPill")}>{stage.level}</span>
                          </div>
                        </div>

                        <div className={c("cardBody")}>
                          <h3 className={c("cardTitle")}>
                            {item.en} – {item.vi}
                          </h3>
                          {item.scope && (
                            <p className={c("cardScope")}>{item.scope}</p>
                          )}
                        </div>

                        <div className={c("cardFooter")}>
                          <span
                            className={c("statusText", { statusDone: isDone })}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 size={14} />
                                Đã hoàn thành
                              </>
                            ) : (
                              <>
                                <Circle size={13} />
                                Sẵn sàng học
                              </>
                            )}
                          </span>
                          <ArrowRight size={15} className={c("cardArrow")} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Card Preview Modal */}
      {selectedCard && (
        <div
          className={c("modalBackdrop")}
          onClick={() => setSelectedCard(null)}
        >
          <div
            className={c("modalCard")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={c("modalHeader")}>
              <div>
                <span
                  className={c("stageTag")}
                  style={{
                    color: selectedCard.stage.accent,
                    backgroundColor: selectedCard.stage.accentSoft,
                  }}
                >
                  #{selectedCard.item.stt} • {selectedCard.stage.level}
                </span>
                <h3 className={c("modalTitle")}>{selectedCard.item.vi}</h3>
                <div className={c("modalEn")}>{selectedCard.item.en}</div>
              </div>
              <button
                type="button"
                className={c("modalCloseBtn")}
                onClick={() => setSelectedCard(null)}
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            <div className={c("modalMeta")}>
              <div>
                <strong>Giai đoạn:</strong> {selectedCard.stage.stageLabel} –{" "}
                {selectedCard.stage.title} ({selectedCard.stage.enTitle})
              </div>
              {selectedCard.item.scope && (
                <div>
                  <strong>Phạm vi kiến thức:</strong> {selectedCard.item.scope}
                </div>
              )}
              <div>
                <strong>Trạng thái:</strong>{" "}
                {completedStts.includes(selectedCard.item.stt)
                  ? "Đã hoàn thành"
                  : "Sẵn sàng học"}
              </div>
            </div>

            <div className={c("modalNote")}>
              Nội dung lý thuyết và bài tập chi tiết cho bộ sưu tập này đang được
              xây dựng và sẽ sớm được cập nhật.
            </div>

            <div className={c("modalActions")}>
              <button
                type="button"
                className={c("btnPrimary")}
                onClick={() => {
                  toggleCompleted(selectedCard.item.stt);
                  setSelectedCard(null);
                }}
              >
                {completedStts.includes(selectedCard.item.stt)
                  ? "Bỏ đánh dấu hoàn thành"
                  : "Đánh dấu đã hoàn thành"}
              </button>
              <button
                type="button"
                className={c("btnSecondary")}
                onClick={() => setSelectedCard(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GrammarRoadmap;
