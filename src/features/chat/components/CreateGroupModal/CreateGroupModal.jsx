import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useFetcher } from "@api/fetcher";
import { useUser } from "@context/UserProvider/UserProvider";
import { Image, Images } from "@assets/images";
import { X, Users, Check, Search } from "lucide-react";
import styles from "./CreateGroupModal.module.css";
import classNames from "classnames/bind";

const c = classNames.bind(styles);
const EMPTY_ARRAY = [];

function CreateGroupModal({
  mode = "create", // "create" | "add"
  existingMemberIds = EMPTY_ARRAY,
  initialSelectedIds = EMPTY_ARRAY,
  onClose,
  onSubmit,
}) {
  const { fetcher } = useFetcher();
  const { user: currentUser } = useUser();

  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadUsers = async () => {
      setLoading(true);
      try {
        const [friendsRes, suggestRes] = await Promise.allSettled([
          fetcher({ url: "/api/v1/friends", method: "GET", params: { page: 0, size: 50 } }),
          fetcher({ url: "/api/v1/users/suggestions", method: "GET", params: { pageSize: 30 } }),
        ]);

        const merged = [];
        const seen = new Set([currentUser?.id].filter(Boolean));

        const addList = (list) => {
          if (!Array.isArray(list)) return;
          for (const item of list) {
            const u = item?.friend || item?.user || item;
            if (u?.id && !seen.has(u.id)) {
              seen.add(u.id);
              merged.push(u);
            }
          }
        };

        if (friendsRes.status === "fulfilled") {
          addList(friendsRes.value?.data);
        }
        if (suggestRes.status === "fulfilled") {
          addList(suggestRes.value?.data);
        }

        if (mounted) setUsers(merged);
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadUsers();
    return () => {
      mounted = false;
    };
  }, [fetcher, currentUser?.id]);

  const existingMemberSet = useMemo(
    () => new Set(existingMemberIds),
    [existingMemberIds]
  );

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (existingMemberSet.has(u.id)) return false;
      if (!q) return true;
      return (
        u.fullName?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q)
      );
    });
  }, [users, search, existingMemberSet]);

  const toggleSelect = (userId) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "create" && !groupName.trim()) {
      setError("Vui lòng nhập tên nhóm");
      return;
    }
    if (selectedIds.length === 0) {
      setError("Vui lòng chọn ít nhất 1 thành viên");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(groupName.trim(), selectedIds);
    } catch (err) {
      setError("Không thể thực hiện. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className={c("overlay")} onClick={onClose}>
      <div className={c("modal")} onClick={(e) => e.stopPropagation()}>
        <div className={c("header")}>
          <div className={c("title")}>
            <Users size={18} />
            <span>{mode === "create" ? "Tạo nhóm chat mới" : "Thêm thành viên"}</span>
          </div>
          <button type="button" className={c("closeBtn")} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={c("body")}>
          {mode === "create" && (
            <div className={c("field")}>
              <label>Tên nhóm</label>
              <input
                type="text"
                placeholder="Nhập tên nhóm..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                maxLength={100}
                autoFocus
              />
            </div>
          )}

          <div className={c("searchBox")}>
            <Search size={15} className={c("searchIcon")} />
            <input
              type="text"
              placeholder="Tìm bạn bè..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={c("selectedCount")}>
            Đã chọn: <strong>{selectedIds.length}</strong> thành viên
          </div>

          {selectedIds.length > 0 && (
            <div className={c("chips")}>
              {selectedIds.map((id) => {
                const u = users.find((item) => item.id === id);
                if (!u) return null;
                return (
                  <span key={id} className={c("chip")}>
                    <span>{u.fullName || u.username}</span>
                    <button
                      type="button"
                      className={c("chipRemove")}
                      onClick={() => toggleSelect(id)}
                      aria-label="Bỏ chọn"
                    >
                      <X size={12} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          <div className={c("userList")}>
            {loading ? (
              <div className={c("empty")}>Đang tải danh sách...</div>
            ) : filteredUsers.length === 0 ? (
              <div className={c("empty")}>Không tìm thấy người dùng phù hợp</div>
            ) : (
              filteredUsers.map((u) => {
                const isSelected = selectedIds.includes(u.id);
                return (
                  <div
                    key={u.id}
                    className={c("userItem", { selected: isSelected })}
                    onClick={() => toggleSelect(u.id)}
                  >
                    <Image
                      src={u.avatar}
                      fallback={Images.avatar}
                      size="36px"
                      isCircled={true}
                    />
                    <div className={c("userInfo")}>
                      <div className={c("userName")}>{u.fullName || u.username}</div>
                      {u.username && (
                        <div className={c("userHandle")}>@{u.username}</div>
                      )}
                    </div>
                    <div className={c("checkbox", { checked: isSelected })}>
                      {isSelected && <Check size={14} />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {error && <div className={c("error")}>{error}</div>}

          <div className={c("footer")}>
            <button type="button" className={c("cancelBtn")} onClick={onClose}>
              Hủy
            </button>
            <button
              type="submit"
              className={c("submitBtn")}
              disabled={submitting || selectedIds.length === 0}
            >
              {submitting
                ? "Đang xử lý..."
                : mode === "create"
                  ? "Tạo nhóm"
                  : "Thêm vào nhóm"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default CreateGroupModal;
