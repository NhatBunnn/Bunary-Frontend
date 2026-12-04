import { Image, Images } from "@/assets/images";
import styles from "./ProfileCard.module.css";
import classNames from "classnames/bind";
import Button from "@/components/Button/Button";
import { Link } from "react-router-dom";
import useProfileCard from "./useProfileCard";
import {
  UserCheck,
  UserX,
  Eye,
  Sparkles,
  Flame,
  Award,
  BookOpen,
  Zap,
  Calendar,
} from "lucide-react";
import { useEffect, useState } from "react";
import { OptionsMenuWrapper } from "@/components/index";
import ProfileEditModal from "@/features/profile/components/ProfileEditModal/ProfileEditModal";
import UserAvatar from "@/components/UserAvatar/UserAvatar";
import { useUser } from "@/context/UserProvider/UserProvider";
import { useWebsocket } from "@/context/WebSocketProvider/WebSocketProvider";
import {
  BANNER_STYLES,
  EFFECT_STYLES,
  NAMEPLATE_COLORS,
  COSMETICS_UPDATED_EVENT,
  loadEquippedCosmetics,
} from "@/utils/cosmetics";

const c = classNames.bind(styles);

function ProfileCard({
  className,
  user,
  friendStatus,
  setFriendStatus,
  onProfileUpdated,
}) {
  const {
    sendFriendRequest,
    removeFriend,
    unsendFriendRequest,
    acceptFriendRequest,
  } = useProfileCard();

  const { user: currentUser } = useUser() || {};
  const { isUserOnline } = useWebsocket() || {};
  const isOnline = Boolean(isUserOnline?.(user?.id));
  const [openOptionsMenu, setOpenOptionsMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [localCosmetics, setLocalCosmetics] = useState(() => loadEquippedCosmetics());

  useEffect(() => {
    const onUpdate = (e) => setLocalCosmetics(e.detail || loadEquippedCosmetics());
    window.addEventListener(COSMETICS_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(COSMETICS_UPDATED_EVENT, onUpdate);
  }, []);

  const isCurrentUser = Boolean(user?.id && currentUser?.id && user.id === currentUser.id);
  const bannerUrl = user?.profile?.banner || user?.banner;
  const bioText = user?.profile?.bio || user?.bio;
  const activeFrame =
    user?.avatarFrame || user?.avatarDecoKey || (isCurrentUser ? localCosmetics.avatarFrame : null);
  const activeBannerKey =
    user?.bannerTheme || (isCurrentUser ? localCosmetics.bannerTheme : null);
  const activeEffectKey =
    user?.profileEffect || (isCurrentUser ? localCosmetics.profileEffect : null);
  const activeNameplateKey =
    user?.nameplate || (isCurrentUser ? localCosmetics.nameplate : null);

  const defaultBadges = [
    { id: "spark", label: "Bunary Spark", icon: Sparkles, color: "#5865f2", bg: "#eef0ff" },
    { id: "streak", label: "Streak Master", icon: Flame, color: "#f97316", bg: "#fff7ed" },
    { id: "quest", label: "Quest Finisher", icon: Award, color: "#10b981", bg: "#ecfdf5" },
  ];
  const badges = user?.badges?.length ? user.badges : defaultBadges;

  return (
    <div className={c("profileCard", className)}>
      {activeEffectKey && EFFECT_STYLES[activeEffectKey] && (
        <div
          className={c("effect-overlay")}
          style={{ background: EFFECT_STYLES[activeEffectKey] }}
        />
      )}

      <div
        className={c("banner-wrapper")}
        style={
          !bannerUrl && activeBannerKey && BANNER_STYLES[activeBannerKey]
            ? { background: BANNER_STYLES[activeBannerKey] }
            : undefined
        }
      >
        {bannerUrl && (
          <Image src={bannerUrl} className={c("banner")} alt="Banner" />
        )}
      </div>

      <div className={c("card-content")}>
        <div className={c("card-header-row")}>
          <div className={c("avatar-wrapper")}>
            <Link to={`/@${user?.username}`}>
              <UserAvatar
                src={user?.avatar}
                alt="Avatar"
                frame={activeFrame}
                size={72}
                status={isOnline ? "online" : undefined}
                imgClassName={c("avatar")}
              />
            </Link>
          </div>

          <div className={c("badges-pill")} aria-label="Profile Badges">
            {badges.map((badge) => {
              const IconComp = badge.icon || Sparkles;
              return (
                <span
                  key={badge.id}
                  className={c("badge-thumb")}
                  title={badge.label}
                  style={{
                    color: badge.color || "#5865f2",
                    backgroundColor: badge.bg || "#eef0ff",
                  }}
                >
                  {badge.image ? (
                    <img src={badge.image} alt={badge.label} className={c("badge-img")} />
                  ) : (
                    <IconComp size={14} strokeWidth={2.4} />
                  )}
                </span>
              );
            })}
          </div>
        </div>

        <div className={c("info-section")}>
          <div className={c("name-wrapper")}>
            <h2
              className={c("name")}
              style={
                activeNameplateKey && NAMEPLATE_COLORS[activeNameplateKey]
                  ? { color: NAMEPLATE_COLORS[activeNameplateKey] }
                  : undefined
              }
            >
              {user?.fullName || "Bunary User"}
            </h2>
            <div className={c("meta-line")}>
              <span className={c("username")}>@{user?.username}</span>
              <span className={c("dot")}>•</span>
              <span className={c("member-since")}>
                <Calendar size={12} />
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })
                  : "Dec 2025"}
              </span>
            </div>
          </div>

          <div className={c("divider")} />

          <div className={c("section-block")}>
            <div className={c("section-title")}>About Me</div>
            <p className={c("bio")}>{bioText || "Chưa có giới thiệu."}</p>
          </div>

          <div className={c("learning-stats")}>
            <div className={c("learning-item")}>
              <Flame size={15} className={c("icon-streak")} />
              <div className={c("learning-text")}>
                <span className={c("learning-value")}>{user?.streak ?? 0}d</span>
                <span className={c("learning-label")}>Streak</span>
              </div>
            </div>
            <div className={c("learning-item")}>
              <BookOpen size={15} className={c("icon-words")} />
              <div className={c("learning-text")}>
                <span className={c("learning-value")}>
                  {user?.learnedWordsCount ?? user?.learnedWordSetsCount ?? 0}
                </span>
                <span className={c("learning-label")}>Learned</span>
              </div>
            </div>
            <div className={c("learning-item")}>
              <Zap size={15} className={c("icon-xp")} />
              <div className={c("learning-text")}>
                <span className={c("learning-value")}>{user?.point ?? user?.xp ?? 0}</span>
                <span className={c("learning-label")}>XP</span>
              </div>
            </div>
          </div>

          <div className={c("social-stats")}>
            <div className={c("social-item")}>
              <span className={c("social-value")}>{user?.postsCount || 0}</span>
              <span className={c("social-label")}>Posts</span>
            </div>
            <div className={c("social-item")}>
              <span className={c("social-value")}>{user?.followers || 0}</span>
              <span className={c("social-label")}>Followers</span>
            </div>
            <div className={c("social-item")}>
              <span className={c("social-value")}>{user?.following || 0}</span>
              <span className={c("social-label")}>Following</span>
            </div>
          </div>

          <div className={c("actions")}>
            {isCurrentUser && (
              <Button
                label="Edit Profile"
                className={c("editBtn")}
                onClick={() => setIsEditModalOpen(true)}
              />
            )}
            {!isCurrentUser && friendStatus === "NONE" && (
              <Button
                primary
                className={c("blurpleBtn")}
                label="Add Friend"
                onClick={() => sendFriendRequest(user.id, setFriendStatus)}
              />
            )}
            {!isCurrentUser && friendStatus === "PENDING_RECEIVED" && (
              <Button
                primary
                className={c("blurpleBtn")}
                label="Accept Request"
                onClick={() => acceptFriendRequest(user.id, setFriendStatus)}
              />
            )}
            {!isCurrentUser && friendStatus === "PENDING_SENT" && (
              <Button
                primary
                className={c("blurpleBtn")}
                label="Cancel Request"
                onClick={() => unsendFriendRequest(user.id, setFriendStatus)}
              />
            )}
            {!isCurrentUser && friendStatus === "ACCEPTED" && (
              <div style={{ position: "relative" }}>
                <Button
                  primary
                  className={c("blurpleBtn")}
                  label="Friends"
                  icon={<UserCheck size={16} />}
                  onClick={() => setOpenOptionsMenu((prev) => !prev)}
                />
                {openOptionsMenu && (
                  <div
                    style={{
                      position: "absolute",
                      top: "120%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      zIndex: 9999,
                      width: "max-content",
                      minWidth: "160px",
                    }}
                  >
                    <OptionsMenuWrapper className="text-start">
                      <Button
                        label="Unfriend"
                        icon={<UserX size={16} />}
                        variant="menu"
                        className="text-danger"
                        onClick={() => removeFriend(user.id, setFriendStatus)}
                      />
                      <Button
                        label="Follow"
                        icon={<Eye size={16} />}
                        variant="menu"
                      />
                    </OptionsMenuWrapper>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile Edit Modal */}
      <ProfileEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={user}
        onProfileUpdated={onProfileUpdated}
      />
    </div>
  );
}

export default ProfileCard;
