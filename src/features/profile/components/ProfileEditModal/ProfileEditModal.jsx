import { useEffect, useState } from "react";
import DialogWrapper from "@/components/wrapper/DialogWrapper/DialogWrapper";
import Button from "@/components/Button/Button";
import styles from "./ProfileEditModal.module.css";
import classNames from "classnames/bind";
import { Camera, Crop, ImagePlus, Palette, Sparkles, User } from "lucide-react";
import { useFetcher } from "@/api/fetcher";
import { useUser } from "@/context/UserProvider/UserProvider";
import useAppBase from "@/hooks/useAppBase";
import { Images } from "@/assets/images";
import ImageCropModal from "../ImageCropModal/ImageCropModal";

const c = classNames.bind(styles);

function ProfileEditModal({ isOpen, onClose, user, onProfileUpdated }) {
  const { fetcher } = useFetcher();
  const { setUser } = useUser() || {};
  const { showNotification, te } = useAppBase();

  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [cropState, setCropState] = useState({
    open: false,
    field: "avatar",
    src: "",
    fileName: "avatar.webp",
  });
  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    username: user?.username || "",
    bio: user?.profile?.bio || user?.bio || "",
    avatar: user?.avatar || "",
    banner: user?.profile?.banner || user?.banner || "",
  });

  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        fullName: user.fullName || "",
        username: user.username || "",
        bio: user.profile?.bio || user.bio || "",
        avatar: user.avatar || "",
        banner: user.profile?.banner || user.banner || "",
      });
      setAvatarFile(null);
      setBannerFile(null);
      setActiveTab("profile");
    }
  }, [isOpen, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = async (e, field) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type === "image/gif") {
      if (field === "avatar") setAvatarFile(file);
      else if (field === "banner") setBannerFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, [field]: reader.result }));
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCropState({
        open: true,
        field,
        src: reader.result,
        fileName: file.name || (field === "banner" ? "banner.webp" : "avatar.webp"),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = ({ file, previewUrl }) => {
    const targetField = cropState.field || "avatar";
    if (targetField === "banner") {
      setBannerFile(file);
    } else {
      setAvatarFile(file);
    }
    setFormData((prev) => ({
      ...prev,
      [targetField]: previewUrl,
    }));
    setCropState({ open: false, field: "avatar", src: "", fileName: "avatar.webp" });
  };

  const handleSave = async () => {
    if (!user?.id || saving) return;
    setSaving(true);
    try {
      const userForm = new FormData();
      userForm.append("fullName", formData.fullName.trim());
      if (avatarFile) {
        userForm.append("avatarFile", avatarFile);
      }

      const profileForm = new FormData();
      profileForm.append("bio", formData.bio);
      if (bannerFile) {
        profileForm.append("bannerFile", bannerFile);
      }

      const [userRes] = await Promise.all([
        fetcher({
          url: `/api/v1/users/${user.id}`,
          method: "PUT",
          data: userForm,
        }),
        fetcher({
          url: "/api/v1/profiles",
          method: "PUT",
          data: profileForm,
        }),
      ]);

      if (userRes?.data && setUser) {
        setUser((prev) => ({
          ...prev,
          ...userRes.data,
        }));
      }

      showNotification("Cập nhật trang cá nhân thành công", "success");
      onProfileUpdated?.();
      onClose();
    } catch (e) {
      showNotification(te?.(e.errorCode) || e.message || "Cập nhật thất bại", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: user?.fullName || "",
      username: user?.username || "",
      bio: user?.profile?.bio || user?.bio || "",
      avatar: user?.avatar || "",
      banner: user?.profile?.banner || user?.banner || "",
    });
    setAvatarFile(null);
    setBannerFile(null);
    onClose();
  };

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={handleCancel}
      title="Chỉnh sửa trang cá nhân"
      className={c("profileEditModal")}
      contentStyle={{ maxWidth: "620px", width: "92vw", borderRadius: "18px", overflow: "hidden" }}
    >
      <div className={c("modalContent")}>
        {/* Live Mini Preview */}
        <div className={c("previewCard")}>
          <div className={c("previewBanner")}>
            {formData.banner ? (
              <img src={formData.banner} alt="Banner preview" className={c("previewBannerImg")} />
            ) : (
              <div className={c("previewBannerFallback")} />
            )}
            <label htmlFor="bannerInput" className={c("previewBannerEdit")} title="Đổi ảnh bìa">
              <ImagePlus size={14} />
              <span>Đổi ảnh bìa</span>
            </label>
          </div>

          <div className={c("previewBody")}>
            <div className={c("previewAvatarWrap")}>
              <img
                src={formData.avatar || Images.avatar}
                alt="Avatar preview"
                className={c("previewAvatar")}
              />
              <label htmlFor="avatarInput" className={c("previewAvatarEdit")} title="Đổi ảnh đại diện">
                <Camera size={14} />
              </label>
            </div>
            <div className={c("previewInfo")}>
              <div className={c("previewName")}>{formData.fullName || "Bunary User"}</div>
              <div className={c("previewUsername")}>@{formData.username || "username"}</div>
              {formData.bio && <p className={c("previewBio")}>{formData.bio}</p>}
            </div>
          </div>
        </div>

        {/* Segmented Tab Bar */}
        <div className={c("tabNav")}>
          <button
            type="button"
            className={c("tabBtn", { active: activeTab === "profile" })}
            onClick={() => setActiveTab("profile")}
          >
            <User size={16} />
            <span>Thông tin cơ bản</span>
          </button>
          <button
            type="button"
            className={c("tabBtn", { active: activeTab === "appearance" })}
            onClick={() => setActiveTab("appearance")}
          >
            <Palette size={16} />
            <span>Ảnh đại diện & Ảnh bìa</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className={c("tabContent")}>
          {activeTab === "profile" && (
            <div className={c("profileTab")}>
              <div className={c("formGrid")}>
                <div className={c("formGroup")}>
                  <label htmlFor="fullName">Họ và tên</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Nhập họ và tên của bạn"
                    className={c("input")}
                  />
                </div>

                <div className={c("formGroup")}>
                  <label htmlFor="username">Tên người dùng</label>
                  <div className={c("readonlyInputWrap")}>
                    <span className={c("atPrefix")}>@</span>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      readOnly
                      className={c("input", "readonlyInput")}
                    />
                  </div>
                </div>
              </div>

              <div className={c("formGroup")}>
                <div className={c("labelRow")}>
                  <label htmlFor="bio">Giới thiệu bản thân</label>
                  <span className={c("charCount")}>{(formData.bio || "").length}/160</span>
                </div>
                <textarea
                  id="bio"
                  name="bio"
                  maxLength={160}
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Chia sẻ mục tiêu học từ vựng hoặc đôi nét về bạn..."
                  className={c("textarea")}
                  rows={3}
                />
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className={c("appearanceTab")}>
              <div className={c("uploadGrid")}>
                <div className={c("uploadCard")}>
                  <div className={c("uploadCardHeader")}>
                    <div>
                      <div className={c("uploadTitle")}>Ảnh đại diện</div>
                      <div className={c("uploadHint")}>Tự động nén WebP • Tối đa 512×512px</div>
                    </div>
                  </div>
                  <div className={c("avatarDropArea")}>
                    <img
                      src={formData.avatar || Images.avatar}
                      alt="Avatar"
                      className={c("avatarThumb")}
                    />
                    <label htmlFor="avatarInput" className={c("uploadBtn")}>
                      <Camera size={15} />
                      <span>{avatarFile ? "Chọn ảnh khác" : "Tải ảnh đại diện"}</span>
                    </label>
                    {formData.avatar && (
                      <button
                        type="button"
                        className={c("uploadBtn")}
                        onClick={() =>
                          setCropState({
                            open: true,
                            field: "avatar",
                            src: formData.avatar,
                            fileName: avatarFile?.name || "avatar.webp",
                          })
                        }
                      >
                        <Crop size={15} />
                        <span>Cắt lại ảnh</span>
                      </button>
                    )}
                    {avatarFile && (
                      <span className={c("fileBadge")}>
                        <Sparkles size={12} /> {avatarFile.name}
                      </span>
                    )}
                  </div>
                </div>

                <div className={c("uploadCard")}>
                  <div className={c("uploadCardHeader")}>
                    <div>
                      <div className={c("uploadTitle")}>Ảnh bìa (Banner)</div>
                      <div className={c("uploadHint")}>Tự động nén WebP • Tối đa 512×512px</div>
                    </div>
                  </div>
                  <div className={c("bannerDropArea")}>
                    <div className={c("bannerThumbWrap")}>
                      {formData.banner ? (
                        <img
                          src={formData.banner}
                          alt="Banner"
                          className={c("bannerThumb")}
                        />
                      ) : (
                        <div className={c("bannerEmpty")}>Chưa có ảnh bìa</div>
                      )}
                    </div>
                    <label htmlFor="bannerInput" className={c("uploadBtn")}>
                      <ImagePlus size={15} />
                      <span>{bannerFile ? "Chọn ảnh khác" : "Tải ảnh bìa"}</span>
                    </label>
                    {formData.banner && (
                      <button
                        type="button"
                        className={c("uploadBtn")}
                        onClick={() =>
                          setCropState({
                            open: true,
                            field: "banner",
                            src: formData.banner,
                            fileName: bannerFile?.name || "banner.webp",
                          })
                        }
                      >
                        <Crop size={15} />
                        <span>Cắt lại ảnh</span>
                      </button>
                    )}
                    {bannerFile && (
                      <span className={c("fileBadge")}>
                        <Sparkles size={12} /> {bannerFile.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <input
            type="file"
            id="avatarInput"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "avatar")}
            className={c("fileInput")}
          />
          <input
            type="file"
            id="bannerInput"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "banner")}
            className={c("fileInput")}
          />
        </div>

        {/* Footer Actions */}
        <div className={c("actions")}>
          <Button
            label="Hủy"
            onClick={handleCancel}
            className={c("cancelBtn")}
            disabled={saving}
          />
          <Button
            label={saving ? "Đang lưu..." : "Lưu thay đổi"}
            onClick={handleSave}
            primary
            disabled={saving}
            className={c("saveBtn")}
          />
        </div>
      </div>

      <ImageCropModal
        isOpen={cropState.open}
        imageSrc={cropState.src}
        fileName={cropState.fileName}
        title={cropState.field === "banner" ? "Cắt ảnh bìa (Banner)" : "Cắt ảnh đại diện"}
        shape={cropState.field === "banner" ? "rect" : "round"}
        aspect={cropState.field === "banner" ? 3 : 1}
        outputWidth={512}
        outputHeight={cropState.field === "banner" ? 171 : 512}
        onCancel={() =>
          setCropState({ open: false, field: "avatar", src: "", fileName: "avatar.webp" })
        }
        onComplete={handleCropComplete}
      />
    </DialogWrapper>
  );
}

export default ProfileEditModal;
