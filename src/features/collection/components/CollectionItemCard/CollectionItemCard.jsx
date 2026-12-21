import {
  BookOpen,
  Folder,
  GraduationCap,
  Keyboard,
  Lock,
  Trash2,
} from "lucide-react";

export const COLLECTION_FILTER_TABS = [
  { key: "ALL", label: "Tất cả", types: null },
  {
    key: "TOPIC",
    label: "Chủ đề (Topic)",
    types: ["WORDSET_TOPIC", "TYPING_TOPIC"],
  },
  { key: "WORDSET", label: "Từ vựng (WordSet)", types: ["WORDSET"] },
  {
    key: "GRAMMAR",
    label: "Ngữ pháp",
    types: ["GRAMMAR_COLLECTION", "GRAMMAR_LESSON"],
  },
  { key: "TYPING", label: "Luyện gõ", types: ["TYPING_LESSON"] },
];

export const COLLECTION_TYPE_META = {
  WORDSET: {
    label: "WordSet",
    Icon: BookOpen,
    badgeClass: "bg-primary-subtle text-primary",
  },
  WORDSET_TOPIC: {
    label: "Topic · Từ vựng",
    Icon: Folder,
    badgeClass: "bg-info-subtle text-info-emphasis",
  },
  TYPING_TOPIC: {
    label: "Topic · Luyện gõ",
    Icon: Folder,
    badgeClass: "bg-warning-subtle text-warning-emphasis",
  },
  TYPING_LESSON: {
    label: "Bài luyện gõ",
    Icon: Keyboard,
    badgeClass: "bg-warning-subtle text-warning-emphasis",
  },
  GRAMMAR_COLLECTION: {
    label: "Chủ điểm Ngữ pháp",
    Icon: GraduationCap,
    badgeClass: "bg-success-subtle text-success",
  },
  GRAMMAR_LESSON: {
    label: "Bài Ngữ pháp",
    Icon: GraduationCap,
    badgeClass: "bg-success-subtle text-success",
  },
};

function CollectionItemCard({ item, onNavigate, onRemove }) {
  const typeInfo = COLLECTION_TYPE_META[item.itemType] || {
    label: item.itemType,
    Icon: BookOpen,
    badgeClass: "bg-secondary-subtle text-secondary",
  };
  const IconComp = typeInfo.Icon;
  const isAvailable = item.availability === "AVAILABLE";
  const isPrivate = item.availability === "PRIVATE";
  const isDeleted = item.availability === "DELETED";

  return (
    <div
      role={isAvailable && item.route ? "button" : undefined}
      tabIndex={isAvailable && item.route ? 0 : undefined}
      onClick={() => {
        if (isAvailable && item.route && onNavigate) {
          onNavigate(item.route);
        }
      }}
      onKeyDown={(e) => {
        if (
          isAvailable &&
          item.route &&
          onNavigate &&
          (e.key === "Enter" || e.key === " ")
        ) {
          e.preventDefault();
          onNavigate(item.route);
        }
      }}
      className={`p-3 rounded-3 border bg-white d-flex align-items-start justify-content-between gap-3 ${
        isAvailable ? "shadow-sm" : "opacity-75 bg-light"
      }`}
      style={{
        cursor: isAvailable && item.route ? "pointer" : "default",
      }}
    >
      <div className="d-flex align-items-start gap-3 flex-grow-1 min-w-0">
        <div
          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 bg-light border"
          style={{ width: 44, height: 44 }}
        >
          {isPrivate ? (
            <Lock size={20} className="text-secondary" />
          ) : isDeleted ? (
            <Trash2 size={20} className="text-danger" />
          ) : (
            <IconComp size={20} className="text-primary" />
          )}
        </div>

        <div className="min-w-0 flex-grow-1">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <span className={`badge rounded-pill ${typeInfo.badgeClass}`}>
              {typeInfo.label}
            </span>
            {isAvailable && item.meta?.cefrLevel && (
              <span className="badge bg-light text-dark border">
                {item.meta.cefrLevel}
              </span>
            )}
            {isAvailable && item.meta?.level && (
              <span className="badge bg-light text-dark border">
                {item.meta.level}
              </span>
            )}
            {isAvailable && item.meta?.stt && (
              <span className="badge bg-light text-dark border">
                #{item.meta.stt}
              </span>
            )}
          </div>

          <div
            className={`fw-semibold text-truncate ${
              isAvailable ? "text-dark" : "text-muted"
            }`}
          >
            {item.title || "Nội dung chưa có tiêu đề"}
          </div>

          {isAvailable && item.subtitle && (
            <div className="text-muted small text-truncate mt-1">
              {item.subtitle}
            </div>
          )}

          {isPrivate && (
            <div className="text-warning-emphasis small mt-1 d-flex align-items-center gap-1">
              <Lock size={13} />
              <span>Chủ sở hữu đã ẩn nội dung này</span>
            </div>
          )}

          {isDeleted && (
            <div className="text-danger small mt-1 d-flex align-items-center gap-1">
              <Trash2 size={13} />
              <span>Nội dung này đã bị xóa</span>
            </div>
          )}
        </div>
      </div>

      {onRemove && (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger flex-shrink-0 d-inline-flex align-items-center gap-1"
          title="Xóa khỏi bộ sưu tập"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.id);
          }}
        >
          <Trash2 size={14} />
          {!isAvailable && <span>Xóa khỏi bộ sưu tập</span>}
        </button>
      )}
    </div>
  );
}

export default CollectionItemCard;
