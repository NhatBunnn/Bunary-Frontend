import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import TitleSection from "@/components/TitleSection";
import Loading from "@/components/Loading/Loading";
import { bindClass } from "@/utils/classnames";
import CollectionItemCard, {
  COLLECTION_FILTER_TABS,
} from "@/features/collection/components/CollectionItemCard/CollectionItemCard";
import styles from "./CollectionDetail.module.css";
import useCollectionDetail from "./useCollectionDetail";

const c = bindClass(styles);

function CollectionDetail() {
  const { loading, items, collection, handleRemoveItem } = useCollectionDetail();
  const [activeTab, setActiveTab] = useState("ALL");
  const navigate = useNavigate();

  const tabCounts = useMemo(() => {
    const counts = {};
    for (const tab of COLLECTION_FILTER_TABS) {
      counts[tab.key] = !tab.types
        ? items.length
        : items.filter((it) => tab.types.includes(it.itemType)).length;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const tab = COLLECTION_FILTER_TABS.find((t) => t.key === activeTab);
    if (!tab || !tab.types) return items;
    return items.filter((it) => tab.types.includes(it.itemType));
  }, [items, activeTab]);

  if (loading) return <Loading />;

  return (
    <div className={c("collectionDetail")}>
      <TitleSection
        title={"Bộ sưu tập: " + (collection?.name || "...")}
        onTop={true}
      />

      <div className="d-flex flex-wrap gap-2 mb-3">
        {COLLECTION_FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              className={`btn btn-sm rounded-pill px-3 ${
                isActive ? "btn-primary" : "btn-outline-secondary"
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label} ({tabCounts[tab.key] || 0})
            </button>
          );
        })}
      </div>

      <div className={c("content", "d-flex", "flex-column", "gap-3")}>
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <CollectionItemCard
              key={item.id}
              item={item}
              onNavigate={(route) => navigate(route)}
              onRemove={handleRemoveItem}
            />
          ))
        ) : (
          <div className="text-center py-5 text-muted bg-white rounded-3 border">
            Chưa có nội dung nào trong mục này.
          </div>
        )}
      </div>
    </div>
  );
}

export default CollectionDetail;
