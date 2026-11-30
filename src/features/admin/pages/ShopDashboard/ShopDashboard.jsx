import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faStore,
  faPlus,
  faSearch,
  faGem,
  faBolt,
  faToggleOn,
  faToggleOff,
  faTrash,
  faSync,
} from "@fortawesome/free-solid-svg-icons";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";

const CATEGORY_LABELS = {
  ALL: "Tất cả danh mục",
  AVATAR_DECO: "Khung Avatar",
  BANNER: "Banner",
  PROFILE_EFFECT: "Hiệu ứng",
  NAMEPLATE: "Thẻ tên",
  POWERUP: "Học tập",
};

const RARITY_BADGE = {
  COMMON: "bg-secondary",
  RARE: "bg-primary",
  EPIC: "bg-info text-dark",
  LEGENDARY: "bg-warning text-dark",
};

function ShopDashboard() {
  const { fetcher } = useFetcher();
  const { showNotification } = useAppBase();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [currencyFilter, setCurrencyFilter] = useState("ALL");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "AVATAR_DECO",
    rarity: "RARE",
    currencyType: "SPARK",
    price: 300,
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcher({ url: "/api/v1/admin/shop-items", method: "GET" });
      setItems(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      showNotification(e?.message || "Không thể tải danh sách vật phẩm", "error");
    } finally {
      setLoading(false);
    }
  }, [fetcher, showNotification]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchSearch = (item.name || "").toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchCur = currencyFilter === "ALL" || item.currencyType === currencyFilter;
      return matchSearch && matchCat && matchCur;
    });
  }, [items, search, categoryFilter, currencyFilter]);

  const toggleActive = async (id) => {
    try {
      const res = await fetcher({ url: `/api/v1/admin/shop-items/${id}/toggle`, method: "PATCH" });
      if (res?.data) {
        setItems((prev) => prev.map((item) => (item.id === id ? res.data : item)));
        showNotification("Đã cập nhật trạng thái vật phẩm", "success");
      }
    } catch (e) {
      showNotification(e?.message || "Lỗi cập nhật", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa vật phẩm này khỏi cửa hàng?")) return;
    try {
      await fetcher({ url: `/api/v1/admin/shop-items/${id}`, method: "DELETE" });
      setItems((prev) => prev.filter((item) => item.id !== id));
      showNotification("Đã xóa vật phẩm", "success");
    } catch (e) {
      showNotification(e?.message || "Không thể xóa vật phẩm", "error");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    try {
      const res = await fetcher({
        url: "/api/v1/admin/shop-items",
        method: "POST",
        data: {
          ...newItem,
          price: Number(newItem.price) || 100,
        },
      });
      if (res?.data) {
        setItems((prev) => [res.data, ...prev]);
        setNewItem({ name: "", category: "AVATAR_DECO", rarity: "RARE", currencyType: "SPARK", price: 300 });
        setShowAddForm(false);
        showNotification("Đã tạo vật phẩm mới", "success");
      }
    } catch (err) {
      showNotification(err?.message || "Không thể tạo vật phẩm", "error");
    }
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faStore} className="me-2 text-primary" />
            Quản lý Cửa hàng & Vật phẩm
          </h2>
          <p className="text-muted mb-0 small">
            Thêm mới, bật/tắt mở bán và quản lý giá Spark / Crystal trong Database
          </p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary" onClick={loadItems} disabled={loading}>
            <FontAwesomeIcon icon={faSync} spin={loading} />
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Thêm vật phẩm
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreate} className="card border shadow-sm rounded-3 mb-4 p-3 bg-white">
          <h6 className="fw-bold mb-3">Tạo vật phẩm mới</h6>
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Tên vật phẩm</label>
              <input
                type="text"
                className="form-control"
                placeholder="VD: Neon Frame"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Danh mục</label>
              <select
                className="form-select"
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              >
                {Object.entries(CATEGORY_LABELS)
                  .filter(([k]) => k !== "ALL")
                  .map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Độ hiếm</label>
              <select
                className="form-select"
                value={newItem.rarity}
                onChange={(e) => setNewItem({ ...newItem, rarity: e.target.value })}
              >
                <option value="COMMON">COMMON</option>
                <option value="RARE">RARE</option>
                <option value="EPIC">EPIC</option>
                <option value="LEGENDARY">LEGENDARY</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Tiền tệ</label>
              <select
                className="form-select"
                value={newItem.currencyType}
                onChange={(e) => setNewItem({ ...newItem, currencyType: e.target.value })}
              >
                <option value="SPARK">Spark</option>
                <option value="CRYSTAL">Crystal</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Giá bán</label>
              <input
                type="number"
                className="form-control"
                min={1}
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              />
            </div>
            <div className="col-md-1 d-grid">
              <button type="submit" className="btn btn-success">Lưu</button>
            </div>
          </div>
        </form>
      )}

      <div className="card border shadow-sm rounded-3 mb-4">
        <div className="card-body d-flex flex-wrap gap-3 align-items-center justify-content-between">
          <div className="input-group" style={{ maxWidth: "340px" }}>
            <span className="input-group-text bg-white">
              <FontAwesomeIcon icon={faSearch} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm tên vật phẩm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <select
              className="form-select w-auto"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              className="form-select w-auto"
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
            >
              <option value="ALL">Mọi loại tiền</option>
              <option value="SPARK">Spark</option>
              <option value="CRYSTAL">Crystal</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card border shadow-sm rounded-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Vật phẩm</th>
                <th>Danh mục</th>
                <th>Độ hiếm</th>
                <th>Giá bán</th>
                <th>Trạng thái</th>
                <th className="text-end pe-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">Đang tải...</td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    Chưa có vật phẩm nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="ps-4 fw-semibold">{item.name}</td>
                    <td>{CATEGORY_LABELS[item.category] || item.category}</td>
                    <td>
                      <span className={`badge ${RARITY_BADGE[item.rarity] || "bg-secondary"}`}>
                        {item.rarity}
                      </span>
                    </td>
                    <td>
                      {item.currencyType === "CRYSTAL" ? (
                        <span className="text-info fw-bold">
                          <FontAwesomeIcon icon={faGem} className="me-1" />
                          {item.price} Crystal
                        </span>
                      ) : (
                        <span className="text-warning fw-bold">
                          <FontAwesomeIcon icon={faBolt} className="me-1" />
                          {item.price} Spark
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${item.active ? "bg-success" : "bg-secondary"}`}>
                        {item.active ? "Đang mở bán" : "Tạm ẩn"}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <button
                        className="btn btn-sm btn-outline-secondary me-2"
                        onClick={() => toggleActive(item.id)}
                        title="Bật/Tắt mở bán"
                      >
                        <FontAwesomeIcon icon={item.active ? faToggleOn : faToggleOff} />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(item.id)}
                        title="Xóa"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ShopDashboard;
