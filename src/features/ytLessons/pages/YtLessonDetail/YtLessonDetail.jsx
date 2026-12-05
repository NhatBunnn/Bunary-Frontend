import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import classNames from "classnames/bind";
import {
  ArrowLeft,
  Captions,
  CheckCircle2,
  Headphones,
  HelpCircle,
  Languages,
  Mic,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import styles from "./YtLessonDetail.module.css";
import YouTubePlayer from "../../components/YouTubePlayer";
import SentenceItem from "../../components/SentenceItem";
import { fetchYtLessonDetail, fetchYtLessons } from "../../services/ytLessonApi";

const cx = classNames.bind(styles);

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function findActiveIndices(sentences, time) {
  if (!sentences || sentences.length === 0) {
    return { sentenceIdx: -1, wordIdx: -1 };
  }

  let lo = 0;
  let hi = sentences.length - 1;
  let sentenceIdx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const s = sentences[mid];
    if (time < s.start) {
      hi = mid - 1;
    } else if (time > s.end) {
      lo = mid + 1;
    } else {
      sentenceIdx = mid;
      break;
    }
  }

  if (sentenceIdx === -1) return { sentenceIdx: -1, wordIdx: -1 };

  const words = sentences[sentenceIdx].words || [];
  let wordIdx = -1;
  for (let i = 0; i < words.length; i++) {
    // Chọn từ cuối cùng có thời điểm bắt đầu <= time để không bị kẹt ở từ trước có `e` bị chồng lấn
    if (time >= words[i].s) {
      wordIdx = i;
    } else {
      break;
    }
  }

  return { sentenceIdx, wordIdx };
}

function YtLessonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);

  const [lesson, setLesson] = useState(null);
  const [otherLessons, setOtherLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    fetchYtLessonDetail(id)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError("Không tìm thấy bài học này.");
          setLesson(null);
        } else {
          setLesson(data);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err?.response?.data?.message || "Không tải được chi tiết bài học."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetchYtLessons({ size: 20 })
      .then((pageData) => {
        if (!cancelled) {
          setOtherLessons(Array.isArray(pageData?.content) ? pageData.content : []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const sentences = useMemo(() => lesson?.sentences || [], [lesson]);

  const [mode, setMode] = useState("subtitles");
  const [rightTab, setRightTab] = useState("transcript"); // transcript | lessons
  const [showTranslation, setShowTranslation] = useState(true);
  const [showIpa, setShowIpa] = useState(false);
  const [transcriptQuery, setTranscriptQuery] = useState("");

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loopSentence, setLoopSentence] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [dictationIdx, setDictationIdx] = useState(0);
  const [dictationInput, setDictationInput] = useState("");
  const [dictationChecked, setDictationChecked] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(lesson?.durationSeconds || 0);
    setDictationIdx(0);
    setDictationInput("");
    setDictationChecked(false);
    setTranscriptQuery("");
  }, [lesson?.id, lesson?.durationSeconds]);

  const { sentenceIdx: activeSentenceIdx, wordIdx: activeWordIdx } = useMemo(
    () => findActiveIndices(sentences, currentTime),
    [sentences, currentTime]
  );

  const activeSentence =
    activeSentenceIdx >= 0 ? sentences[activeSentenceIdx] : sentences[0] || null;

  const filteredSentences = useMemo(() => {
    const q = transcriptQuery.trim().toLowerCase();
    if (!q) return sentences;
    return sentences.filter(
      (s) =>
        s.text.toLowerCase().includes(q) ||
        (s.translation && s.translation.toLowerCase().includes(q))
    );
  }, [sentences, transcriptQuery]);

  useEffect(() => {
    if (!isPlaying) return undefined;

    const timer = setInterval(() => {
      const t = playerRef.current?.getCurrentTime?.() ?? 0;
      setCurrentTime(t);

      if (loopSentence && activeSentence && t >= activeSentence.end) {
        playerRef.current?.seekTo?.(activeSentence.start);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [isPlaying, loopSentence, activeSentence]);

  const handlePlayerReady = useCallback((target) => {
    const d = target?.getDuration?.();
    if (d && d > 0) setDuration(d);
  }, []);

  const handlePlayerStateChange = useCallback((state) => {
    if (state === 1) setIsPlaying(true);
    else if (state === 2 || state === 0) setIsPlaying(false);
  }, []);

  const togglePlay = () => {
    if (isPlaying) playerRef.current?.pause?.();
    else playerRef.current?.play?.();
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    playerRef.current?.setMuted?.(next);
  };

  const handleRateChange = (rate) => {
    setPlaybackRate(rate);
    playerRef.current?.setPlaybackRate?.(rate);
  };

  const seekToTime = useCallback((sec) => {
    setCurrentTime(sec);
    playerRef.current?.seekTo?.(sec);
    playerRef.current?.play?.();
  }, []);

  const handleSelectSentence = useCallback(
    (sentence) => {
      seekToTime(sentence.start);
    },
    [seekToTime]
  );

  const jumpSentence = (delta) => {
    if (!sentences.length) return;
    const baseIdx = activeSentenceIdx >= 0 ? activeSentenceIdx : 0;
    const nextIdx = Math.max(0, Math.min(sentences.length - 1, baseIdx + delta));
    seekToTime(sentences[nextIdx].start);
  };

  const handleSeekBar = (e) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    playerRef.current?.seekTo?.(val);
  };

  const currentDictationSentence = sentences[dictationIdx] || sentences[0];
  const normalizeWord = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
  const dictationExpectedWords = currentDictationSentence
    ? currentDictationSentence.text.split(/\s+/)
    : [];
  const dictationUserWords = dictationInput.trim()
    ? dictationInput.trim().split(/\s+/)
    : [];

  if (loading) {
    return (
      <div className={cx("page")}>
        <header className={cx("header")}>
          <div className={cx("headerInner")}>
            <button
              type="button"
              className={cx("backBtn")}
              onClick={() => navigate("/yt-lessons")}
            >
              <ArrowLeft size={16} />
              <span>Danh sách</span>
            </button>
          </div>
        </header>
        <div className={cx("emptySmall")} style={{ padding: "48px 16px" }}>
          Đang tải bài học...
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className={cx("page")}>
        <header className={cx("header")}>
          <div className={cx("headerInner")}>
            <button
              type="button"
              className={cx("backBtn")}
              onClick={() => navigate("/yt-lessons")}
            >
              <ArrowLeft size={16} />
              <span>Danh sách</span>
            </button>
          </div>
        </header>
        <div className={cx("emptySmall")} style={{ padding: "48px 16px" }}>
          {error || "Không tìm thấy bài học."}
        </div>
      </div>
    );
  }

  return (
    <div className={cx("page")}>
      {/* Sticky Bunary-style Header */}
      <header className={cx("header")}>
        <div className={cx("headerInner")}>
          <div className={cx("headerLeft")}>
            <button
              type="button"
              className={cx("backBtn")}
              onClick={() => navigate("/yt-lessons")}
            >
              <ArrowLeft size={16} />
              <span>Danh sách</span>
            </button>
            <div className={cx("titleBlock")}>
              <span className={cx("levelPill")}>{lesson.level}</span>
              <h1 className={cx("lessonTitle")} title={lesson.title}>
                {lesson.title}
              </h1>
            </div>
          </div>

          <nav className={cx("modeTabs")}>
            <button
              type="button"
              className={cx("modeTab", { active: mode === "subtitles" })}
              onClick={() => setMode("subtitles")}
            >
              <Captions size={15} />
              <span>Nghe & Phụ đề</span>
            </button>
            <button
              type="button"
              className={cx("modeTab", { active: mode === "dictation" })}
              onClick={() => setMode("dictation")}
            >
              <Headphones size={15} />
              <span>Chép chính tả</span>
            </button>
            <button
              type="button"
              className={cx("modeTab", { active: mode === "shadowing" })}
              onClick={() => setMode("shadowing")}
            >
              <Mic size={15} />
              <span>Luyện nói</span>
            </button>
            <button
              type="button"
              className={cx("modeTab", { active: mode === "quiz" })}
              onClick={() => setMode("quiz")}
            >
              <HelpCircle size={15} />
              <span>Quiz</span>
            </button>
          </nav>

          <div className={cx("headerActions")}>
            <button
              type="button"
              className={cx("pillToggle", { active: showTranslation })}
              onClick={() => setShowTranslation((v) => !v)}
            >
              <Languages size={14} />
              <span>Dịch</span>
            </button>
            <button
              type="button"
              className={cx("pillToggle", { active: showIpa })}
              onClick={() => setShowIpa((v) => !v)}
            >
              <span>IPA</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className={cx("container")}>
        <div className={cx("workspace")}>
          {/* Left Column: Video + Controls + Live Focus Card */}
          <section className={cx("leftPane")}>
            <div className={cx("videoCard")}>
              <div className={cx("videoBox")}>
                <YouTubePlayer
                  ref={playerRef}
                  youtubeId={lesson.youtubeId}
                  onReady={handlePlayerReady}
                  onStateChange={handlePlayerStateChange}
                />
              </div>

              {/* Floating Media Controls */}
              <div className={cx("controlsBar")}>
                <div className={cx("controlsLeft")}>
                  <button
                    type="button"
                    className={cx("playBtn")}
                    onClick={togglePlay}
                    title={isPlaying ? "Tạm dừng" : "Phát"}
                  >
                    {isPlaying ? (
                      <Pause size={17} fill="currentColor" />
                    ) : (
                      <Play size={17} fill="currentColor" />
                    )}
                  </button>
                  <button
                    type="button"
                    className={cx("iconBtn")}
                    onClick={() => jumpSentence(-1)}
                    title="Câu trước"
                  >
                    <SkipBack size={17} />
                  </button>
                  <button
                    type="button"
                    className={cx("iconBtn")}
                    onClick={() => jumpSentence(1)}
                    title="Câu tiếp theo"
                  >
                    <SkipForward size={17} />
                  </button>
                  <button
                    type="button"
                    className={cx("iconBtn", { iconBtnActive: loopSentence })}
                    onClick={() => setLoopSentence((v) => !v)}
                    title="Lặp lại câu hiện tại"
                  >
                    <Repeat size={16} />
                  </button>
                  <button
                    type="button"
                    className={cx("iconBtn")}
                    onClick={toggleMute}
                    title={isMuted ? "Bật tiếng" : "Tắt tiếng"}
                  >
                    {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  </button>
                </div>

                <div className={cx("seekGroup")}>
                  <span className={cx("timeText")}>{formatTime(currentTime)}</span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={Math.min(currentTime, duration || 100)}
                    onChange={handleSeekBar}
                    className={cx("seekSlider")}
                  />
                  <span className={cx("timeText")}>{formatTime(duration)}</span>
                </div>

                <div className={cx("speedGroup")}>
                  {[0.75, 1, 1.25].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      className={cx("speedBtn", {
                        active: playbackRate === rate,
                      })}
                      onClick={() => handleRateChange(rate)}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Sentence Focus Card (Bunary Light Card) */}
            <div className={cx("focusCard")}>
              <div className={cx("focusCardTop")}>
                <span className={cx("focusBadge")}>
                  {activeSentence
                    ? `Câu ${activeSentence.idx + 1} / ${sentences.length}`
                    : "Sẵn sàng"}
                </span>
                {activeSentence && (
                  <button
                    type="button"
                    className={cx("loopInlineBtn", { active: loopSentence })}
                    onClick={() => setLoopSentence((v) => !v)}
                  >
                    <Repeat size={13} />
                    <span>{loopSentence ? "Đang lặp câu" : "Lặp câu này"}</span>
                  </button>
                )}
              </div>

              {mode === "dictation" ? (
                <div className={cx("focusEmpty")}>
                  Đang ở chế độ Chép chính tả — hãy nghe và nhập câu #{dictationIdx + 1} ở khung bên phải.
                </div>
              ) : activeSentence ? (
                <div className={cx("focusContent")}>
                  <div className={cx("focusWords")}>
                    {activeSentence.words.map((wordObj, idx) => (
                      <span
                        key={idx}
                        className={cx("focusWord", {
                          focusWordActive:
                            activeSentenceIdx >= 0 && idx === activeWordIdx,
                        })}
                        onClick={() => seekToTime(wordObj.s)}
                      >
                        {wordObj.w}
                      </span>
                    ))}
                  </div>
                  {showIpa && (
                    <div className={cx("focusIpa")}>
                      {activeSentence.words
                        .map((w) => w.ipa)
                        .filter(Boolean)
                        .join(" ")}
                    </div>
                  )}
                  {showTranslation && (
                    <div className={cx("focusTrans")}>
                      {activeSentence.translation}
                    </div>
                  )}
                </div>
              ) : (
                <div className={cx("focusEmpty")}>Nhấn Play để bắt đầu theo dõi phụ đề.</div>
              )}
            </div>
          </section>

          {/* Right Column: Timeline Transcript / Practice */}
          <aside className={cx("rightPane")}>
            {mode === "dictation" && currentDictationSentence ? (
              <div className={cx("dictationPanel")}>
                <div className={cx("dictationHeader")}>
                  <span>
                    Câu {dictationIdx + 1} / {sentences.length}
                  </span>
                  <button
                    type="button"
                    className={cx("replayBtn")}
                    onClick={() => seekToTime(currentDictationSentence.start)}
                  >
                    <RotateCcw size={14} />
                    Nghe lại
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={dictationInput}
                  onChange={(e) => {
                    setDictationInput(e.target.value);
                    setDictationChecked(false);
                  }}
                  placeholder="Nghe audio và gõ lại những gì bạn nghe được..."
                  className={cx("dictationTextarea")}
                />

                <div className={cx("dictationActions")}>
                  <button
                    type="button"
                    className={cx("primaryBtn")}
                    onClick={() => setDictationChecked(true)}
                  >
                    <CheckCircle2 size={16} />
                    Kiểm tra
                  </button>
                  <div className={cx("dictationNav")}>
                    <button
                      type="button"
                      disabled={dictationIdx === 0}
                      onClick={() => {
                        const prev = dictationIdx - 1;
                        setDictationIdx(prev);
                        setDictationInput("");
                        setDictationChecked(false);
                        seekToTime(sentences[prev].start);
                      }}
                      className={cx("navSmallBtn")}
                    >
                      Trước
                    </button>
                    <button
                      type="button"
                      disabled={dictationIdx >= sentences.length - 1}
                      onClick={() => {
                        const next = dictationIdx + 1;
                        setDictationIdx(next);
                        setDictationInput("");
                        setDictationChecked(false);
                        seekToTime(sentences[next].start);
                      }}
                      className={cx("navSmallBtn")}
                    >
                      Sau
                    </button>
                  </div>
                </div>

                {dictationChecked && (
                  <div className={cx("dictationResult")}>
                    <div className={cx("resultLabel")}>Đáp án đối chiếu:</div>
                    <div className={cx("resultWords")}>
                      {dictationExpectedWords.map((expected, i) => {
                        const userW = dictationUserWords[i] || "";
                        const isOk =
                          normalizeWord(userW) === normalizeWord(expected);
                        return (
                          <span
                            key={i}
                            className={cx("resultWord", isOk ? "ok" : "wrong")}
                          >
                            {expected}
                          </span>
                        );
                      })}
                    </div>
                    <div className={cx("resultTrans")}>
                      {currentDictationSentence.translation}
                    </div>
                  </div>
                )}
              </div>
            ) : mode === "shadowing" || mode === "quiz" ? (
              <div className={cx("comingSoonBox")}>
                <h3>
                  {mode === "shadowing" ? "Luyện nói Shadowing" : "Quiz đọc hiểu"}
                </h3>
                <p>
                  Sẽ dùng chung dữ liệu transcript này để luyện nói nhại từng câu
                  hoặc làm trắc nghiệm.
                </p>
                <button
                  type="button"
                  className={cx("primaryBtn")}
                  onClick={() => setMode("subtitles")}
                >
                  Quay lại Nghe & Phụ đề
                </button>
              </div>
            ) : (
              <>
                <div className={cx("rightHeader")}>
                  <div className={cx("rightTabs")}>
                    <button
                      type="button"
                      className={cx("rightTab", {
                        active: rightTab === "transcript",
                      })}
                      onClick={() => setRightTab("transcript")}
                    >
                      Transcript ({sentences.length})
                    </button>
                    <button
                      type="button"
                      className={cx("rightTab", {
                        active: rightTab === "lessons",
                      })}
                      onClick={() => setRightTab("lessons")}
                    >
                      Bài học khác
                    </button>
                  </div>
                </div>

                {rightTab === "transcript" ? (
                  <>
                    <div className={cx("searchSubWrap")}>
                      <Search size={14} className={cx("searchSubIcon")} />
                      <input
                        type="text"
                        value={transcriptQuery}
                        onChange={(e) => setTranscriptQuery(e.target.value)}
                        placeholder="Tìm câu trong transcript..."
                        className={cx("searchSubInput")}
                      />
                    </div>

                    <div className={cx("sentenceList")}>
                      {filteredSentences.map((s) => (
                        <SentenceItem
                          key={s.idx}
                          sentence={s}
                          isActive={s.idx === activeSentenceIdx}
                          activeWordIdx={
                            s.idx === activeSentenceIdx ? activeWordIdx : -1
                          }
                          showTranslation={showTranslation}
                          showIpa={showIpa}
                          autoScroll={isPlaying && !transcriptQuery.trim()}
                          onSelectSentence={handleSelectSentence}
                          onSelectWord={seekToTime}
                        />
                      ))}
                      {filteredSentences.length === 0 && (
                        <div className={cx("emptySmall")}>
                          Không tìm thấy câu nào khớp "{transcriptQuery}".
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className={cx("recommendList")}>
                    {otherLessons.map((item) => (
                      <div
                        key={item.id}
                        className={cx("recItem", {
                          recActive: item.id === lesson.id,
                        })}
                        onClick={() => navigate(`/yt-lessons/${item.id}`)}
                      >
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className={cx("recThumb")}
                        />
                        <div className={cx("recInfo")}>
                          <div className={cx("recTitle")}>{item.title}</div>
                          <div className={cx("recMeta")}>
                            {item.channelName} • {item.level}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

export default YtLessonDetail;
