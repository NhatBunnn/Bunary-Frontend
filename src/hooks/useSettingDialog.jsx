import { useEffect, useState } from "react";
import { useNotification } from "../context/NotificationProvider";
import { useFetcher } from "@api/fetcher";
import { useUser } from "@context/UserProvider/UserProvider";
import { processImageForUpload } from "@/utils/imageProcessor";

const FIELD_META = {
  avatar: {
    title: "Cập nhật ảnh đại diện",
    desc: "Chọn ảnh mới từ thiết bị của bạn (JPG, PNG, tối đa 5MB).",
    successMsg: "Cập nhật ảnh đại diện thành công",
  },
  fullName: {
    title: "Cập nhật họ và tên",
    desc: "Tên hiển thị trên trang cá nhân, bảng xếp hạng và bài viết.",
    successMsg: "Cập nhật họ và tên thành công",
  },
  bio: {
    title: "Cập nhật tiểu sử",
    desc: "Giới thiệu ngắn gọn về bản thân hoặc mục tiêu học tập của bạn.",
    successMsg: "Cập nhật tiểu sử thành công",
  },
  dateOfBirth: {
    title: "Cập nhật ngày sinh",
    desc: "Chọn ngày tháng năm sinh của bạn.",
    successMsg: "Cập nhật ngày sinh thành công",
  },
  gender: {
    title: "Cập nhật giới tính",
    desc: "Chọn giới tính hiển thị trong hồ sơ.",
    successMsg: "Cập nhật giới tính thành công",
  },
  address: {
    title: "Cập nhật địa chỉ",
    desc: "Nhập tỉnh/thành phố hoặc địa chỉ hiện tại của bạn.",
    successMsg: "Cập nhật địa chỉ thành công",
  },
  flashcard: {
    title: "Cài đặt hiển thị Flashcard",
    desc: "Tùy chỉnh thông tin hiển thị ở mặt trước và mặt sau khi học.",
    successMsg: "Đã lưu cấu hình Flashcard",
  },
  password: {
    title: "Đổi mật khẩu qua Email OTP",
    desc: "Gửi mã xác thực về email của bạn để đặt lại mật khẩu mới.",
    successMsg: "Đặt lại mật khẩu thành công",
  },
  deleteAccount: {
    title: "Xóa tài khoản",
    desc: "Hành động này sẽ xóa vĩnh viễn dữ liệu học tập và hồ sơ của bạn.",
  },
};

function toDateInputValue(raw) {
  if (!raw) return "";
  const str = String(raw);
  return str.includes("T") ? str.split("T")[0] : str.slice(0, 10);
}

function useSettingDialog({ field, initialValue, flashcardSettings, onSuccess, onClose }) {
  const { user, setUser, refetchUser } = useUser();
  const { fetcher } = useFetcher();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Text / date / gender / bio
  const [value, setValue] = useState(
    field === "dateOfBirth" ? toDateInputValue(initialValue) : initialValue || ""
  );

  // Full name
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [firstName, setFirstName] = useState(user?.firstName || "");

  // Avatar
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  // Flashcard
  const [fcState, setFcState] = useState(() =>
    flashcardSettings ? JSON.parse(JSON.stringify(flashcardSettings)) : { front: {}, back: {} }
  );

  // Password OTP flow
  const [otpStep, setOtpStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const handleSelectAvatar = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Kích thước ảnh tối đa 5MB.");
      return;
    }
    setError("");
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const toggleFlashcardField = (side, key) => {
    setFcState((prev) => ({
      ...prev,
      [side]: {
        ...prev[side],
        [key]: !prev[side]?.[key],
      },
    }));
  };

  const handleSendOtp = async () => {
    setError("");
    setLoading(true);
    try {
      await fetcher({
        url: "/api/v1/auth/forgot-password/send-otp",
        method: "POST",
        data: { email: user?.email },
      });
      setOtpStep(2);
      showNotification("Mã xác thực đã được gửi về email của bạn", "success");
    } catch (err) {
      setError(err?.message || "Không thể gửi mã OTP. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInfo = async (e) => {
    if (e) e.preventDefault();
    setError("");

    if (field === "password") {
      if (otpStep === 1) {
        await handleSendOtp();
        return;
      }
      if (!otp.trim()) {
        setError("Vui lòng nhập mã OTP.");
        return;
      }
      if (newPassword.length < 6) {
        setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Xác nhận mật khẩu không khớp.");
        return;
      }

      setLoading(true);
      try {
        await fetcher({
          url: "/api/v1/auth/forgot-password/reset",
          method: "POST",
          data: { email: user?.email, otp: otp.trim(), newPassword },
        });
        showNotification(FIELD_META.password.successMsg, "success");
        onClose?.();
      } catch (err) {
        setError(err?.message || "Mã OTP không hợp lệ hoặc đã hết hạn.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (field === "flashcard") {
      setLoading(true);
      try {
        const res = await fetcher({
          url: "/api/v1/settings",
          method: "PUT",
          data: { type: "flashcard", settings: fcState },
        });
        const updated = res?.data?.settings || fcState;
        onSuccess?.(updated);
        showNotification(FIELD_META.flashcard.successMsg, "success");
        onClose?.();
      } catch (err) {
        setError(err?.message || "Không thể lưu cấu hình Flashcard.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (field === "bio") {
      setLoading(true);
      try {
        await fetcher({
          url: "/api/v1/profiles",
          method: "PUT",
          data: { bio: value.trim() },
        });
        await refetchUser();
        showNotification(FIELD_META.bio.successMsg, "success");
        onClose?.();
      } catch (err) {
        setError(err?.message || "Không thể cập nhật tiểu sử.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // User profile fields -> PUT /api/v1/users/{id}
    const formData = new FormData();

    if (field === "avatar") {
      if (!avatarFile) {
        setError("Vui lòng chọn một ảnh mới.");
        return;
      }
      const processedAvatar = await processImageForUpload(avatarFile, {
        maxWidth: 512,
        maxHeight: 512,
        quality: 0.92,
      });
      formData.append("avatarFile", processedAvatar);
    } else if (field === "fullName") {
      if (!lastName.trim() || !firstName.trim()) {
        setError("Vui lòng nhập đầy đủ họ và tên.");
        return;
      }
      formData.append("lastName", lastName.trim());
      formData.append("firstName", firstName.trim());
    } else if (field === "dateOfBirth") {
      if (!value) {
        setError("Vui lòng chọn ngày sinh hợp lệ.");
        return;
      }
      formData.append("dateOfBirth", `${value}T00:00:00Z`);
    } else if (field === "gender") {
      if (!value) {
        setError("Vui lòng chọn giới tính.");
        return;
      }
      formData.append("gender", value);
    } else if (field === "address") {
      if (!value.trim()) {
        setError("Vui lòng nhập địa chỉ.");
        return;
      }
      formData.append("address", value.trim());
    }

    setLoading(true);
    try {
      const res = await fetcher({
        url: `/api/v1/users/${user.id}`,
        method: "PUT",
        data: formData,
      });

      if (res?.data) {
        setUser((prev) => ({ ...prev, ...res.data }));
      } else {
        await refetchUser();
      }

      showNotification(FIELD_META[field]?.successMsg || "Cập nhật thành công", "success");
      onClose?.();
    } catch (err) {
      setError(err?.message || "Đã xảy ra lỗi khi cập nhật. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return {
    meta: FIELD_META[field] || { title: "Cập nhật thông tin", desc: "" },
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
  };
}

export default useSettingDialog;
