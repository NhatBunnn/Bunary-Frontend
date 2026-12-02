import { Image, Images } from "@/assets/images";
import styles from "./MessageItem.module.css";
import classNames from "classnames/bind";

const c = classNames.bind(styles);

function MessageItem({
  content,
  isMe,
  src,
  showAvatar = true,
  senderName,
  showSenderName = false,
  type = "TEXT",
}) {
  if (type === "SYSTEM") {
    return (
      <div className={c("systemMessage")}>
        <span>{content}</span>
      </div>
    );
  }

  return (
    <div className={c("messageWrapper", isMe ? "isMe" : "")}>
      {showSenderName && !isMe && senderName && (
        <div className={c("senderName")}>{senderName}</div>
      )}
      <div
        className={c(
          "messageItem",
          "d-flex",
          "align-items-center",
          isMe ? "justify-content-end" : ""
        )}
      >
        {!isMe && (
          <Image
            src={src}
            fallback={Images.avatar}
            size="30px"
            isCircled={true}
            className={c("avatar", "me-2", showAvatar ? "" : "invisible")}
          />
        )}
        <div className={c("message", { myMessage: isMe })}>{content}</div>
      </div>
    </div>
  );
}

export default MessageItem;
