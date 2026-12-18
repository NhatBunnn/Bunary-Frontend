import { useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import {
  Camera,
  ChevronDown,
  Heart,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  List,
  Menu,
  RefreshCw,
  Send,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useFetcher } from "@/api/fetcher";
import {
  createBunSnap,
  getBunSnapFeed,
  getBunSnapFriends,
  reactBunSnap,
  replyBunSnap,
} from "@/features/bunsnap/api/bunSnapApi";
import styles from "./BunSnap.module.css";

const c = classNames.bind(styles);

const REACTION_EMOJIS = ["❤️", "🔥", "😂", "😍", "👏"];

function formatRelativeTime(isoString) {
  if (!isoString) return "Chưa có snap";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return "Vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} ngày trước`;
}

function mapApiSnap(dto) {
  return {
    id: dto.id,
    friendId: dto.authorId,
    author: dto.authorName || "Người dùng",
    avatar: dto.authorAvatar || null,
    time: formatRelativeTime(dto.createdAt),
    tag: dto.tag || "BunSnap",
    image: dto.imageUrl,
    caption: dto.caption || "",
    reactions: dto.reactions || { "❤️": 0, "🔥": 0, "😂": 0, "😍": 0, "👏": 0 },
    myReaction: dto.myReaction || null,
    comments: (dto.comments || []).map((cm) => ({
      user: cm.user,
      text: cm.text,
    })),
  };
}

function AvatarCircle({ src, name, className }) {
  if (src) {
    return <img src={src} alt={name || "Avatar"} className={className} />;
  }
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  return <div className={c("avatarFallback")}>{initial}</div>;
}

function BunSnap() {
  const { fetcher } = useFetcher();
  const mobileScrollerRef = useRef(null);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [friends, setFriends] = useState([
    { id: "all", name: "Tất cả bạn bè", avatar: null, online: true, lastSeen: "0 bạn bè" },
  ]);
  const [snaps, setSnaps] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState("all");
  const [desktopView, setDesktopView] = useState("feed"); // 'feed' | 'grid'
  const [lightboxId, setLightboxId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [heartPopId, setHeartPopId] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Mobile Locket states
  const [mobileSheet, setMobileSheet] = useState(null); // 'friends' | 'history' | null
  const [customPreview, setCustomPreview] = useState(null);
  const [customFile, setCustomFile] = useState(null);
  const [camZoom, setCamZoom] = useState("1x");
  const [camFlash, setCamFlash] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [camCaption, setCamCaption] = useState("");
  const [facingMode, setFacingMode] = useState("user");
  const [hasLiveCamera, setHasLiveCamera] = useState(false);
  const [streamVersion, setStreamVersion] = useState(0);
  const [isMobileView, setIsMobileView] = useState(
    () => typeof window !== "undefined" && window.innerWidth <= 768
  );

  const notify = (msg) => {
    setToastMsg(msg);
    clearTimeout(window.__bunsnapToast);
    window.__bunsnapToast = setTimeout(() => setToastMsg(""), 2400);
  };

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);
      try {
        const [feedRes, friendsRes] = await Promise.all([
          getBunSnapFeed({ page: 0, size: 20 }, fetcher),
          getBunSnapFriends(fetcher),
        ]);

        if (cancelled) return;

        const apiSnaps = (feedRes?.data?.content || []).map(mapApiSnap);
        const apiFriends = (friendsRes?.data || []).map((f) => ({
          id: f.id,
          name: f.name,
          avatar: f.avatar || null,
          online: true,
          lastSeen: formatRelativeTime(f.lastSnapAt),
        }));

        setAuthRequired(false);
        setSnaps(apiSnaps);
        setFriends([
          {
            id: "all",
            name: "Tất cả bạn bè",
            avatar: null,
            online: true,
            lastSeen: `${apiFriends.length} bạn bè`,
          },
          ...apiFriends,
        ]);
      } catch (err) {
        if (!cancelled) {
          if (err?.statusCode === 401 || err?.status === 401) {
            setAuthRequired(true);
          }
          setSnaps([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [fetcher]);

  // Track mobile viewport changes (including DevTools responsive toggle)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => setIsMobileView(e.matches);
    setIsMobileView(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Start real camera on mobile viewports when available
  useEffect(() => {
    if (!isMobileView || !navigator.mediaDevices?.getUserMedia || customPreview) {
      return;
    }

    let active = true;
    const stopCurrentStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    const startCamera = async () => {
      stopCurrentStream();
      try {
        const videoConstraints = {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        };
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { ...videoConstraints, facingMode: { exact: facingMode } },
            audio: false,
          });
        } catch {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { ...videoConstraints, facingMode: { ideal: facingMode } },
              audio: false,
            });
          } catch {
            stream = await navigator.mediaDevices.getUserMedia({
              video: videoConstraints,
              audio: false,
            });
          }
        }

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const videoTrack = stream.getVideoTracks()[0];
        const caps = videoTrack?.getCapabilities?.();
        if (caps?.width?.max && caps?.height?.max) {
          const minSide = Math.min(720, caps.width.max, caps.height.max);
          await videoTrack
            .applyConstraints({
              width: { min: minSide, ideal: Math.min(caps.width.max, 1920) },
              height: { min: minSide, ideal: Math.min(caps.height.max, 1920) },
            })
            .catch(() => {});
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setHasLiveCamera(true);
        setStreamVersion((v) => v + 1);
      } catch {
        if (active) setHasLiveCamera(false);
      }
    };

    startCamera();

    return () => {
      active = false;
      stopCurrentStream();
    };
  }, [isMobileView, facingMode, customPreview]);

  // Attach stream once <video> is mounted or stream changes
  useEffect(() => {
    const video = videoRef.current;
    if (hasLiveCamera && !customPreview && video && streamRef.current) {
      if (video.srcObject !== streamRef.current) {
        video.srcObject = streamRef.current;
      }
      video.play().catch(() => {});
    }
  }, [hasLiveCamera, streamVersion, customPreview]);

  const filteredSnaps = snaps.filter(
    (s) => selectedFriend === "all" || s.friendId === selectedFriend
  );

  const activeFriendObj = friends.find((f) => f.id === selectedFriend) || friends[0];
  const lightboxSnap = snaps.find((s) => s.id === lightboxId) || null;

  const handleReact = async (snapId, emoji) => {
    setSnaps((prev) =>
      prev.map((s) => {
        if (s.id !== snapId) return s;
        const nextReacts = { ...s.reactions };
        let nextMy = emoji;

        if (s.myReaction === emoji) {
          nextReacts[emoji] = Math.max(0, (nextReacts[emoji] || 1) - 1);
          nextMy = null;
        } else {
          if (s.myReaction) {
            nextReacts[s.myReaction] = Math.max(0, (nextReacts[s.myReaction] || 1) - 1);
          }
          nextReacts[emoji] = (nextReacts[emoji] || 0) + 1;
        }
        return { ...s, reactions: nextReacts, myReaction: nextMy };
      })
    );

    try {
      const res = await reactBunSnap(snapId, emoji, fetcher);
      if (res?.data) {
        const updated = mapApiSnap(res.data);
        setSnaps((prev) => prev.map((s) => (s.id === snapId ? updated : s)));
      }
    } catch {
      notify("Không thể thả cảm xúc lúc này");
    }
  };

  const handleDoubleTap = (snapId) => {
    setHeartPopId(snapId);
    setTimeout(() => setHeartPopId(null), 750);
    const target = snaps.find((s) => s.id === snapId);
    if (target && target.myReaction !== "❤️") {
      handleReact(snapId, "❤️");
    }
  };

  const handleSendReply = async (snapId, prefix = "") => {
    const key = prefix + snapId;
    const text = (replyDrafts[key] || "").trim();
    if (!text) return;

    const target = snaps.find((s) => s.id === snapId);
    setReplyDrafts((prev) => ({ ...prev, [key]: "" }));

    try {
      const res = await replyBunSnap(snapId, text, fetcher);
      if (res?.data) {
        const updated = mapApiSnap(res.data);
        setSnaps((prev) => prev.map((s) => (s.id === snapId ? updated : s)));
      }
      if (target) notify(`Đã gửi phản hồi tới ${target.author}`);
    } catch {
      notify("Không thể gửi phản hồi");
    }
  };

  const scrollToMobilePage = (pageIndex) => {
    const el = mobileScrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: pageIndex * el.clientHeight, behavior: "smooth" });
  };

  const cropSquareToJpegBlob = (source, srcWidth, srcHeight) =>
    new Promise((resolve) => {
      if (!srcWidth || !srcHeight) {
        resolve(null);
        return;
      }
      const srcSize = Math.min(srcWidth, srcHeight);
      const sx = (srcWidth - srcSize) / 2;
      const sy = (srcHeight - srcSize) / 2;
      const outSize = Math.min(srcSize, 1080);

      const canvas = document.createElement("canvas");
      canvas.width = outSize;
      canvas.height = outSize;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(source, sx, sy, srcSize, srcSize, 0, 0, outSize, outSize);
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.9);
    });

  const captureVideoBlob = async () => {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (typeof window !== "undefined" && "ImageCapture" in window && track?.readyState === "live") {
      try {
        const imageCapture = new window.ImageCapture(track);
        const photoBlob = await imageCapture.takePhoto();
        if (photoBlob && typeof createImageBitmap === "function") {
          const bitmap = await createImageBitmap(photoBlob);
          try {
            const blob = await cropSquareToJpegBlob(bitmap, bitmap.width, bitmap.height);
            if (blob) return blob;
          } finally {
            bitmap.close?.();
          }
        }
      } catch {
        // Fallback to video frame capture if takePhoto is unsupported
      }
    }

    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      return null;
    }
    return cropSquareToJpegBlob(video, video.videoWidth, video.videoHeight);
  };

  const handleCaptureSnap = async () => {
    if (isUploading) return;
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 240);

    try {
      setIsUploading(true);
      let uploadFile = customFile;
      if (!uploadFile && hasLiveCamera) {
        const blob = await captureVideoBlob();
        if (blob) {
          uploadFile = new File([blob], `bunsnap-${Date.now()}.jpg`, { type: "image/jpeg" });
        }
      }

      if (!uploadFile) {
        notify("Hãy bật camera hoặc chọn ảnh từ máy để đăng");
        return;
      }

      const formData = new FormData();
      formData.append("image", uploadFile);
      if (camCaption.trim()) {
        formData.append("caption", camCaption.trim());
      }

      const res = await createBunSnap(formData, fetcher);
      if (res?.data) {
        const created = mapApiSnap(res.data);
        setSnaps((prev) => [created, ...prev]);
        setCamCaption("");
        setCustomPreview(null);
        setCustomFile(null);
        notify("Đã đăng BunSnap lên Cloudflare R2");
        setTimeout(() => scrollToMobilePage(1), 260);
      }
    } catch (err) {
      notify(err?.message || "Tải ảnh lên BunSnap thất bại");
    } finally {
      setIsUploading(false);
    }
  };

  const handlePickGalleryFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomFile(file);
    setCustomPreview(URL.createObjectURL(file));
  };

  const cycleZoom = () => {
    const order = ["1x", "2x", "0.5x"];
    setCamZoom(order[(order.indexOf(camZoom) + 1) % order.length]);
  };

  const openSidebarMenu = () => {
    window.dispatchEvent(new CustomEvent("bunsnap:open-menu"));
  };

  const camZoomScale =
    camZoom === "2x" ? "scale(1.3)" : camZoom === "0.5x" ? "scale(0.92)" : "scale(1)";

  return (
    <>
      {/* =====================================================
          1. DESKTOP VIEW (> 768px): Chỉ lướt xem ảnh & tương tác
         ===================================================== */}
      <div className={c("desktopShell")}>
        <header className={c("topHeader")}>
          <div>
            <h1 className={c("pageTitle")}>BunSnap</h1>
            <p className={c("pageSub")}>
              {selectedFriend === "all"
                ? "Khoảnh khắc từ bạn bè — lướt xem, thả cảm xúc và trò chuyện"
                : `Đang xem ảnh của ${activeFriendObj?.name}`}
            </p>
          </div>

          <div className={c("segmented")}>
            <button
              type="button"
              className={c("segBtn", { segBtnActive: desktopView === "feed" })}
              onClick={() => setDesktopView("feed")}
            >
              <List size={15} />
              <span>Dòng thời gian</span>
            </button>
            <button
              type="button"
              className={c("segBtn", { segBtnActive: desktopView === "grid" })}
              onClick={() => setDesktopView("grid")}
            >
              <LayoutGrid size={15} />
              <span>Lưới ảnh</span>
            </button>
          </div>
        </header>

        <div className={c("desktopBody")}>
          <div>
            {loading ? (
              <div className={c("emptyState")}>
                <p style={{ fontWeight: 600, color: "#0f172a", margin: 0 }}>
                  Đang tải BunSnap...
                </p>
              </div>
            ) : authRequired ? (
              <div className={c("emptyState")}>
                <p style={{ fontWeight: 700, color: "#0f172a", marginBottom: 4 }}>
                  Bạn chưa đăng nhập
                </p>
                <p style={{ fontSize: "0.86rem", margin: 0 }}>
                  Vui lòng đăng nhập để xem và tương tác BunSnap cùng bạn bè.
                </p>
              </div>
            ) : filteredSnaps.length === 0 ? (
              <div className={c("emptyState")}>
                <p style={{ fontWeight: 700, color: "#0f172a", marginBottom: 4 }}>
                  Chưa có BunSnap nào
                </p>
                <p style={{ fontSize: "0.86rem", margin: 0 }}>
                  Hãy mở trên điện thoại để chụp và chia sẻ khoảnh khắc đầu tiên!
                </p>
              </div>
            ) : desktopView === "grid" ? (
              <div className={c("gridColumn")}>
                {filteredSnaps.map((snap) => (
                  <div
                    key={snap.id}
                    className={c("gridTile")}
                    onClick={() => setLightboxId(snap.id)}
                  >
                    <img src={snap.image} alt={snap.caption} />
                    <div className={c("gridTileOverlay")}>
                      <div className={c("gridTileAuthor")}>
                        {snap.author} · {snap.time}
                      </div>
                      <div className={c("gridTileCaption")}>{snap.caption}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={c("feedColumn")}>
                {filteredSnaps.map((snap) => (
                  <article key={snap.id} className={c("snapCard")}>
                    <div className={c("cardHeader")}>
                      <div className={c("authorRow")}>
                        <AvatarCircle
                          src={snap.avatar}
                          name={snap.author}
                          className={c("authorAvatar")}
                        />
                        <div>
                          <div className={c("authorName")}>{snap.author}</div>
                          <div className={c("authorTime")}>{snap.time}</div>
                        </div>
                      </div>
                      <span className={c("tagPill")}>{snap.tag}</span>
                    </div>

                    <div
                      className={c("photoWrapper")}
                      onDoubleClick={() => handleDoubleTap(snap.id)}
                    >
                      <img src={snap.image} alt={snap.caption} />
                      {snap.caption && (
                        <div className={c("captionOverlay")}>{snap.caption}</div>
                      )}
                      {heartPopId === snap.id && (
                        <Heart
                          size={72}
                          fill="#ef4444"
                          className={c("heartPop")}
                        />
                      )}
                    </div>

                    <div className={c("cardActions")}>
                      <div className={c("reactGroup")}>
                        {REACTION_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            className={c("reactPill", {
                              reactPillActive: snap.myReaction === em,
                            })}
                            onClick={() => handleReact(snap.id, em)}
                          >
                            <span>{em}</span>
                            <span>{snap.reactions[em] || 0}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {snap.comments.length > 0 && (
                      <div className={c("commentsBox")}>
                        {snap.comments.map((cm, idx) => (
                          <div key={idx} className={c("commentItem")}>
                            <strong>{cm.user}:</strong> {cm.text}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className={c("replyRow")}>
                      <input
                        type="text"
                        className={c("replyInput")}
                        placeholder={`Gửi phản hồi tới ${snap.author}...`}
                        value={replyDrafts[snap.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [snap.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSendReply(snap.id);
                        }}
                      />
                      <button
                        type="button"
                        className={c("replySendBtn")}
                        onClick={() => handleSendReply(snap.id)}
                      >
                        <Send size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar: Khám phá & Bạn bè Online */}
          <aside className={c("desktopSide")}>
            <div className={c("sideCard")}>
              <div className={c("sideHeadRow")}>
                <h2 className={c("sideTitle")}>Khám phá</h2>
              </div>

              <button
                type="button"
                className={c("discoverItem")}
                onClick={() => setSelectedFriend("all")}
              >
                <span className={c("discoverLeft")}>
                  <Images size={16} color="#5865f2" />
                  <span>Bảng tin Snaps</span>
                </span>
                <span className={c("discoverBadge")}>{snaps.length}</span>
              </button>

              <div className={c("sideHeadRow")}>
                <h2 className={c("sideTitle")}>Bạn bè</h2>
                <span className={c("sideOnlineLabel")}>Online</span>
              </div>

              <div className={c("sideFriendList")}>
                {friends.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={c("sideFriendRow", {
                      sideFriendRowActive: selectedFriend === f.id,
                    })}
                    onClick={() => setSelectedFriend(f.id)}
                  >
                    <div className={c("sideAvatarWrap")}>
                      <AvatarCircle src={f.avatar} name={f.name} />
                      {f.online && <span className={c("onlineDot")} />}
                    </div>
                    <div className={c("sideFriendMeta")}>
                      <div className={c("sideFriendName")}>{f.name}</div>
                      <div className={c("sideFriendTime")}>{f.lastSeen}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Desktop Lightbox Modal */}
      {lightboxSnap && (
        <div
          className={c("modalBackdrop")}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxId(null);
          }}
        >
          <div className={c("lightboxCard")}>
            <div className={c("lightboxPhoto")}>
              <img src={lightboxSnap.image} alt={lightboxSnap.caption} />
              {lightboxSnap.caption && (
                <div className={c("captionOverlay")}>{lightboxSnap.caption}</div>
              )}
            </div>

            <div className={c("lightboxSide")}>
              <div>
                <div className={c("cardHeader")}>
                  <div className={c("authorRow")}>
                    <AvatarCircle
                      src={lightboxSnap.avatar}
                      name={lightboxSnap.author}
                      className={c("authorAvatar")}
                    />
                    <div>
                      <div className={c("authorName")}>{lightboxSnap.author}</div>
                      <div className={c("authorTime")}>
                        {lightboxSnap.time} · {lightboxSnap.tag}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={c("iconActionBtn")}
                    onClick={() => setLightboxId(null)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className={c("reactGroup")} style={{ marginBottom: 14 }}>
                  {REACTION_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className={c("reactPill", {
                        reactPillActive: lightboxSnap.myReaction === em,
                      })}
                      onClick={() => handleReact(lightboxSnap.id, em)}
                    >
                      <span>{em}</span>
                      <span>{lightboxSnap.reactions[em] || 0}</span>
                    </button>
                  ))}
                </div>

                <div
                  className={c("commentsBox")}
                  style={{ maxHeight: 220, overflowY: "auto" }}
                >
                  {lightboxSnap.comments.length === 0 ? (
                    <p style={{ fontSize: "0.84rem", color: "#94a3b8" }}>
                      Chưa có phản hồi nào.
                    </p>
                  ) : (
                    lightboxSnap.comments.map((cm, idx) => (
                      <div key={idx} className={c("commentItem")}>
                        <strong>{cm.user}:</strong> {cm.text}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className={c("replyRow")}>
                <input
                  type="text"
                  className={c("replyInput")}
                  placeholder={`Gửi phản hồi tới ${lightboxSnap.author}...`}
                  value={replyDrafts["lb_" + lightboxSnap.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      ["lb_" + lightboxSnap.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendReply(lightboxSnap.id, "lb_");
                  }}
                />
                <button
                  type="button"
                  className={c("replySendBtn")}
                  onClick={() => handleSendReply(lightboxSnap.id, "lb_")}
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          2. MOBILE LOCKET MODE (<= 768px): Ẩn Header, nút mở Sidebar
         ===================================================== */}
      <div className={c("mobileLocketShell")}>
        {/* Top Floating Bar */}
        <div className={c("locketTopbar")}>
          <button
            type="button"
            className={c("locketCircleBtn")}
            onClick={openSidebarMenu}
            title="Mở Menu"
          >
            <Menu size={18} />
          </button>

          <button
            type="button"
            className={c("locketFriendsPill")}
            onClick={() => setMobileSheet("friends")}
          >
            <Users size={15} color="#fbbf24" />
            <span>{activeFriendObj?.name || "Tất cả bạn bè"}</span>
            <ChevronDown size={14} />
          </button>

          <button
            type="button"
            className={c("locketCircleBtn")}
            onClick={() => setMobileSheet("history")}
            title="Lịch sử lưới"
          >
            <LayoutGrid size={18} />
          </button>
        </div>

        {/* Hidden File Input for Gallery Pick */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handlePickGalleryFile}
        />

        {/* Vertical Scroll-Snap Pages */}
        <div ref={mobileScrollerRef} className={c("locketScroller")}>
          {/* Page 0: Locket Camera Viewfinder */}
          <section className={c("locketPage")}>
            <div className={c("locketCenterStage")}>
              <div className={c("locketFrame")}>
                {customPreview ? (
                  <img
                    src={customPreview}
                    alt="Xem trước ảnh"
                    style={{ transform: camZoomScale }}
                  />
                ) : hasLiveCamera ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      transform: `${camZoomScale}${facingMode === "user" ? " scaleX(-1)" : ""}`,
                    }}
                  />
                ) : (
                  <div
                    className={c("camPlaceholder")}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera size={36} />
                    <span>Chạm biểu tượng ảnh bên dưới để chọn ảnh từ máy</span>
                  </div>
                )}
                {isFlashing && <div className={c("camFlash")} />}

                <div className={c("camTopControls")}>
                  <button
                    type="button"
                    className={c("camMiniPill")}
                    onClick={() => setCamFlash((v) => !v)}
                  >
                    <Zap
                      size={13}
                      color={camFlash ? "#fbbf24" : "#ffffff"}
                      fill={camFlash ? "#fbbf24" : "none"}
                    />
                    <span>{camFlash ? "ON" : "OFF"}</span>
                  </button>

                  <button
                    type="button"
                    className={c("camMiniPill")}
                    onClick={cycleZoom}
                  >
                    {camZoom}
                  </button>
                </div>

                <div className={c("camCaptionWrap")}>
                  <input
                    type="text"
                    className={c("camCaptionInput")}
                    placeholder="Thêm chú thích..."
                    value={camCaption}
                    onChange={(e) => setCamCaption(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className={c("camControlsRow")}>
              <button
                type="button"
                className={c("camSideBtn")}
                onClick={() => fileInputRef.current?.click()}
                title="Chọn ảnh từ máy"
              >
                <ImageIcon size={20} />
              </button>

              <button
                type="button"
                className={c("shutterBtn")}
                onClick={handleCaptureSnap}
                disabled={isUploading}
                title="Chụp & Gửi BunSnap"
              >
                <div className={c("shutterInner")} />
              </button>

              <button
                type="button"
                className={c("camSideBtn")}
                onClick={() => {
                  setCustomPreview(null);
                  setCustomFile(null);
                  if (hasLiveCamera) {
                    setFacingMode((m) => (m === "environment" ? "user" : "environment"));
                  }
                }}
                title="Đổi camera"
              >
                <RefreshCw size={20} />
              </button>
            </div>

            <button
              type="button"
              className={c("historyHintBtn")}
              onClick={() => scrollToMobilePage(1)}
            >
              <span>Lịch sử ({filteredSnaps.length})</span>
              <ChevronDown size={16} />
            </button>
          </section>

          {/* Pages 1..N: Vertical Snap Feed */}
          {filteredSnaps.map((snap) => (
            <section key={snap.id} className={c("locketPage")}>
              <div className={c("locketCenterStage")}>
                <div
                  className={c("locketFrame")}
                  onDoubleClick={() => handleDoubleTap(snap.id)}
                >
                  <img src={snap.image} alt={snap.caption} />
                  {snap.caption && (
                    <div className={c("captionOverlay")}>{snap.caption}</div>
                  )}
                  {heartPopId === snap.id && (
                    <Heart
                      size={72}
                      fill="#ef4444"
                      className={c("heartPop")}
                    />
                  )}
                </div>

                <div className={c("locketSenderRow")}>
                  <AvatarCircle src={snap.avatar} name={snap.author} />
                  <span className={c("locketSenderName")}>{snap.author}</span>
                  <span className={c("locketSenderTime")}>· {snap.time}</span>
                </div>
              </div>

              <div className={c("locketBottomBar")}>
                <div className={c("locketReplyBar")}>
                  <input
                    type="text"
                    placeholder="Gửi tin nhắn..."
                    value={replyDrafts["mob_" + snap.id] || ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        ["mob_" + snap.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSendReply(snap.id, "mob_");
                    }}
                  />
                  <div className={c("locketEmojiRow")}>
                    {["❤️", "🔥", "😂", "😍"].map((em) => (
                      <button
                        key={em}
                        type="button"
                        className={c("locketEmojiBtn", {
                          locketEmojiBtnActive: snap.myReaction === em,
                        })}
                        onClick={() => handleReact(snap.id, em)}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={c("locketNavDock")}>
                  <button
                    type="button"
                    className={c("locketCircleBtn")}
                    onClick={() => setMobileSheet("history")}
                    title="Xem dạng lưới"
                  >
                    <LayoutGrid size={18} />
                  </button>

                  <button
                    type="button"
                    className={c("locketCamFab")}
                    onClick={() => scrollToMobilePage(0)}
                    title="Về Camera"
                  >
                    <Camera size={20} />
                  </button>

                  <button
                    type="button"
                    className={c("locketCircleBtn")}
                    onClick={() => setMobileSheet("friends")}
                    title="Bạn bè"
                  >
                    <Users size={18} />
                  </button>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Sheet: Chọn bạn bè */}
        {mobileSheet === "friends" && (
          <div className={c("mobileSheet")}>
            <div className={c("sheetHead")}>
              <span className={c("sheetTitle")}>Bạn bè</span>
              <button
                type="button"
                className={c("locketCircleBtn")}
                onClick={() => setMobileSheet(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className={c("sheetFriendList")}>
              {friends.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={c("sheetFriendRow", {
                    sheetFriendRowActive: selectedFriend === f.id,
                  })}
                  onClick={() => {
                    setSelectedFriend(f.id);
                    setMobileSheet(null);
                  }}
                >
                  <AvatarCircle src={f.avatar} name={f.name} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                      {f.name}
                    </div>
                    <div style={{ fontSize: "0.76rem", color: "#a1a1aa" }}>
                      {f.lastSeen}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sheet: Lịch sử lưới 3 cột */}
        {mobileSheet === "history" && (
          <div className={c("mobileSheet")}>
            <div className={c("sheetHead")}>
              <span className={c("sheetTitle")}>Lịch sử BunSnap</span>
              <button
                type="button"
                className={c("locketCircleBtn")}
                onClick={() => setMobileSheet(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className={c("locketHistoryGrid")}>
              {filteredSnaps.map((s, idx) => (
                <div
                  key={s.id}
                  className={c("locketHistoryTile")}
                  onClick={() => {
                    setMobileSheet(null);
                    scrollToMobilePage(idx + 1);
                  }}
                >
                  <img src={s.image} alt={s.caption} />
                  <span>{s.author}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toastMsg && <div className={c("toast")}>{toastMsg}</div>}
    </>
  );
}

export default BunSnap;
