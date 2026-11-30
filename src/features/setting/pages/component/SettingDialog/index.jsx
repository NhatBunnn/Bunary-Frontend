import { forwardRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose, faUpload } from "@fortawesome/free-solid-svg-icons";
import classNames from "classnames/bind";
import styles from "./SettingDialog.module.css";
import Button from "../../../../../components/Button/Button";
import ValidateInput from "../../../../../components/ValidateInput";
import useSettingDialog from "../../../../../hooks/useSettingDialog";
import { Image, Images } from "../../../../../assets/images";
import { useUser } from "@/context/UserProvider/UserProvider";

const c = classNames.bind(styles);

const FLASHCARD_LABELS = [
  { key: "term", label: "Từ vựng" },
  { key: "ipa", label: "Phiên âm IPA" },
  { key: "meaning", label: "Nghĩa tiếng Việt" },
  { key: "partOfSpeech", label: "Từ loại" },
  { key: "thumbnail", label: "Hình ảnh minh họa" },
];

const SettingDialog = forwardRef(
  ({ onClose, field, initialValue, flashcardSettings, onFlashcardSaved }, ref) => {
    const { user } = useUser();
    const {
      meta,
      value,
      setValue,
      lastName,
      setLastName,
      firstName,
      setFirstName,
      avatarPreview,
      handleSelectAvatar,
      fcState,
      toggleFlashcardField,
      otpStep,
      otp,
      setOtp,
      newPassword,
      setNewPassword,
      confirmPassword,
      setConfirmPassword,
      handleSendOtp,
      handleSaveInfo,
      loading,
      error,
    } = useSettingDialog({
      field,
      initialValue,
      flashcardSettings,
      onSuccess: onFlashcardSaved,
      onClose,
    });

    const isReadOnlyNotice = field === "deleteAccount";

    return (
      <div
        className={c("settingDialog")}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={c("header")}>
          <div>
            <h3 className={c("title")}>{meta.title}</h3>
            {meta.desc && <p className={c("desc")}>{meta.desc}</p>}
          </div>
          <button
            type="button"
            className={c("close-btn")}
            onClick={onClose}
            aria-label="Đóng"
          >
            <FontAwesomeIcon icon={faClose} />
          </button>
        </div>

        <form onSubmit={handleSaveInfo} className={c("body")}>
          {field === "avatar" && (
            <div className={c("avatarPicker")}>
              <Image
                src={avatarPreview || user?.avatar || Images.avatar}
                isCircled={true}
                size="128px"
              />
              <label className={c("uploadLabel")}>
                <FontAwesomeIcon icon={faUpload} />
                <span>Chọn ảnh từ thiết bị</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => handleSelectAvatar(e.target.files?.[0])}
                />
              </label>
            </div>
          )}

          {field === "fullName" && (
            <div className={c("twoCols")}>
              <ValidateInput
                label="Họ và tên đệm"
                value={lastName}
                onChange={setLastName}
                placeholder="Ví dụ: Nguyễn Minh"
              />
              <ValidateInput
                label="Tên"
                value={firstName}
                onChange={setFirstName}
                placeholder="Ví dụ: Nhật"
              />
            </div>
          )}

          {field === "bio" && (
            <div className={c("fieldGroup")}>
              <label className={c("fieldLabel")}>Tiểu sử</label>
              <textarea
                rows={3}
                className={c("textarea")}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Giới thiệu ngắn về bạn..."
                maxLength={250}
              />
            </div>
          )}

          {field === "dateOfBirth" && (
            <ValidateInput
              label="Ngày sinh"
              type="date"
              value={value}
              onChange={setValue}
            />
          )}

          {field === "gender" && (
            <div className={c("fieldGroup")}>
              <label className={c("fieldLabel")}>Giới tính</label>
              <select
                className={c("select")}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              >
                <option value="">-- Chọn giới tính --</option>
                <option value="MALE">Nam</option>
                <option value="FEMALE">Nữ</option>
                <option value="OTHER">Khác</option>
              </select>
            </div>
          )}

          {field === "address" && (
            <ValidateInput
              label="Địa chỉ"
              value={value}
              onChange={setValue}
              placeholder="Nhập tỉnh/thành phố hoặc địa chỉ..."
            />
          )}

          {field === "flashcard" && (
            <div className={c("flashcardGrid")}>
              {[
                { side: "front", label: "Mặt trước" },
                { side: "back", label: "Mặt sau" },
              ].map(({ side, label }) => (
                <div key={side} className={c("fcCard")}>
                  <div className={c("fcCardTitle")}>{label}</div>
                  {FLASHCARD_LABELS.map(({ key, label: itemLabel }) => (
                    <label key={key} className={c("fcCheckRow")}>
                      <span>{itemLabel}</span>
                      <input
                        type="checkbox"
                        checked={!!fcState?.[side]?.[key]}
                        onChange={() => toggleFlashcardField(side, key)}
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>
          )}

          {field === "password" && (
            <div className={c("passwordBox")}>
              <div className={c("emailHint")}>
                Email nhận mã OTP: <strong>{user?.email}</strong>
              </div>
              {otpStep === 2 && (
                <>
                  <ValidateInput
                    label="Mã OTP"
                    value={otp}
                    onChange={setOtp}
                    placeholder="Nhập mã OTP từ email"
                  />
                  <ValidateInput
                    label="Mật khẩu mới"
                    type="password"
                    value={newPassword}
                    onChange={setNewPassword}
                    placeholder="Tối thiểu 6 ký tự"
                  />
                  <ValidateInput
                    label="Xác nhận mật khẩu mới"
                    type="password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    placeholder="Nhập lại mật khẩu mới"
                  />
                  <button
                    type="button"
                    className={c("resendBtn")}
                    onClick={handleSendOtp}
                    disabled={loading}
                  >
                    Gửi lại mã OTP
                  </button>
                </>
              )}
            </div>
          )}

          {field === "deleteAccount" && (
            <div className={c("dangerBox")}>
              Tính năng tự xóa tài khoản trực tiếp hiện đang được bảo trì để tránh mất
              dữ liệu ngoài ý muốn. Nếu bạn muốn xóa tài khoản{" "}
              <strong>{user?.email}</strong>, vui lòng liên hệ quản trị viên Bunary để
              được hỗ trợ xử lý.
            </div>
          )}

          {error && <div className={c("errorMsg")}>{error}</div>}

          <div className={c("footer")}>
            <button type="button" className={c("cancelBtn")} onClick={onClose}>
              {isReadOnlyNotice ? "Đóng" : "Hủy"}
            </button>
            {!isReadOnlyNotice && (
              <Button
                type="submit"
                label={
                  field === "password" && otpStep === 1
                    ? "Gửi mã OTP"
                    : "Lưu thay đổi"
                }
                isLoading={loading}
              />
            )}
          </div>
        </form>
      </div>
    );
  }
);

export default SettingDialog;
