import TitleSection from "@/components/TitleSection";
import styles from "./AddToCollection.module.css";
import { bindClass } from "@/utils/classnames";
import Button from "@/components/Button/Button";
import { useContext, useEffect, useMemo, useRef } from "react";
import CollectionPreview from "@/features/collection/components/CollectionPreview/CollectionPreview";
import { CreateCollectContext } from "@/context/CreateCollectionProvider";
import { AddToCollectionContext } from "@/context/UIContext/AddToCollectionProvider";
import useAddToCollection from "@/features/wordsets/pages/WordSetPage/dialogs/AddToCollection/useAddToCollection";
import useMyCollectionList from "@/features/collection/hooks/useMyCollectionList";

const c = bindClass(styles);

const TYPE_LABELS = {
  WORDSET: "WordSet",
  WORDSET_TOPIC: "Topic · Từ vựng",
  TYPING_TOPIC: "Topic · Luyện gõ",
  TYPING_LESSON: "Bài luyện gõ",
  GRAMMAR_COLLECTION: "Chủ điểm Ngữ pháp",
  GRAMMAR_LESSON: "Bài Ngữ pháp",
};

function AddToCollection({ isOpen, onCancel, wordSet }) {
  const { handleToggleCreateCollect } = useContext(CreateCollectContext);
  const addCtx = useContext(AddToCollectionContext);
  const { myCollectionList } = useMyCollectionList();
  const {
    handleAddToCollection,
    handleRemoveFromCollection,
    loadMembership,
    memberCollectionIds,
  } = useAddToCollection();
  const addToCollectionRef = useRef();

  const effectiveOpen = isOpen !== undefined ? isOpen : Boolean(addCtx?.openDialog);
  const effectiveOnCancel = useMemo(
    () => onCancel || addCtx?.closeAddToCollection || (() => {}),
    [onCancel, addCtx]
  );

  const effectiveTarget = useMemo(() => {
    if (wordSet?.id) {
      return {
        itemType: "WORDSET",
        itemId: wordSet.id,
        title: wordSet.title,
      };
    }
    if (addCtx?.targetItem?.itemId) {
      return addCtx.targetItem;
    }
    if (addCtx?.wordSet?.id) {
      return {
        itemType: "WORDSET",
        itemId: addCtx.wordSet.id,
        title: addCtx.wordSet.title,
      };
    }
    return null;
  }, [wordSet, addCtx?.targetItem, addCtx?.wordSet]);

  useEffect(() => {
    if (effectiveOpen && effectiveTarget?.itemType && effectiveTarget?.itemId) {
      loadMembership(effectiveTarget.itemType, effectiveTarget.itemId);
    }
  }, [effectiveOpen, effectiveTarget?.itemType, effectiveTarget?.itemId, loadMembership]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        addToCollectionRef.current &&
        addToCollectionRef.current === e.target
      ) {
        effectiveOnCancel();
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [effectiveOnCancel]);

  if (!effectiveOpen || !effectiveTarget) return null;

  const typeLabel = TYPE_LABELS[effectiveTarget.itemType] || effectiveTarget.itemType;

  return (
    <div className={c("addToCollection")} ref={addToCollectionRef}>
      <div className={c("dialog", "p-3")}>
        <TitleSection title="Lưu vào bộ sưu tập" />
        {effectiveTarget.title && (
          <div className="mb-2 text-muted small">
            <span className="badge bg-light text-dark border me-2">{typeLabel}</span>
            <span className="fw-semibold text-dark">{effectiveTarget.title}</span>
          </div>
        )}
        <Button
          label="Tạo bộ sưu tập mới"
          onClick={() => {
            handleToggleCreateCollect(true);
            effectiveOnCancel();
          }}
        />
        <hr />
        <div className={c("collectionList")}>
          {myCollectionList.length > 0 ? (
            myCollectionList.map((d) => {
              const isAdded =
                memberCollectionIds.includes(d.id) ||
                Boolean(wordSet?.myCollectionList?.some((col) => col.id === d.id));
              return (
                <CollectionPreview
                  isHover={true}
                  navigate={false}
                  key={d.id}
                  name={d.name}
                  collectionId={d.id}
                  onClick={() => {
                    if (isAdded) {
                      handleRemoveFromCollection(d.id, {
                        itemType: effectiveTarget.itemType,
                        itemId: effectiveTarget.itemId,
                      });
                    } else {
                      handleAddToCollection(d.id, {
                        itemType: effectiveTarget.itemType,
                        itemId: effectiveTarget.itemId,
                      });
                    }
                  }}
                  isActive={isAdded}
                />
              );
            })
          ) : (
            <div className="text-center text-muted py-3 small">
              Bạn chưa có bộ sưu tập nào. Hãy tạo mới!
            </div>
          )}
        </div>
        <hr />
        <div className={c("d-flex", "gap-2")}>
          <Button label="Đóng" onClick={() => effectiveOnCancel()} />
        </div>
      </div>
    </div>
  );
}

export default AddToCollection;
