import { useState } from "react";
import { Link } from "react-router-dom";
import classNames from "classnames/bind";
import { Utensils, ShoppingBag, Sparkles } from "lucide-react";
import styles from "./CapybaraHabitat.module.css";
import { useUser } from "@/context/UserProvider/UserProvider";
import { usePetCompanion } from "@/features/game/hooks/usePetCompanion";
import { PET_STATE_META } from "@/features/game/config/characters";
import GameHabitatCanvas from "@/features/game/components/GameHabitatCanvas";

const c = classNames.bind(styles);

const FOOD_EMOJI = {
  grass: "🌿",
  yuzu: "🍊",
  watermelon: "🍉",
};

function CapybaraHabitat({ user }) {
  const { user: currentUser } = useUser() || {};
  const { petData, submitting, handlePet, handleFeed } = usePetCompanion(user?.id);

  const [showFeedMenu, setShowFeedMenu] = useState(false);
  const [burstSignal, setBurstSignal] = useState(0);
  const [burstType, setBurstType] = useState("heart");
  const [lastFoodKey, setLastFoodKey] = useState("yuzu");
  const [feedback, setFeedback] = useState(null);

  const xp = user?.point ?? user?.xp ?? 0;
  const derivedLevel = user?.capybaraLevel ?? Math.max(1, Math.floor(xp / 400) + 1);
  const petName = petData?.name || user?.capybaraName || "Mochi";
  const petState = petData?.state || "FULL";
  const stateMeta = PET_STATE_META[petState] || PET_STATE_META.FULL;
  const hearts = petData?.hearts ?? user?.capybaraHearts ?? 0;
  const isOwner =
    petData?.owner ?? Boolean(user?.id && currentUser?.id && user.id === currentUser.id);
  const foods = petData?.foods || [];
  const totalFoodCount = foods.reduce((sum, f) => sum + (f.quantity || 0), 0);

  const triggerFeedback = (text, isError = false) => {
    setFeedback({ text, isError });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 2400);
  };

  const onPetClick = async () => {
    if (petState === "HIBERNATING") {
      triggerFeedback(
        isOwner
          ? `${petName} đang ngủ đông! Hãy cho ăn để đánh thức.`
          : `${petName} đang ngủ đông...`,
        true
      );
      return;
    }

    setBurstType("heart");
    setBurstSignal((n) => n + 1);

    const res = await handlePet();
    if (res && res.ok === false && res.message) {
      triggerFeedback(res.message, true);
    }
  };

  const onFeedSelect = async (food) => {
    const res = await handleFeed(food.itemId);
    if (res?.ok) {
      setLastFoodKey(food.assetKey || "yuzu");
      setBurstType("feed");
      setBurstSignal((n) => n + 1);
      setShowFeedMenu(false);
      triggerFeedback(`Đã cho ${petName} ăn ${food.name}!`);
    } else if (res?.message) {
      triggerFeedback(res.message, true);
    }
  };

  return (
    <div className={c("habitat-section")}>
      <div className={c("section-title")}>
        <span>🐾 Capybara House</span>
        <div className={c("header-badges")}>
          <span className={c("state-badge", `state-${stateMeta.tone}`)}>
            {stateMeta.label}
          </span>
          <span className={c("habitat-level-badge")}>
            Lv.{derivedLevel} • {petName}
          </span>
        </div>
      </div>

      <div
        className={c("habitat-viewport", { hibernating: petState === "HIBERNATING" })}
        onClick={onPetClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onPetClick();
          }
        }}
        title={
          petState === "HIBERNATING"
            ? `${petName} đang ngủ đông`
            : `Click để xoa đầu ${petName}!`
        }
      >
        <GameHabitatCanvas
          characterKey={petData?.characterKey || "capybara"}
          petState={petState}
          burstSignal={burstSignal}
          burstType={burstType}
          lastFoodKey={lastFoodKey}
          className={c("habitat-canvas")}
        />
        <span className={c("habitat-overlay-tag")}>
          {petName.toUpperCase()} • {stateMeta.label.toUpperCase()}
        </span>
        <span className={c("habitat-hearts-tag")}>💖 {hearts}</span>
      </div>

      {feedback && (
        <div className={c("feedback-pill", { error: feedback.isError })}>
          {feedback.text}
        </div>
      )}

      {isOwner && (
        <div className={c("owner-controls")}>
          <button
            type="button"
            className={c("feed-toggle-btn", { active: showFeedMenu })}
            onClick={() => setShowFeedMenu((prev) => !prev)}
            disabled={submitting}
          >
            <Utensils size={13} />
            <span>Cho ăn</span>
            {totalFoodCount > 0 && (
              <span className={c("food-count-pill")}>{totalFoodCount}</span>
            )}
          </button>

          {showFeedMenu && (
            <div className={c("feed-tray")}>
              {foods.length > 0 ? (
                <div className={c("food-list")}>
                  {foods.map((food) => (
                    <button
                      key={food.itemId}
                      type="button"
                      className={c("food-item-btn")}
                      onClick={() => onFeedSelect(food)}
                      disabled={submitting}
                    >
                      <span className={c("food-emoji")}>
                        {FOOD_EMOJI[food.assetKey] || "🍎"}
                      </span>
                      <div className={c("food-info")}>
                        <span className={c("food-name")}>{food.name}</span>
                        <span className={c("food-meta")}>
                          +{food.restoreHours}h no • +{food.bonusHearts} tim
                        </span>
                      </div>
                      <span className={c("food-qty")}>x{food.quantity}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className={c("empty-food")}>
                  <span>Túi đồ ăn đang trống.</span>
                  <Link to="/shop" className={c("shop-link")}>
                    <ShoppingBag size={12} />
                    <span>Mua bằng Spark</span>
                    <Sparkles size={11} />
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CapybaraHabitat;
