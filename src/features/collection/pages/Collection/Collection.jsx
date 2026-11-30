import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFolder,
  faFolderOpen,
  faLayerGroup,
  faLinkSlash,
  faSearch,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import TitleSection from "@/components/TitleSection";
import Button from "@/components/Button/Button";
import Loading from "@/components/Loading/Loading";
import WordSet from "@/components/WordSet";
import { ConfirmDialog } from "@/components/index";
import { CreateCollectContext } from "@/context/CreateCollectionProvider";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";
import useMyCollectionList from "@/features/collection/hooks/useMyCollectionList";
import useCollection from "@/features/collection/hooks/useCollection";
import { bindClass } from "@/utils/classnames";
import styles from "./Collection.module.css";

const c = bindClass(styles);

function Collection() {
  const { openCreateCollect, handleToggleCreateCollect } =
    useContext(CreateCollectContext);
  const { loading, myCollectionList, setMyCollectionList, fetchCollections } =
    useMyCollectionList();
  const { deleteCollection } = useCollection();
  const { fetcher } = useFetcher();
  const { showNotification, te } = useAppBase();

  const [selectedId, setSelectedId] = useState(null);
  const [collectionQuery, setCollectionQuery] = useState("");
  const [wordSetQuery, setWordSetQuery] = useState("");
  const [wordSets, setWordSets] = useState([]);
  const [loadingWordSets, setLoadingWordSets] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const prevCreateOpenRef = useRef(openCreateCollect);

  // Refetch collections when CreateCollection modal closes after being open
  useEffect(() => {
    if (prevCreateOpenRef.current && !openCreateCollect) {
      fetchCollections();
    }
    prevCreateOpenRef.current = openCreateCollect;
  }, [openCreateCollect, fetchCollections]);

  // Auto-select the first collection when list loads or current selection is removed
  useEffect(() => {
    if (myCollectionList.length === 0) {
      setSelectedId(null);
      setWordSets([]);
      return;
    }
    const stillExists = myCollectionList.some((item) => item.id === selectedId);
    if (!stillExists) {
      setSelectedId(myCollectionList[0].id);
    }
  }, [myCollectionList, selectedId]);

  const fetchWordSetsInCollection = useCallback(
    async (collectionId) => {
      if (!collectionId) return;
      setLoadingWordSets(true);
      try {
        const res = await fetcher({
          url: `/api/v1/collections/${collectionId}/wordsets`,
          method: "POST",
        });
        setWordSets(res.data || []);
      } catch (e) {
        showNotification(te(e.errorCode), "error");
        setWordSets([]);
      } finally {
        setLoadingWordSets(false);
      }
    },
    [fetcher, showNotification, te]
  );

  useEffect(() => {
    if (selectedId) {
      setWordSetQuery("");
      fetchWordSetsInCollection(selectedId);
    }
  }, [selectedId, fetchWordSetsInCollection]);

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

  const filteredWordSets = useMemo(() => {
    const q = wordSetQuery.trim().toLowerCase();
    if (!q) return wordSets;
    return wordSets.filter((ws) =>
      (ws.title || ws.name || "").toLowerCase().includes(q)
    );
  }, [wordSets, wordSetQuery]);

  const handleConfirmDeleteCollection = async () => {
    if (!confirmDeleteId) return;
    const idToDelete = confirmDeleteId;
    setConfirmDeleteId(null);
    await deleteCollection(idToDelete);
    setMyCollectionList((prev) => prev.filter((item) => item.id !== idToDelete));
  };

  const handleRemoveWordSet = async (wordSetId) => {
    if (!selectedId) return;
    try {
      await fetcher({
        url: `/api/v1/collections/${selectedId}/wordsets/${wordSetId}`,
        method: "DELETE",
      });
      setWordSets((prev) => prev.filter((ws) => ws.id !== wordSetId));
      showNotification("Đã gỡ bộ từ vựng khỏi bộ sưu tập", "success");
    } catch (e) {
      showNotification(te(e.errorCode), "error");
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

          {/* Right Panel: WordSets inside Selected Collection */}
          <section className={c("panel")}>
            {!selectedCollection ? (
              <div className={c("emptyState")}>
                <div className={c("emptyIcon")}>
                  <FontAwesomeIcon icon={faFolderOpen} />
                </div>
                <div className={c("emptyTitle")}>Chưa có bộ sưu tập nào</div>
                <div className={c("emptyDesc")}>
                  Hãy tạo bộ sưu tập đầu tiên để lưu trữ và phân loại các WordSet của bạn.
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
                        Đang chứa {wordSets.length} bộ từ vựng
                      </div>
                    </div>
                  </div>

                  <div className={c("rightSearchWrap")}>
                    <div className={c("searchBox")}>
                      <FontAwesomeIcon icon={faSearch} className={c("searchIcon")} />
                      <input
                        type="text"
                        className={c("searchInput")}
                        placeholder="Tìm WordSet trong bộ..."
                        value={wordSetQuery}
                        onChange={(e) => setWordSetQuery(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {loadingWordSets ? (
                  <div style={{ padding: "32px 0" }}>
                    <Loading />
                  </div>
                ) : filteredWordSets.length > 0 ? (
                  <div className={c("wordsetList")}>
                    {filteredWordSets.map((ws) => (
                      <div key={ws.id} className={c("wordsetItem")}>
                        <div className={c("wordsetCardWrap")}>
                          <WordSet wordSet={ws} />
                        </div>
                        <button
                          type="button"
                          className={c("removeWsBtn")}
                          title="Gỡ khỏi bộ sưu tập"
                          onClick={() => handleRemoveWordSet(ws.id)}
                        >
                          <FontAwesomeIcon icon={faLinkSlash} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={c("emptyState")}>
                    <div className={c("emptyIcon")}>
                      <FontAwesomeIcon icon={faLayerGroup} />
                    </div>
                    <div className={c("emptyTitle")}>
                      {wordSetQuery
                        ? "Không tìm thấy WordSet phù hợp"
                        : "Bộ sưu tập này đang trống"}
                    </div>
                    <div className={c("emptyDesc")} style={{ marginBottom: 0 }}>
                      {wordSetQuery
                        ? "Thử tìm kiếm với từ khóa khác."
                        : "Bạn có thể thêm WordSet vào bộ sưu tập này từ trang danh sách WordSet."}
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
