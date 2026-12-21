import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFolder,
  faFolderOpen,
  faLayerGroup,
  faSearch,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import TitleSection from "@/components/TitleSection";
import Button from "@/components/Button/Button";
import Loading from "@/components/Loading/Loading";
import { ConfirmDialog } from "@/components/index";
import { CreateCollectContext } from "@/context/CreateCollectionProvider";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";
import useMyCollectionList from "@/features/collection/hooks/useMyCollectionList";
import useCollection from "@/features/collection/hooks/useCollection";
import {
  getCollectionItems,
  removeCollectionItem,
} from "@/features/collection/api/collectionApi";
import CollectionItemCard, {
  COLLECTION_FILTER_TABS,
} from "@/features/collection/components/CollectionItemCard/CollectionItemCard";
import { bindClass } from "@/utils/classnames";
import styles from "./Collection.module.css";

const c = bindClass(styles);

function Collection() {
  const navigate = useNavigate();
  const { openCreateCollect, handleToggleCreateCollect } =
    useContext(CreateCollectContext);
  const { loading, myCollectionList, setMyCollectionList, fetchCollections } =
    useMyCollectionList();
  const { deleteCollection } = useCollection();
  const { fetcher } = useFetcher();
  const { showNotification, te } = useAppBase();

  const [selectedId, setSelectedId] = useState(null);
  const [collectionQuery, setCollectionQuery] = useState("");
  const [itemQuery, setItemQuery] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const prevCreateOpenRef = useRef(openCreateCollect);

  useEffect(() => {
    if (prevCreateOpenRef.current && !openCreateCollect) {
      fetchCollections();
    }
    prevCreateOpenRef.current = openCreateCollect;
  }, [openCreateCollect, fetchCollections]);

  useEffect(() => {
    if (myCollectionList.length === 0) {
      setSelectedId(null);
      setItems([]);
      return;
    }
    const stillExists = myCollectionList.some((item) => item.id === selectedId);
    if (!stillExists) {
      setSelectedId(myCollectionList[0].id);
    }
  }, [myCollectionList, selectedId]);

  const fetchItemsInCollection = useCallback(
    async (collectionId) => {
      if (!collectionId) return;
      setLoadingItems(true);
      try {
        const res = await getCollectionItems(fetcher, collectionId, {
          page: 0,
          size: 100,
        });
        setItems(Array.isArray(res?.data) ? res.data : []);
      } catch (e) {
        showNotification(te(e.errorCode) || "Không thể tải danh sách mục", "error");
        setItems([]);
      } finally {
        setLoadingItems(false);
      }
    },
    [fetcher, showNotification, te]
  );

  useEffect(() => {
    if (selectedId) {
      setItemQuery("");
      setActiveTab("ALL");
      fetchItemsInCollection(selectedId);
    }
  }, [selectedId, fetchItemsInCollection]);

  const filteredCollections = useMemo(() => {
    const q = collectionQuery.trim().toLowerCase();
    if (!q) return myCollectionList;
    return myCollectionList.filter((item) =>
      (item.name || "").toLowerCase().includes(q)
    );
  }, [myCollectionList, collectionQuery]);

  const selectedCollection = useMemo(
    () => myCollectionList.find((item) => item.id === selectedId) || null,
    [myCollectionList, selectedId]
  );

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
    const byType =
      !tab || !tab.types
        ? items
        : items.filter((it) => tab.types.includes(it.itemType));

    const q = itemQuery.trim().toLowerCase();
    if (!q) return byType;
    return byType.filter(
      (it) =>
        (it.title || "").toLowerCase().includes(q) ||
        (it.subtitle || "").toLowerCase().includes(q)
    );
  }, [items, activeTab, itemQuery]);

  const handleConfirmDeleteCollection = async () => {
    if (!confirmDeleteId) return;
    const idToDelete = confirmDeleteId;
    setConfirmDeleteId(null);
    await deleteCollection(idToDelete);
    setMyCollectionList((prev) => prev.filter((item) => item.id !== idToDelete));
  };

  const handleRemoveItem = async (collectionItemId) => {
    if (!selectedId) return;
    try {
      await removeCollectionItem(fetcher, selectedId, collectionItemId);
      setItems((prev) => prev.filter((item) => item.id !== collectionItemId));
      showNotification("Đã gỡ khỏi bộ sưu tập", "success");
    } catch (e) {
      showNotification(te(e.errorCode) || "Không thể gỡ mục này", "error");
    }
  };

  return (
    <div className={c("collection")}>
      <TitleSection title="Bộ sưu tập của tôi" onTop={true}>
        <Button
          label="Thêm bộ sưu tập"
          onClick={() => handleToggleCreateCollect(true)}
        />
      </TitleSection>

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteId)}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={handleConfirmDeleteCollection}
      />

      {loading ? (
        <Loading />
      ) : (
        <div className={c("workspace")}>
          {/* Left Panel: Collection List */}
          <aside className={c("panel")}>
            <div className={c("leftHeader")}>
              <div className={c("leftHeaderTitle")}>
                <span>Danh sách bộ sưu tập</span>
                <span className={c("countBadge")}>{myCollectionList.length}</span>
              </div>
              <div className={c("searchBox")}>
                <FontAwesomeIcon icon={faSearch} className={c("searchIcon")} />
                <input
                  type="text"
                  className={c("searchInput")}
                  placeholder="Tìm bộ sưu tập..."
                  value={collectionQuery}
                  onChange={(e) => setCollectionQuery(e.target.value)}
                />
              </div>
            </div>

            <div className={c("collectionList")}>
              {filteredCollections.length > 0 ? (
                filteredCollections.map((col) => (
                  <div
                    key={col.id}
                    className={c(
                      "collectionItem",
                      col.id === selectedId ? "active" : ""
                    )}
                    onClick={() => setSelectedId(col.id)}
                  >
                    <div className={c("colIcon")}>
                      <FontAwesomeIcon icon={faFolder} />
                    </div>
                    <div className={c("colName")} title={col.name}>
                      {col.name}
                    </div>
                    <button
                      type="button"
                      className={c("iconBtn")}
                      title="Xóa bộ sưu tập"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(col.id);
                      }}
                    >
                      <FontAwesomeIcon icon={faTrash} size="sm" />
                    </button>
                  </div>
                ))
              ) : (
                <div className={c("emptyState")} style={{ padding: "28px 12px" }}>
                  <p className={c("emptyDesc")} style={{ marginBottom: 0 }}>
                    {collectionQuery
                      ? "Không tìm thấy bộ sưu tập phù hợp."
                      : "Chưa có bộ sưu tập nào."}
                  </p>
                </div>
              )}
            </div>
          </aside>

          {/* Right Panel: Items inside Selected Collection */}
          <section className={c("panel")}>
            {!selectedCollection ? (
              <div className={c("emptyState")}>
                <div className={c("emptyIcon")}>
                  <FontAwesomeIcon icon={faFolderOpen} />
                </div>
                <div className={c("emptyTitle")}>Chưa có bộ sưu tập nào</div>
                <div className={c("emptyDesc")}>
                  Hãy tạo bộ sưu tập đầu tiên để lưu trữ WordSet, Topic, Ngữ pháp hoặc Luyện gõ của bạn.
                </div>
                <Button
                  label="Tạo bộ sưu tập"
                  onClick={() => handleToggleCreateCollect(true)}
                />
              </div>
            ) : (
              <>
                <div className={c("rightHeader")}>
                  <div className={c("rightTitleWrap")}>
                    <div className={c("rightIcon")}>
                      <FontAwesomeIcon icon={faFolderOpen} />
                    </div>
                    <div>
                      <h2 className={c("rightTitle")}>{selectedCollection.name}</h2>
                      <div className={c("rightSubtitle")}>
                        Đang chứa {items.length} mục đã lưu
                      </div>
                    </div>
                  </div>

                  <div className={c("rightSearchWrap")}>
                    <div className={c("searchBox")}>
                      <FontAwesomeIcon icon={faSearch} className={c("searchIcon")} />
                      <input
                        type="text"
                        className={c("searchInput")}
                        placeholder="Tìm nội dung trong bộ..."
                        value={itemQuery}
                        onChange={(e) => setItemQuery(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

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

                {loadingItems ? (
                  <div style={{ padding: "32px 0" }}>
                    <Loading />
                  </div>
                ) : filteredItems.length > 0 ? (
                  <div className="d-flex flex-column gap-3">
                    {filteredItems.map((item) => (
                      <CollectionItemCard
                        key={item.id}
                        item={item}
                        onNavigate={(route) => navigate(route)}
                        onRemove={handleRemoveItem}
                      />
                    ))}
                  </div>
                ) : (
                  <div className={c("emptyState")}>
                    <div className={c("emptyIcon")}>
                      <FontAwesomeIcon icon={faLayerGroup} />
                    </div>
                    <div className={c("emptyTitle")}>
                      {itemQuery || activeTab !== "ALL"
                        ? "Không tìm thấy nội dung phù hợp"
                        : "Bộ sưu tập này đang trống"}
                    </div>
                    <div className={c("emptyDesc")} style={{ marginBottom: 0 }}>
                      {itemQuery || activeTab !== "ALL"
                        ? "Thử tìm kiếm với từ khóa hoặc bộ lọc khác."
                        : "Bạn có thể lưu WordSet, Topic, Ngữ pháp hoặc bài Luyện gõ vào bộ sưu tập này."}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default Collection;
