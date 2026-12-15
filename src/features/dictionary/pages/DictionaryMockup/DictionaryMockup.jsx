import React, { useEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames/bind";
import {
  Search,
  Volume2,
  Sparkles,
  Layers,
  GitBranch,
  Link2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Blocks,
  Loader2,
} from "lucide-react";
import { useFetcher } from "@api/fetcher";
import { API_URL } from "@config/apiConfig";
import styles from "./DictionaryMockup.module.css";

const c = classNames.bind(styles);

const POS_STYLE_MAP = {
  noun: { labelVi: "Danh từ", cls: "posNoun" },
  verb: { labelVi: "Động từ", cls: "posVerb" },
  adj: { labelVi: "Tính từ", cls: "posAdj" },
  adjective: { labelVi: "Tính từ", cls: "posAdj" },
  adv: { labelVi: "Trạng từ", cls: "posAdv" },
  adverb: { labelVi: "Trạng từ", cls: "posAdv" },
  prep: { labelVi: "Giới từ", cls: "posPrep" },
  preposition: { labelVi: "Giới từ", cls: "posPrep" },
  conj: { labelVi: "Liên từ", cls: "posAll" },
  pron: { labelVi: "Đại từ", cls: "posAll" },
  det: { labelVi: "Hạn định từ", cls: "posAll" },
  interj: { labelVi: "Thán từ", cls: "posAll" },
};

const SUGGESTED_WORDS = [
  "dictionary",
  "free",
  "book",
  "nonsense",
  "cat",
  "word",
  "crow",
  "uncover",
];

function safeParseJson(str, fallback = []) {
  if (!str) return fallback;
  if (Array.isArray(str) || typeof str === "object") return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function getFullMediaUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function normalizePosKey(pos) {
  const p = (pos || "").toLowerCase().trim();
  if (p === "adjective") return "adj";
  if (p === "adverb") return "adv";
  if (p === "preposition") return "prep";
  return p || "other";
}

const IGNORED_FORM_TAGS = new Set([
  "obsolete",
  "archaic",
  "dated",
  "misspelling",
  "pronunciation-spelling",
  "rare",
  "eye-dialect",
]);

const FORM_TAG_VI = {
  plural: "số nhiều",
  singular: "số ít",
  comparative: "so sánh hơn",
  superlative: "so sánh nhất",
  past: "quá khứ (V2)",
  present: "hiện tại",
  "third-person": "ngôi 3",
  participle: "phân từ",
  gerund: "danh động từ",
  infinitive: "nguyên mẫu",
  alternative: "biến thể khác",
  countable: "đếm được",
  uncountable: "không đếm được",
  irregular: "bất quy tắc",
};

function formatFormTagsVi(tags) {
  if (!Array.isArray(tags) || tags.length === 0) return "";
  const lower = tags.map((t) => String(t).toLowerCase().trim());
  const set = new Set(lower);

  if (set.has("participle") && set.has("present")) return "hiện tại phân từ (V-ing)";
  if (set.has("participle") && set.has("past")) return "quá khứ phân từ (V3)";
  if (set.has("third-person") && set.has("singular")) return "ngôi 3 số ít";

  return lower.map((t) => FORM_TAG_VI[t] || t).join(", ");
}

function isUsefulForm(formObj) {
  const tags = Array.isArray(formObj?.tags) ? formObj.tags : [];
  return !tags.some((t) => IGNORED_FORM_TAGS.has(String(t).toLowerCase().trim()));
}

function DictionaryMockup() {
  const { fetcher } = useFetcher();

  const [viewMode, setViewMode] = useState("dictionary"); // 'dictionary' | 'morpheme'
  const [searchText, setSearchText] = useState("dictionary");
  const [results, setResults] = useState([]);
  const [selectedWord, setSelectedWord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [posFilter, setPosFilter] = useState("all");
  const [collapsedPos, setCollapsedPos] = useState({});

  // Morpheme Explorer state
  const [morphemeTypeFilter, setMorphemeTypeFilter] = useState("ALL");
  const [morphemeList, setMorphemeList] = useState([]);
  const [selectedMorpheme, setSelectedMorpheme] = useState("un-");
  const [morphemeDetail, setMorphemeDetail] = useState(null);
  const [morphemeLoading, setMorphemeLoading] = useState(false);

  const audioRef = useRef(null);

  useEffect(() => {
    performSearch("dictionary");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const performSearch = async (rawKeyword) => {
    const keyword = (rawKeyword ?? searchText).trim();
    if (keyword.length < 1) return;

    setViewMode("dictionary");
    setSearchText(keyword);
    setLoading(true);
    setErrorMsg("");
    setPosFilter("all");
    setCollapsedPos({});

    try {
      const res = await fetcher({
        url: "/api/v1/wordresources/search",
        method: "GET",
        params: { keyword },
      });
      const list = Array.isArray(res?.data) ? res.data : [];
      setResults(list);
      if (list.length > 0) {
        const exact = list.find(
          (item) => item.word?.toLowerCase() === keyword.toLowerCase()
        );
        setSelectedWord(exact || list[0]);
      } else {
        setSelectedWord(null);
        setErrorMsg(`Không tìm thấy từ "${keyword}" trong kho từ điển.`);
      }
    } catch (err) {
      setResults([]);
      setSelectedWord(null);
      if (err?.status === 404 || err?.errorCode === "NOT_FOUND") {
        setErrorMsg(`Không tìm thấy từ "${keyword}" trong kho từ điển.`);
      } else {
        setErrorMsg("Không thể kết nối tới Backend. Hãy kiểm tra Spring Boot đang chạy chưa.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMorphemeList = async (type = morphemeTypeFilter) => {
    try {
      const res = await fetcher({
        url: "/api/v1/wordresources/morphemes",
        method: "GET",
        params: { type },
      });
      const list = Array.isArray(res?.data) ? res.data : [];
      setMorphemeList(list);
    } catch {
      setMorphemeList([]);
    }
  };

  const openMorphemeDetail = async (token) => {
    setViewMode("morpheme");
    setSelectedMorpheme(token);
    setMorphemeLoading(true);
    if (morphemeList.length === 0) {
      loadMorphemeList("ALL");
    }
    try {
      const res = await fetcher({
        url: `/api/v1/wordresources/morphemes/${encodeURIComponent(token)}`,
        method: "GET",
      });
      setMorphemeDetail(res?.data || null);
    } catch {
      setMorphemeDetail(null);
    } finally {
      setMorphemeLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    performSearch(searchText);
  };

  const playAudio = (word, audioUrl, region) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const fallbackTts = () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = region === "UK" ? "en-GB" : "en-US";
        window.speechSynthesis.speak(utter);
      }
    };
    const fullUrl = audioUrl ? getFullMediaUrl(audioUrl) : "";
    if (fullUrl) {
      const audio = new Audio(fullUrl);
      audioRef.current = audio;
      audio.onerror = fallbackTts;
      audio.play().catch(fallbackTts);
    } else {
      fallbackTts();
    }
  };

  const togglePosCollapse = (pos) => {
    setCollapsedPos((prev) => ({ ...prev, [pos]: !prev[pos] }));
  };

  // Chuẩn hóa dữ liệu từ API (hỗ trợ cả từ mới enrich và từ cũ chưa enrich)
  const viewData = useMemo(() => {
    if (!selectedWord) return null;

    const altMeanings = safeParseJson(selectedWord.altMeaningsJson, []);
    const forms = safeParseJson(selectedWord.formsJson, []).filter(isUsefulForm);
    const collocations = safeParseJson(selectedWord.collocationsJson, []);
    const aiWordFamily = safeParseJson(selectedWord.wordFamilyJson, []);
    const relatedFamily = Array.isArray(selectedWord.relatedFamily)
      ? selectedWord.relatedFamily
      : [];

    // Gộp họ từ từ AI (wordFamilyJson) + từ bảng word_resource_morphemes (relatedFamily)
    const familyGroupMap = new Map();
    const seenFamilyWords = new Set([(selectedWord.word || "").toLowerCase()]);

    const addFamilyItem = (posLabel, wText, wMeaning) => {
      const cleanW = (wText || "").trim();
      if (!cleanW || seenFamilyWords.has(cleanW.toLowerCase())) return;
      seenFamilyWords.add(cleanW.toLowerCase());
      const label = posLabel || "Từ liên quan";
      if (!familyGroupMap.has(label)) familyGroupMap.set(label, []);
      familyGroupMap.get(label).push({ word: cleanW, meaning: wMeaning || "" });
    };

    aiWordFamily.forEach((grp) => {
      (grp?.items || []).forEach((it) => {
        addFamilyItem(grp.pos, it.word, it.meaning);
      });
    });

    relatedFamily.forEach((rf) => {
      const pKey = normalizePosKey(rf.partOfSpeech);
      const pLabel = POS_STYLE_MAP[pKey]?.labelVi || "Từ liên quan";
      addFamilyItem(pLabel, rf.word, rf.meaning);
    });

    const wordFamily = Array.from(familyGroupMap.entries()).map(([pos, items]) => ({
      pos,
      items,
    }));

    const grouped = new Map();
    const rawSenses = Array.isArray(selectedWord.senses) ? selectedWord.senses : [];

    if (rawSenses.length > 0) {
      rawSenses.forEach((s) => {
        const key = normalizePosKey(s.partOfSpeech);
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push({
          defEn: s.definitionEn,
          defVi: s.definitionVi,
          exampleEn: s.exampleEn,
          exampleVi: s.exampleVi,
          synonyms: safeParseJson(s.synonymsJson, []),
          antonyms: safeParseJson(s.antonymsJson, []),
        });
      });
    } else if (selectedWord.definition || (selectedWord.examples && selectedWord.examples.length > 0)) {
      const key = normalizePosKey(selectedWord.partOfSpeech);
      const ex0 = selectedWord.examples?.[0];
      grouped.set(key, [
        {
          defEn: selectedWord.definition || "",
          defVi: selectedWord.meaning || "",
          exampleEn: ex0?.sentence || "",
          exampleVi: ex0?.translation || "",
          synonyms: [],
          antonyms: [],
        },
      ]);
    }

    const sensesByPos = Array.from(grouped.entries()).map(([pos, senses]) => ({
      pos,
      senses,
    }));

    const primaryImgObj =
      selectedWord.images?.find((img) => img.isPrimary) ||
      selectedWord.images?.[0];

    const firstSense = sensesByPos[0]?.senses?.[0];
    const heroDefVi = firstSense?.defVi || selectedWord.summaryVi || "";
    const heroDefEn = firstSense?.defEn || selectedWord.definition || "";

    return {
      word: selectedWord.word,
      cefr: selectedWord.cefrLevel,
      meaning: selectedWord.meaning,
      altMeanings,
      heroDefVi,
      heroDefEn,
      ipaUk: selectedWord.ipaUk || selectedWord.ipa,
      ipaUs: selectedWord.ipaUs || selectedWord.ipa,
      audioUk: selectedWord.audioUk || selectedWord.audio,
      audioUs: selectedWord.audioUs || selectedWord.audio,
      morphemes: Array.isArray(selectedWord.morphemes) ? selectedWord.morphemes : [],
      forms,
      collocations,
      wordFamily,
      sensesByPos,
      primaryImage: primaryImgObj ? getFullMediaUrl(primaryImgObj.url) : "",
    };
  }, [selectedWord]);

  const visibleBlocks = useMemo(() => {
    if (!viewData) return [];
    if (posFilter === "all") return viewData.sensesByPos;
    return viewData.sensesByPos.filter((b) => b.pos === posFilter);
  }, [viewData, posFilter]);

  return (
    <div className={c("page")}>
      <div className={c("topBanner")}>
        <div>
          <span className={c("eyebrow")}>
            <Sparkles size={13} />
            Từ điển Bunary (Live DB)
          </span>
          <h1 className={c("pageTitle")}>
            {viewMode === "dictionary"
              ? "Từ điển Anh - Việt"
              : "Kho Cấu tạo từ (Tiền tố & Hậu tố)"}
          </h1>
          <p className={c("pageSub")}>
            {viewMode === "dictionary"
              ? "Đang kết nối trực tiếp API Backend. Thử tra dictionary, free, book, nonsense, uncover..."
              : "Tra cứu các từ được ghép từ cùng một tiền tố hoặc hậu tố trong morpheme_resources."}
          </p>
        </div>

        <div className={c("modeTabs")}>
          <button
            type="button"
            className={c("modeTabBtn", {
              modeTabBtnActive: viewMode === "dictionary",
            })}
            onClick={() => setViewMode("dictionary")}
          >
            <BookOpen size={15} />
            <span>Tra từ điển</span>
          </button>
          <button
            type="button"
            className={c("modeTabBtn", {
              modeTabBtnActive: viewMode === "morpheme",
            })}
            onClick={() => openMorphemeDetail(selectedMorpheme || "un-")}
          >
            <Blocks size={15} />
            <span>Trang Cấu tạo từ</span>
          </button>
        </div>
      </div>

      {viewMode === "dictionary" ? (
        <>
          <form className={c("searchCard")} onSubmit={handleSearchSubmit}>
            <div className={c("searchInputWrap")}>
              <Search size={18} className={c("searchIcon")} />
              <input
                type="text"
                className={c("searchInput")}
                placeholder="Nhập từ cần tra (vd: dictionary, free, book, uncover)..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <button type="submit" className={c("searchBtn")}>
              Tra từ
            </button>
          </form>

          <div className={c("chipsRow")}>
            <span className={c("chipsLabel")}>
              <BookOpen size={14} />
              Gợi ý (đã cập nhật):
            </span>
            {SUGGESTED_WORDS.map((w) => (
              <button
                key={w}
                type="button"
                className={c("wordChip", {
                  wordChipActive:
                    viewData?.word?.toLowerCase() === w.toLowerCase(),
                })}
                onClick={() => performSearch(w)}
              >
                {w}
              </button>
            ))}
          </div>

          {results.length > 1 && (
            <div className={c("chipsRow")}>
              <span className={c("chipsLabel")}>Kết quả khớp ({results.length}):</span>
              {results.slice(0, 8).map((item) => (
                <button
                  key={item.id || item.word}
                  type="button"
                  className={c("wordChip", {
                    wordChipActive: selectedWord?.id === item.id,
                  })}
                  onClick={() => {
                    setSelectedWord(item);
                    setPosFilter("all");
                  }}
                >
                  {item.word}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className={c("detailCard")} style={{ alignItems: "center", padding: 40 }}>
              <Loader2 size={28} style={{ animation: "spin 1s linear infinite" }} />
              <p style={{ margin: 0, color: "#6b7280" }}>Đang tải dữ liệu từ Backend...</p>
            </div>
          )}

          {!loading && errorMsg && (
            <div className={c("detailCard")}>
              <p style={{ margin: 0, color: "#b91c1c", fontWeight: 600 }}>{errorMsg}</p>
            </div>
          )}

          {!loading && !errorMsg && viewData && (
            <section className={c("detailCard")}>
              <div className={c("wordHeader")}>
                <div>
                  <div className={c("wordTitleRow")}>
                    <h2 className={c("wordTitle")}>{viewData.word}</h2>
                    {viewData.cefr && (
                      <span className={c("cefrBadge")}>{viewData.cefr}</span>
                    )}
                  </div>

                  {viewData.sensesByPos.length > 0 && (
                    <div className={c("posFilterRow")}>
                      {viewData.sensesByPos.length > 1 && (
                        <button
                          type="button"
                          className={c("posPill", "posAll", {
                            posPillActive: posFilter === "all",
                          })}
                          onClick={() => setPosFilter("all")}
                        >
                          Tất cả ({viewData.sensesByPos.length})
                        </button>
                      )}
                      {viewData.sensesByPos.map((block) => {
                        const meta = POS_STYLE_MAP[block.pos] || {
                          labelVi: block.pos,
                          cls: "posAll",
                        };
                        return (
                          <button
                            key={block.pos}
                            type="button"
                            className={c("posPill", meta.cls, {
                              posPillActive: posFilter === block.pos,
                            })}
                            onClick={() =>
                              setPosFilter((prev) =>
                                prev === block.pos ? "all" : block.pos
                              )
                            }
                          >
                            {meta.labelVi}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {viewData.primaryImage && (
                  <img
                    src={viewData.primaryImage}
                    alt={viewData.word}
                    style={{
                      width: 110,
                      height: 82,
                      objectFit: "cover",
                      borderRadius: 12,
                      border: "1px solid #e5e7eb",
                    }}
                  />
                )}
              </div>

              {/* Hero Vietnamese Meaning */}
              <div className={c("heroMeaning")}>
                <span className={c("heroLabel")}>Nghĩa tiếng Việt phổ biến</span>
                <p className={c("heroMainText")}>
                  {viewData.meaning || "Chưa có nghĩa tiếng Việt"}
                </p>
                {viewData.altMeanings.length > 0 && (
                  <div className={c("heroAlts")}>
                    <span>Nghĩa khác:</span>
                    {viewData.altMeanings.map((m, idx) => (
                      <span key={idx} className={c("altChip")}>
                        {m}
                      </span>
                    ))}
                  </div>
                )}
                {(viewData.heroDefVi || viewData.heroDefEn) && (
                  <div className={c("heroDefBox")}>
                    <span className={c("heroDefTag")}>Định nghĩa chung nổi bật</span>
                    {viewData.heroDefVi && (
                      <p className={c("heroDefVi")}>{viewData.heroDefVi}</p>
                    )}
                    {viewData.heroDefEn && (
                      <p className={c("heroDefEn")}>{viewData.heroDefEn}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Phonetics UK / US */}
              {(viewData.ipaUk || viewData.ipaUs) && (
                <div className={c("phoneticsGrid")}>
                  {viewData.ipaUk && (
                    <div className={c("phoneticCard")}>
                      <div className={c("phoneticLeft")}>
                        <span className={c("regionBadge")}>UK</span>
                        <span className={c("ipaText")}>{viewData.ipaUk}</span>
                      </div>
                      <button
                        type="button"
                        className={c("speakBtn")}
                        onClick={() =>
                          playAudio(viewData.word, viewData.audioUk, "UK")
                        }
                        title="Nghe phát âm UK"
                      >
                        <Volume2 size={17} />
                      </button>
                    </div>
                  )}
                  {viewData.ipaUs && (
                    <div className={c("phoneticCard")}>
                      <div className={c("phoneticLeft")}>
                        <span className={c("regionBadge")}>US</span>
                        <span className={c("ipaText")}>{viewData.ipaUs}</span>
                      </div>
                      <button
                        type="button"
                        className={c("speakBtn")}
                        onClick={() =>
                          playAudio(viewData.word, viewData.audioUs, "US")
                        }
                        title="Nghe phát âm US"
                      >
                        <Volume2 size={17} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Morphology */}
              {viewData.morphemes.length > 0 && (
                <div className={c("sectionBox")}>
                  <h3 className={c("sectionTitle")}>
                    <Layers size={15} />
                    <span>Cấu tạo từ</span>
                  </h3>
                  <div className={c("morphChain")}>
                    {viewData.morphemes.map((part, idx) => {
                      const roleVi =
                        part.role === "prefix"
                          ? "tiền tố"
                          : part.role === "suffix"
                          ? "hậu tố"
                          : "từ gốc";
                      const desc = part.linkedWordMeaning || part.note || "";
                      return (
                        <React.Fragment key={part.id || idx}>
                          {idx > 0 && <span className={c("morphOp")}>+</span>}
                          <button
                            type="button"
                            className={c("morphNode")}
                            onClick={() => {
                              if (part.linkedWord) {
                                performSearch(part.linkedWord);
                              } else if (part.morphemeId) {
                                openMorphemeDetail(part.tokenText);
                              }
                            }}
                          >
                            <span className={c("morphToken")}>{part.tokenText}</span>
                            <span className={c("morphRole")}>
                              {desc ? `${roleVi}: ${desc}` : `${roleVi}${part.variant ? ` · ${part.variant}` : ""}`}
                            </span>
                          </button>
                        </React.Fragment>
                      );
                    })}
                    <span className={c("morphOp")}>
                      <ArrowRight size={17} />
                    </span>
                    <div className={c("morphNode")}>
                      <span className={c("morphToken")}>{viewData.word}</span>
                      <span className={c("morphRole")}>
                        {viewData.meaning || "từ hoàn chỉnh"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Word Family & Collocations */}
              {(viewData.wordFamily.length > 0 ||
                viewData.collocations.length > 0) && (
                <div className={c("twoColGrid")}>
                  {viewData.wordFamily.length > 0 && (
                    <div className={c("sectionBox")}>
                      <h3 className={c("sectionTitle")}>
                        <GitBranch size={15} />
                        <span>Họ từ (Word Family)</span>
                      </h3>
                      {viewData.wordFamily.map((grp, gIdx) => (
                        <div key={gIdx} className={c("familyGroup")}>
                          <div className={c("familyPosLabel")}>{grp.pos}</div>
                          <div className={c("familyChips")}>
                            {(grp.items || []).map((item, iIdx) => (
                              <button
                                key={iIdx}
                                type="button"
                                className={c("familyItem")}
                                onClick={() => performSearch(item.word)}
                              >
                                <strong>{item.word}</strong>
                                <span>{item.meaning}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {viewData.collocations.length > 0 && (
                    <div className={c("sectionBox")}>
                      <h3 className={c("sectionTitle")}>
                        <Link2 size={15} />
                        <span>Cụm từ kết hợp (Collocations)</span>
                      </h3>
                      <div className={c("collocList")}>
                        {viewData.collocations.map((col, cIdx) => (
                          <div key={cIdx} className={c("collocItem")}>
                            <span className={c("collocEn")}>{col.en}</span>
                            <span className={c("collocVi")}>{col.vi}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Forms */}
              {viewData.forms.length > 0 && (
                <div className={c("sectionBox")}>
                  <h3 className={c("sectionTitle")}>Các dạng chia từ</h3>
                  <div className={c("formsChips")}>
                    {viewData.forms.map((f, idx) => {
                      const tagLabel = formatFormTagsVi(f.tags);
                      return (
                        <span key={idx} className={c("formChip")}>
                          <strong>{f.form}</strong>
                          {tagLabel && <small>{tagLabel}</small>}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Senses grouped by POS */}
              {visibleBlocks.map((block) => {
                const meta = POS_STYLE_MAP[block.pos] || {
                  labelVi: block.pos,
                  cls: "posAll",
                };
                const isCollapsed = !!collapsedPos[block.pos];
                return (
                  <div key={block.pos} className={c("posBlock")}>
                    <button
                      type="button"
                      className={c("posBlockHeader")}
                      onClick={() => togglePosCollapse(block.pos)}
                    >
                      <div className={c("posHeaderLeft")}>
                        <span className={c("posPill", meta.cls)}>
                          {meta.labelVi}
                        </span>
                        <span className={c("senseCount")}>
                          {block.senses.length} định nghĩa
                        </span>
                      </div>
                      {isCollapsed ? (
                        <ChevronDown size={18} color="#6b7280" />
                      ) : (
                        <ChevronUp size={18} color="#6b7280" />
                      )}
                    </button>

                    {!isCollapsed && (
                      <div className={c("sensesBody")}>
                        {block.senses.map((s, idx) => (
                          <div key={idx} className={c("senseRow")}>
                            <span className={c("senseNum")}>{idx + 1}</span>
                            <div className={c("senseContent")}>
                              {s.defEn && <p className={c("defEn")}>{s.defEn}</p>}
                              {s.defVi && <p className={c("defVi")}>→ {s.defVi}</p>}

                              {(s.exampleEn || s.exampleVi) && (
                                <div className={c("exampleCard")}>
                                  {s.exampleEn && (
                                    <p className={c("exampleEn")}>{s.exampleEn}</p>
                                  )}
                                  {s.exampleVi && (
                                    <p className={c("exampleVi")}>{s.exampleVi}</p>
                                  )}
                                </div>
                              )}

                              {s.synonyms && s.synonyms.length > 0 && (
                                <div className={c("relRow")}>
                                  <strong>Đồng nghĩa:</strong>{" "}
                                  {s.synonyms.join(", ")}
                                </div>
                              )}
                              {s.antonyms && s.antonyms.length > 0 && (
                                <div className={c("relRow")}>
                                  <strong>Trái nghĩa:</strong>{" "}
                                  {s.antonyms.join(", ")}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}
        </>
      ) : (
        <>
          <div className={c("chipsRow")}>
            <span className={c("chipsLabel")}>Loại:</span>
            {[
              { id: "ALL", label: "Tất cả" },
              { id: "PREFIX", label: "Tiền tố (Prefix)" },
              { id: "SUFFIX", label: "Hậu tố (Suffix)" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className={c("wordChip", {
                  wordChipActive: morphemeTypeFilter === t.id,
                })}
                onClick={() => {
                  setMorphemeTypeFilter(t.id);
                  loadMorphemeList(t.id);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {morphemeList.length > 0 && (
            <div className={c("chipsRow")}>
              <span className={c("chipsLabel")}>
                <Blocks size={14} />
                Chọn phụ tố ({morphemeList.length}):
              </span>
              {morphemeList.slice(0, 24).map((m) => (
                <button
                  key={`${m.tokenText}-${m.morphemeType}`}
                  type="button"
                  className={c("wordChip", {
                    wordChipActive: selectedMorpheme === m.tokenText,
                  })}
                  onClick={() => openMorphemeDetail(m.tokenText)}
                >
                  {m.tokenText}
                </button>
              ))}
            </div>
          )}

          <section className={c("detailCard")}>
            <button
              type="button"
              className={c("backBtn")}
              onClick={() => setViewMode("dictionary")}
            >
              <ArrowLeft size={15} />
              <span>Quay lại tra từ</span>
            </button>

            {morphemeLoading ? (
              <p style={{ margin: 0, color: "#6b7280" }}>Đang tải cấu tạo từ...</p>
            ) : !morphemeDetail ? (
              <p style={{ margin: 0, color: "#b91c1c" }}>
                Không tìm thấy phụ tố "{selectedMorpheme}" trong morpheme_resources.
              </p>
            ) : (
              <>
                <div className={c("morphHeaderCard")}>
                  <div className={c("morphTitleRow")}>
                    <h2 className={c("morphHeroToken")}>
                      {morphemeDetail.token}
                    </h2>
                    <span
                      className={c(
                        "typeBadge",
                        morphemeDetail.type === "PREFIX"
                          ? "typePrefix"
                          : "typeSuffix"
                      )}
                    >
                      {morphemeDetail.type}
                    </span>
                  </div>
                  {morphemeDetail.variants &&
                    morphemeDetail.variants.length > 0 && (
                      <div className={c("variantRow")}>
                        {morphemeDetail.variants.map((v, idx) => (
                          <span key={idx} className={c("variantChip")}>
                            {v}
                          </span>
                        ))}
                      </div>
                    )}
                </div>

                <div>
                  <h3 className={c("sectionTitle")}>
                    Các từ có cấu tạo chứa &ldquo;{morphemeDetail.token}&rdquo; (
                    {morphemeDetail.words?.length || 0})
                  </h3>
                  <div className={c("morphWordGrid")}>
                    {(morphemeDetail.words || []).map((item) => {
                      const posKey = normalizePosKey(item.partOfSpeech);
                      const posMeta = POS_STYLE_MAP[posKey] || {
                        labelVi: item.partOfSpeech || "Khác",
                        cls: "posAll",
                      };
                      return (
                        <button
                          key={item.id || item.word}
                          type="button"
                          className={c("morphWordCard")}
                          onClick={() => performSearch(item.word)}
                        >
                          <div className={c("morphWordTop")}>
                            <span className={c("morphWordTerm")}>
                              {item.word}
                            </span>
                            {item.cefrLevel && (
                              <span className={c("cefrBadge")}>
                                {item.cefrLevel}
                              </span>
                            )}
                          </div>
                          {item.formula && (
                            <div className={c("morphFormula")}>
                              {item.formula}
                            </div>
                          )}
                          <div className={c("morphWordMeaning")}>
                            {item.partOfSpeech && (
                              <span
                                className={c("posPill", posMeta.cls)}
                                style={{
                                  marginRight: 6,
                                  padding: "2px 8px",
                                  fontSize: 11,
                                }}
                              >
                                {posMeta.labelVi}
                              </span>
                            )}
                            {item.meaning}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default DictionaryMockup;
