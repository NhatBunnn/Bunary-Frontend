import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import classNames from "classnames/bind";
import styles from "./SettingItem.module.css";
import { Image, Images } from "../../../../../assets/images";
import SettingDialog from "../SettingDialog";
import DialogOverlay from "../../../../../components/wrapper/DialogOverlay";
import { useUser } from "@/context/UserProvider/UserProvider";

const c = classNames.bind(styles);

function SettingItem({
  isAvatar = false,
  label = "",
  value = "",
  rawValue = "",
  field = "",
  badge = "",
  editable = true,
  danger = false,
  actionLabel = "",
  onAction,
  flashcardSettings,
  onFlashcardSaved,
}) {
  const [openDialog, setOpenDialog] = useState(false);
  const { user } = useUser();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!openDialog) return;
    const handleClickOutside = (e) => {
      if (dialogRef.current && !dialogRef.current.contains(e.target)) {
        setOpenDialog(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openDialog]);

  const handleClick = (e) => {
    e.stopPropagation();
    if (onAction) {
      onAction();
      return;
    }
    if (!editable || !field) return;
    setOpenDialog(true);
  };

  const isInteractive = Boolean(onAction || (editable && field));

  return (
    <>
      <div
        onClick={isInteractive ? handleClick : undefined}
        className={c("settingItem", {
          interactive: isInteractive,
          danger,
        })}
      >
        <div className={c("left")}>
          {isAvatar && (
            <Image
              src={user?.avatar || Images.avatar}
              size="44px"
              isCircled={true}
            />
          )}
          <div className={c("meta")}>
            <div className={c("labelRow")}>
              <span className={c("label", { dangerLabel: danger })}>{label}</span>
              {badge && <span className={c("badge")}>{badge}</span>}
            </div>
            {value && <div className={c("value")}>{value}</div>}
          </div>
        </div>

        {isInteractive && (
          <div className={c("right")}>
            {actionLabel && <span className={c("actionText")}>{actionLabel}</span>}
            <FontAwesomeIcon icon={faChevronRight} className={c("chevron")} />
          </div>
        )}
      </div>

      {openDialog && (
        <DialogOverlay>
          <SettingDialog
            ref={dialogRef}
            onClose={() => setOpenDialog(false)}
            field={field}
            initialValue={rawValue}
            flashcardSettings={flashcardSettings}
            onFlashcardSaved={onFlashcardSaved}
          />
        </DialogOverlay>
      )}
    </>
  );
}

export default SettingItem;
