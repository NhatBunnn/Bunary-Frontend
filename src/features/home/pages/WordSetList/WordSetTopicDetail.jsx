import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Folder, Globe, Lock, Plus, Star, X } from "lucide-react";
import { useFetcher } from "@api/fetcher";
import { useMyWordSetList } from "@/features/wordsets/hooks";
import { WordSet } from "@/features/wordsets/components";
import { SaveToCollectionButton } from "@/features/collection/components";
import styles from "./WordSetList.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

function WordSetTopicDetail() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const { fetcher } = useFetcher();
  const { myWordSetList } = useMyWordSetList();

  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcher({
        url: `/api/v1/wordset-topics/${topicId}`,
        method: "GET",
      });
      setTopic(res?.data || null);
    } catch {
      setTopic(null);
    } finally {
      setLoading(false);
    }
  }, [fetcher, topicId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleAttachWordSet = async (wordSetId) => {
    try {
      await fetcher({
        url: `/api/v1/wordset-topics/${topicId}/wordsets/${wordSetId}`,
        method: "POST",
      });
      setPickerOpen(false);
      await loadDetail();
    } catch {
      // Ignore
    }
  };

  if (loading) {
    return (
      <div className={c("wordSetList")}>
        <div className={c("emptyBox")}>Đang tải chủ đề...</div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className={c("wordSetList")}>
        <div className={c("emptyBox")}>
          Không tìm thấy Topic hoặc bạn không có quyền xem.
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className={c("secondaryBtn")}
              onClick={() => navigate("/wordsets")}
            >
              <ArrowLeft size={15} /> Quay lại Bộ từ vựng
            </button>
          </div>
        </div>
      </div>
    );
  }

  const wordSets = topic.wordSets || [];
  const existingIds = new Set(wordSets.map((w) => w.id));
  const attachableSets = myWordSetList.filter((w) => !existingIds.has(w.id));

  return (
    <div className={c("wordSetList")}>
      <div className={c("sectionHeaderRow")}>
        <button
          type="button"
          className={c("secondaryBtn")}
          onClick={() => navigate("/wordsets")}
        >
          <ArrowLeft size={15} /> Tất cả bộ từ vựng
        </button>

        {Number.isFinite(Number(topic.id)) && (
          <SaveToCollectionButton
            itemType="WORDSET_TOPIC"
            itemId={Number(topic.id)}
            title={topic.title}
            className={c("secondaryBtn")}
          />
        )}
        {topic.isOwner && (
          <button
            type="button"
            className={c("createBtn")}
            onClick={() => setPickerOpen(true)}
          >
            <Plus size={15} /> Thêm bộ từ vào Topic
          </button>
        )}
      </div>

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: 22,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
          <span className={c(topic.visibility === "SYSTEM" ? "kindTagSystemFolder" : "kindTagFolder")}>
            <Folder size={12} />
            Thư mục · {wordSets.length} bộ từ
          </span>
          {topic.ratingCount > 0 && (
            <span className={c("ratingSummaryPill")}>
              <Star size={12} fill="#f59e0b" color="#f59e0b" />
              <strong>{Number(topic.ratingAvg || 0).toFixed(1)}</strong>
              <span>({topic.ratingCount} đánh giá)</span>
            </span>
          )}
          {topic.visibility === "PUBLIC" && (
            <span className={c("visBadgePublicInline")}>
              <Globe size={11} /> Public
            </span>
          )}
          {topic.visibility === "PRIVATE" && (
            <span className={c("visBadgePrivateInline")}>
              <Lock size={11} /> Private
            </span>
          )}
        </div>

        <h1 className={c("sectionTitle")} style={{ fontSize: 22 }}>
          {topic.title}
        </h1>
        {topic.description && (
          <p className={c("sectionSubtitle")} style={{ marginTop: 6 }}>
            {topic.description}
          </p>
        )}
        <div style={{ marginTop: 10, fontSize: 13, color: "#475569" }}>
          Tác giả: <strong>{topic.authorName || "Bunary"}</strong>
        </div>
      </div>

      {wordSets.length === 0 ? (
        <div className={c("emptyBox")}>
          Thư mục này chưa có bộ từ vựng nào.
        </div>
      ) : (
        <div className={c("grid")}>
          {wordSets.map((d, i) => (
            <div className={c("gridItem")} key={d.id || i}>
              <WordSet wordSet={d} index={i} size="large" author={d.author} />
            </div>
          ))}
        </div>
      )}

      {pickerOpen && (
        <div className={c("modalOverlay")} onClick={() => setPickerOpen(false)}>
          <div className={c("modalCard")} onClick={(e) => e.stopPropagation()}>
            <div className={c("modalHeader")}>
              <div>
                <h3 className={c("modalTitle")}>Chọn bộ từ để thêm vào Topic</h3>
                <p className={c("modalSub")}>
                  Chọn một bộ từ vựng của bạn để đưa vào thư mục này.
                </p>
              </div>
              <button
                type="button"
                className={c("modalCloseBtn")}
                onClick={() => setPickerOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {attachableSets.length === 0 ? (
              <div className={c("emptyBox")}>
                Bạn chưa có bộ từ nào khác để thêm. Hãy tạo bộ từ mới trước nhé!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto" }}>
                {attachableSets.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    className={c("secondaryBtn")}
                    style={{ justifyContent: "space-between", width: "100%" }}
                    onClick={() => handleAttachWordSet(ws.id)}
                  >
                    <span>{ws.title}</span>
                    <Plus size={14} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default WordSetTopicDetail;
