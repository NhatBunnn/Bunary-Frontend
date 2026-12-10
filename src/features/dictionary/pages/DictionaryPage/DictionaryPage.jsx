import React, { useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import {
  Search,
  Volume2,
  BookMarked,
  Sparkles,
  Clock,
  X,
  Image as ImageIcon,
  MessageSquareQuote,
  Loader2,
  BookOpen,
} from "lucide-react";
import { useFetcher } from "@api/fetcher";
import { API_URL } from "@config/apiConfig";
import styles from "./DictionaryPage.module.css";

const c = classNames.bind(styles);

const HISTORY_STORAGE_KEY = "bunary_dictionary_history";
const MAX_HISTORY_ITEMS = 10;

const SUGGESTED_WORDS = [
  "resilient",
  "serendipity",
  "eloquent",
  "ubiquitous",
  "ephemeral",
  "pragmatic",
  "ambiguous",
  "empathy",
];

function getFullMediaUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

function DictionaryPage() {
  const { fetcher } = useFetcher();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedWord, setSelectedWord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState(loadHistory);

  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const addToHistory = (wordText) => {
    const clean = wordText?.trim();
    if (!clean) return;
    setHistory((prev) => {
      const next = [
        clean,
        ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, MAX_HISTORY_ITEMS);
      saveHistory(next);
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const performSearch = async (rawKeyword) => {
    const keyword = (rawKeyword ?? query).trim();
    if (keyword.length < 2) {
      setErrorMsg("Vui lòng nhập ít nhất 2 ký tự để tra cứu từ điển.");
      setResults([]);
      setSelectedWord(null);
      setHasSearched(true);
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setHasSearched(true);

    try {
      const res = await fetcher({
        url: "/api/v1/wordresources/search",
        method: "GET",
        params: { keyword },
      });

      const list = Array.isArray(res?.data) ? res.data : [];
      setResults(list);

      if (list.length > 0) {
        const exactMatch = list.find(
          (item) => item.word?.toLowerCase() === keyword.toLowerCase()
        );
        const chosen = exactMatch || list[0];
        setSelectedWord(chosen);
        addToHistory(chosen.word || keyword);
      } else {
        setSelectedWord(null);
      }
    } catch (err) {
      setResults([]);
      setSelectedWord(null);
      if (err?.status === 404 || err?.errorCode === "NOT_FOUND") {
        setErrorMsg("");
      } else {
        setErrorMsg("Không thể kết nối tới kho từ điển. Vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch(query);
  };

  const handleQuickLookup = (word) => {
    setQuery(word);
    performSearch(word);
  };

  const speakWord = (text, audioUrl) => {
    if (audioUrl) {
      try {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(getFullMediaUrl(audioUrl));
        audioRef.current = audio;
        audio.play().catch(() => fallbackSpeak(text));
        return;
      } catch {
        // Fallback to Web Speech API
      }
    }
    fallbackSpeak(text);
  };

  const fallbackSpeak = (text) => {
    if (!text) return;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const primaryImage =
    selectedWord?.images?.find((img) => img.isPrimary)?.url ||
    selectedWord?.images?.[0]?.url ||
    "";

  return (
    <div className={c("dictionaryPage")}>
      {/* Header */}
      <div className={c("pageHeader")}>
        <div>
          <div className={c("eyebrow")}>
            <BookMarked size={14} />
            <span>Tra cứu Anh - Việt</span>
          </div>
          <h1 className={c("title")}>Từ điển Bunary</h1>
          <p className={c("subtitle")}>
            Tra nhanh nghĩa tiếng Việt, phiên âm IPA, định nghĩa, ví dụ và phát
            âm chuẩn.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <form className={c("searchCard")} onSubmit={handleSubmit}>
        <div className={c("searchInputWrap")}>
          <Search size={19} className={c("searchIcon")} />
          <input
            type="text"
            className={c("searchInput")}
            placeholder="Nhập từ tiếng Anh cần tra cứu (ví dụ: resilient, serendipity...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              type="button"
              className={c("clearBtn")}
              onClick={() => setQuery("")}
              title="Xóa từ khóa"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button type="submit" className={c("searchBtn")} disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={17} className={c("spin")} />
              <span>Đang tra...</span>
            </>
          ) : (
            <span>Tra cứu</span>
          )}
        </button>
      </form>

      {/* Quick suggestions & Recent history */}
      <div className={c("chipsSection")}>
        <div className={c("chipsRow")}>
          <span className={c("chipsLabel")}>
            <Sparkles size={14} />
            Gợi ý:
          </span>
          <div className={c("chipsList")}>
            {SUGGESTED_WORDS.map((word) => (
              <button
                key={word}
                type="button"
                className={c("chip", {
                  activeChip:
                    selectedWord?.word?.toLowerCase() === word.toLowerCase(),
                })}
                onClick={() => handleQuickLookup(word)}
              >
                {word}
              </button>
            ))}
          </div>
        </div>

        {history.length > 0 && (
          <div className={c("chipsRow")}>
            <span className={c("chipsLabel")}>
              <Clock size={14} />
              Gần đây:
            </span>
            <div className={c("chipsList")}>
              {history.map((word) => (
                <button
                  key={word}
                  type="button"
                  className={c("chip", "historyChip", {
                    activeChip:
                      selectedWord?.word?.toLowerCase() === word.toLowerCase(),
                  })}
                  onClick={() => handleQuickLookup(word)}
                >
                  {word}
                </button>
              ))}
              <button
                type="button"
                className={c("clearHistoryBtn")}
                onClick={clearHistory}
              >
                Xóa lịch sử
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      {loading && (
        <div className={c("stateCard")}>
          <Loader2 size={28} className={c("spin", "stateIcon")} />
          <p className={c("stateTitle")}>Đang tìm kiếm trong kho từ điển...</p>
        </div>
      )}

      {!loading && errorMsg && (
        <div className={c("stateCard", "errorCard")}>
          <p className={c("stateTitle")}>{errorMsg}</p>
        </div>
      )}

      {!loading && !errorMsg && hasSearched && results.length === 0 && (
        <div className={c("stateCard")}>
          <BookOpen size={34} className={c("stateIcon")} />
          <p className={c("stateTitle")}>
            Không tìm thấy từ &ldquo;{query.trim()}&rdquo;
          </p>
          <p className={c("stateDesc")}>
            Hãy kiểm tra lại chính tả hoặc thử tìm một từ khóa khác.
          </p>
        </div>
      )}

      {!loading && !hasSearched && (
        <div className={c("stateCard", "welcomeCard")}>
          <BookMarked size={36} className={c("stateIcon", "welcomeIcon")} />
          <p className={c("stateTitle")}>Bắt đầu tra cứu từ vựng</p>
          <p className={c("stateDesc")}>
            Nhập từ tiếng Anh vào ô tìm kiếm hoặc chọn một từ gợi ý ở trên để
            xem nghĩa, phiên âm và ví dụ minh họa.
          </p>
        </div>
      )}

      {!loading && results.length > 0 && selectedWord && (
        <div className={c("resultsLayout")}>
          {/* Matching words list */}
          {results.length > 1 && (
            <aside className={c("wordListPanel")}>
              <div className={c("panelTitle")}>
                Kết quả phù hợp ({results.length})
              </div>
              <div className={c("wordListItems")}>
                {results.map((item) => {
                  const isActive = item.id === selectedWord.id;
                  return (
                    <button
                      key={item.id || item.word}
                      type="button"
                      className={c("wordListItem", { active: isActive })}
                      onClick={() => {
                        setSelectedWord(item);
                        addToHistory(item.word);
                      }}
                    >
                      <div className={c("wordListTop")}>
                        <span className={c("wordListTerm")}>{item.word}</span>
                        {item.partOfSpeech && (
                          <span className={c("wordListPos")}>
                            {item.partOfSpeech}
                          </span>
                        )}
                      </div>
                      {item.meaning && (
                        <div className={c("wordListMeaning")}>
                          {item.meaning}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Selected Word Detail */}
          <section className={c("detailCard")}>
            <div className={c("detailHeader")}>
              <div className={c("detailTitleGroup")}>
                <div className={c("detailWordRow")}>
                  <h2 className={c("detailWord")}>{selectedWord.word}</h2>
                  {selectedWord.partOfSpeech && (
                    <span className={c("posBadge")}>
                      {selectedWord.partOfSpeech}
                    </span>
                  )}
                </div>

                <div className={c("phoneticRow")}>
                  {selectedWord.ipa && (
                    <span className={c("ipaText")}>{selectedWord.ipa}</span>
                  )}
                  <button
                    type="button"
                    className={c("speakBtn")}
                    onClick={() =>
                      speakWord(selectedWord.word, selectedWord.audio)
                    }
                    title="Nghe phát âm"
                  >
                    <Volume2 size={18} />
                    <span>Phát âm</span>
                  </button>
                </div>
              </div>

              {primaryImage && (
                <div className={c("thumbWrap")}>
                  <img
                    src={getFullMediaUrl(primaryImage)}
                    alt={selectedWord.word}
                    className={c("thumbImg")}
                  />
                </div>
              )}
            </div>

            <hr className={c("divider")} />

            {/* Meaning & Definition */}
            <div className={c("sectionBlock")}>
              <h3 className={c("blockHeading")}>Nghĩa tiếng Việt</h3>
              <p className={c("meaningText")}>
                {selectedWord.meaning || "Chưa có nghĩa tiếng Việt."}
              </p>
            </div>

            {selectedWord.definition && (
              <div className={c("sectionBlock")}>
                <h3 className={c("blockHeading")}>Định nghĩa (English)</h3>
                <p className={c("definitionText")}>
                  {selectedWord.definition}
                </p>
              </div>
            )}

            {/* Examples */}
            {selectedWord.examples && selectedWord.examples.length > 0 && (
              <div className={c("sectionBlock")}>
                <h3 className={c("blockHeading")}>
                  <MessageSquareQuote size={15} />
                  <span>Ví dụ minh họa</span>
                </h3>
                <div className={c("examplesList")}>
                  {selectedWord.examples.map((ex, idx) => (
                    <div key={ex.id || idx} className={c("exampleItem")}>
                      <div className={c("exampleSentenceRow")}>
                        <p className={c("exampleSentence")}>{ex.sentence}</p>
                        <button
                          type="button"
                          className={c("miniSpeakBtn")}
                          onClick={() => fallbackSpeak(ex.sentence)}
                          title="Nghe câu ví dụ"
                        >
                          <Volume2 size={15} />
                        </button>
                      </div>
                      {ex.translation && (
                        <p className={c("exampleTranslation")}>
                          {ex.translation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Images */}
            {selectedWord.images && selectedWord.images.length > 1 && (
              <div className={c("sectionBlock")}>
                <h3 className={c("blockHeading")}>
                  <ImageIcon size={15} />
                  <span>Hình ảnh liên quan</span>
                </h3>
                <div className={c("galleryGrid")}>
                  {selectedWord.images.map((img, idx) => (
                    <img
                      key={img.id || idx}
                      src={getFullMediaUrl(img.url)}
                      alt={`${selectedWord.word} ${idx + 1}`}
                      className={c("galleryImg")}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default DictionaryPage;
