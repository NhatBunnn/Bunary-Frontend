import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrophy, faMedal, faPlus, faBolt, faGem } from "@fortawesome/free-solid-svg-icons";
import { MOCK_BADGES, MOCK_QUESTS } from "../adminMockData";

function GamificationDashboard() {
  const [quests, setQuests] = useState(MOCK_QUESTS);
  const [badges] = useState(MOCK_BADGES);
  const [tab, setTab] = useState("QUESTS");

  const toggleQuest = (id) => {
    setQuests((prev) =>
      prev.map((q) => (q.id === id ? { ...q, active: !q.active } : q))
    );
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faTrophy} className="me-2 text-warning" />
            Nhiệm vụ & Huy hiệu (Gamification)
          </h2>
          <p className="text-muted mb-0 small">
            Quản lý Quests hàng ngày/tuần, phần thưởng XP/Spark/Crystal và Huy hiệu thành tích
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => alert("Mockup: Mở form thêm mới!")}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          {tab === "QUESTS" ? "Thêm nhiệm vụ" : "Thêm huy hiệu"}
        </button>
      </div>

      {/* Tabs */}
      <ul className="nav nav-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "QUESTS" ? "active" : "bg-white text-dark border"}`}
            onClick={() => setTab("QUESTS")}
          >
            Nhiệm vụ (Quests)
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "BADGES" ? "active" : "bg-white text-dark border"}`}
            onClick={() => setTab("BADGES")}
          >
            Huy hiệu (Badges)
          </button>
        </li>
      </ul>

      {tab === "QUESTS" ? (
        <div className="card border-0 shadow-sm rounded-3">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Tên nhiệm vụ</th>
                  <th>Chu kỳ</th>
                  <th>Phần thưởng</th>
                  <th>Tỉ lệ hoàn thành</th>
                  <th>Trạng thái</th>
                  <th className="text-end pe-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {quests.map((q) => (
                  <tr key={q.id}>
                    <td className="ps-4 fw-semibold">{q.title}</td>
                    <td>
                      <span className={`badge ${q.type === "DAILY" ? "bg-info text-dark" : "bg-primary"}`}>
                        {q.type === "DAILY" ? "Hàng ngày" : "Hàng tuần"}
                      </span>
                    </td>
                    <td>
                      <span className="me-2 text-success fw-semibold">+{q.rewardXp} XP</span>
                      <span className="me-2 text-warning fw-semibold">
                        <FontAwesomeIcon icon={faBolt} /> {q.rewardSpark}
                      </span>
                      {q.rewardCrystal > 0 && (
                        <span className="text-info fw-semibold">
                          <FontAwesomeIcon icon={faGem} /> {q.rewardCrystal}
                        </span>
                      )}
                    </td>
                    <td style={{ minWidth: "160px" }}>
                      <div className="d-flex align-items-center gap-2">
                        <div className="progress flex-grow-1" style={{ height: "8px" }}>
                          <div
                            className="progress-bar bg-success"
                            style={{ width: `${q.completionRate}%` }}
                          />
                        </div>
                        <small className="text-muted">{q.completionRate}%</small>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${q.active ? "bg-success" : "bg-secondary"}`}>
                        {q.active ? "Đang chạy" : "Tạm dừng"}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => toggleQuest(q.id)}
                      >
                        {q.active ? "Tạm dừng" : "Kích hoạt"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {badges.map((b) => (
            <div className="col-md-4" key={b.id}>
              <div className="card border-0 shadow-sm rounded-3 h-100 p-3">
                <div className="d-flex align-items-center gap-3 mb-2">
                  <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle">
                    <FontAwesomeIcon icon={faMedal} size="lg" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0">{b.name}</h6>
                    <span className="badge bg-dark">{b.tier}</span>
                  </div>
                </div>
                <p className="text-muted small mb-2">{b.condition}</p>
                <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                  <small className="text-muted">Đã mở khóa: {b.unlockedUsers} học viên</small>
                  <span className="badge bg-success">Active</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GamificationDashboard;
