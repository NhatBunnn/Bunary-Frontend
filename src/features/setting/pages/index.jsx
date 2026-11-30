import { useEffect, useState } from "react";
import classNames from "classnames/bind";
import { User, Layers, Shield, SlidersHorizontal } from "lucide-react";
import { useUser } from "@/context/UserProvider/UserProvider";
import { useFetcher } from "@/api/fetcher";
import useLogout from "@/features/auth/hooks/useLogout";
import Loading from "../../../components/Loading/Loading";
import TitleSection from "../../../components/TitleSection";
import SettingItem from "./component/SettingItem";
import SettingPanel from "./component/SettingPanel";
import styles from "./Setting.module.css";

const c = classNames.bind(styles);

const TABS = [
  { id: "profile", label: "Thông tin cá nhân", icon: User },
  { id: "learning", label: "Học tập", icon: Layers },
  { id: "security", label: "Bảo mật", icon: Shield },
  { id: "account", label: "Tài khoản", icon: SlidersHorizontal },
];

const GENDER_LABELS = {
  MALE: "Nam",
  FEMALE: "Nữ",
  OTHER: "Khác",
};

const FC_FIELD_LABELS = {
  term: "Từ vựng",
  ipa: "Phiên âm IPA",
  meaning: "Nghĩa",
  partOfSpeech: "Từ loại",
  thumbnail: "Hình ảnh",
};

function formatDateDisplay(iso) {
  if (!iso) return "Chưa cập nhật";
  const datePart = String(iso).split("T")[0];
  const [y, m, d] = datePart.split("-");
  if (!y || !m || !d) return "Chưa cập nhật";
  return `${d}/${m}/${y}`;
}

function summarizeFlashcard(settings) {
  if (!settings) return "Nhấn để cấu hình hiển thị mặt trước và mặt sau";
  const pick = (obj) =>
    Object.entries(obj || {})
      .filter(([, enabled]) => enabled)
      .map(([k]) => FC_FIELD_LABELS[k] || k)
      .join(", ");
  const front = pick(settings.front) || "Trống";
  const back = pick(settings.back) || "Trống";
  return `Mặt trước: ${front} • Mặt sau: ${back}`;
}

function Setting() {
  const { user, loading } = useUser();
  const { fetcher } = useFetcher();
  const { handleSubmit: handleLogout } = useLogout();

  const [activeTab, setActiveTab] = useState("profile");
  const [flashcardSettings, setFlashcardSettings] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let mounted = true;
    fetcher({
      url: "/api/v1/settings/flashcard",
      method: "GET",
    })
      .then((res) => {
        if (mounted && res?.data?.settings) {
          setFlashcardSettings(res.data.settings);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [user?.id, fetcher]);

  if (loading) {
    return <Loading />;
  }

  const fullName = `${user?.lastName || ""} ${user?.firstName || ""}`.trim();

  return (
    <div className={c("setting")}>
      <div className={c("headerBlock")}>
        <TitleSection title="Cài đặt tài khoản" onTop={true} />
        <p className={c("subtitle")}>
          Quản lý hồ sơ cá nhân, tùy chọn học tập và bảo mật tài khoản.
        </p>
      </div>

      <div className={c("layout")}>
        <nav className={c("sidebar")} aria-label="Danh mục cài đặt">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={c("tabBtn", {
                active: activeTab === id,
                dangerTab: id === "account",
              })}
            >
              <Icon size={17} strokeWidth={2} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className={c("panelArea")}>
          {activeTab === "profile" && (
            <SettingPanel title="Thông tin cá nhân">
              <SettingItem
                isAvatar={true}
                label="Ảnh đại diện"
                value="Nhấn để tải lên ảnh mới"
                field="avatar"
              />
              <SettingItem
                label="Họ và tên"
                value={fullName || "Chưa cập nhật"}
                rawValue={fullName}
                field="fullName"
              />
              <SettingItem
                label="Tên người dùng"
                value={user?.username ? `@${user.username}` : "Chưa có"}
                badge="Cố định"
                editable={false}
              />
              <SettingItem
                label="Tiểu sử"
                value={user?.profile?.bio || "Chưa cập nhật"}
                rawValue={user?.profile?.bio || ""}
                field="bio"
              />
              <SettingItem
                label="Ngày sinh"
                value={formatDateDisplay(user?.dateOfBirth)}
                rawValue={user?.dateOfBirth || ""}
                field="dateOfBirth"
              />
              <SettingItem
                label="Giới tính"
                value={GENDER_LABELS[user?.gender] || "Chưa cập nhật"}
                rawValue={user?.gender || ""}
                field="gender"
              />
              <SettingItem
                label="Địa chỉ"
                value={user?.address || "Chưa cập nhật"}
                rawValue={user?.address || ""}
                field="address"
              />
            </SettingPanel>
          )}

          {activeTab === "learning" && (
            <SettingPanel title="Cài đặt học tập">
              <SettingItem
                label="Hiển thị thẻ Flashcard"
                value={summarizeFlashcard(flashcardSettings)}
                field="flashcard"
                actionLabel="Cấu hình"
                flashcardSettings={flashcardSettings}
                onFlashcardSaved={setFlashcardSettings}
              />
            </SettingPanel>
          )}

          {activeTab === "security" && (
            <SettingPanel title="Bảo mật">
              <SettingItem
                label="Email"
                value={user?.email || "Chưa cập nhật"}
                badge="Đã xác thực"
                editable={false}
              />
              <SettingItem
                label="Mật khẩu"
                value="Đặt lại mật khẩu qua mã xác thực OTP"
                field="password"
                actionLabel="Đổi mật khẩu"
              />
            </SettingPanel>
          )}

          {activeTab === "account" && (
            <SettingPanel title="Tài khoản">
              <SettingItem
                label="Đăng xuất"
                value="Thoát tài khoản trên trình duyệt hiện tại"
                onAction={handleLogout}
              />
              <SettingItem
                label="Xóa tài khoản"
                value="Yêu cầu xóa vĩnh viễn dữ liệu và hồ sơ"
                field="deleteAccount"
                danger={true}
              />
            </SettingPanel>
          )}
        </div>
      </div>
    </div>
  );
}

export default Setting;
