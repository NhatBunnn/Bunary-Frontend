import { useContext } from "react";
import { Bookmark } from "lucide-react";
import { AddToCollectionContext } from "@/context/UIContext/AddToCollectionProvider";

function SaveToCollectionButton({
  itemType,
  itemId,
  title,
  label = "Lưu vào bộ sưu tập",
  className = "",
  compact = false,
}) {
  const ctx = useContext(AddToCollectionContext);

  if (!itemType || !itemId || !ctx?.openAddToCollection) return null;

  return (
    <button
      type="button"
      className={
        className ||
        "btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
      }
      title={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        ctx.openAddToCollection({ itemType, itemId, title });
      }}
    >
      <Bookmark size={15} />
      {!compact && <span>{label}</span>}
    </button>
  );
}

export default SaveToCollectionButton;
