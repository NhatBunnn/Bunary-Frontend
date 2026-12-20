export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function splitBlankSentence(sentence, target) {
  if (!sentence || !target) return { prefix: sentence || "", suffix: "" };
  const idx = sentence.toLowerCase().indexOf(target.toLowerCase());
  if (idx === -1) return { prefix: sentence, suffix: "" };
  return {
    prefix: sentence.slice(0, idx).trimEnd(),
    suffix: sentence.slice(idx + target.length).trimStart(),
  };
}

export function canBuildType(item, type) {
  if (!item) return false;
  if (type === "mcq") {
    return Boolean(item.sentence && item.blankTarget && item.distractors?.length >= 2);
  }
  if (type === "fill") {
    return Boolean(item.sentence && item.blankTarget);
  }
  if (type === "order") {
    const toks = item.tokens || (item.sentence ? item.sentence.split(" ") : []);
    return Boolean(item.sentence && toks.length >= 4);
  }
  if (type === "error") {
    return Boolean(item.sentence && item.blankTarget && item.errorWrong);
  }
  return false;
}

export function convertCanonicalItem(item, type) {
  const { prefix, suffix } = splitBlankSentence(item.sentence, item.blankTarget);

  if (type === "mcq") {
    const options = shuffleArray([item.blankTarget, ...item.distractors.slice(0, 3)]);
    return {
      id: `${item.id}_mcq`,
      canonicalId: item.id,
      type: "mcq",
      prompt: `${prefix ? prefix + " " : ""}______${suffix ? " " + suffix : ""}`,
      options,
      answer: options.indexOf(item.blankTarget),
      hint: item.hint || "",
      correctSentence: item.sentence,
      explanation: item.explanation,
    };
  }

  if (type === "fill") {
    return {
      id: `${item.id}_fill`,
      canonicalId: item.id,
      type: "fill",
      prompt: item.hint || "Điền dạng đúng vào chỗ trống:",
      prefix,
      suffix,
      answers: item.acceptedAnswers?.length
        ? item.acceptedAnswers
        : [item.blankTarget],
      hint: item.hint || "",
      correctSentence: item.sentence,
      explanation: item.explanation,
    };
  }

  if (type === "order") {
    const baseTokens = item.tokens?.length
      ? item.tokens
      : item.sentence.split(" ");
    return {
      id: `${item.id}_order`,
      canonicalId: item.id,
      type: "order",
      prompt: "Sắp xếp các từ sau thành câu hoàn chỉnh:",
      words: shuffleArray(baseTokens),
      correctSentence: item.sentence,
      hint: item.hint || "",
      explanation: item.explanation,
    };
  }

  if (type === "error") {
    const baseTokens = item.tokens?.length
      ? item.tokens
      : item.sentence.split(" ");
    const acceptedFixes = item.acceptedAnswers?.length
      ? item.acceptedAnswers
      : [item.blankTarget];

    let replaced = false;
    const segments = baseTokens.map((tok) => {
      if (
        !replaced &&
        tok.toLowerCase().replace(/[.!?]/g, "") ===
          item.blankTarget.toLowerCase().replace(/[.!?]/g, "")
      ) {
        replaced = true;
        const punct = tok.match(/[.!?]$/)?.[0] || "";
        return { text: `${item.errorWrong}${punct}`, wrong: true };
      }
      return { text: tok, wrong: false };
    });

    // Fallback if target spans multiple tokens
    if (!replaced) {
      const idx = item.sentence
        .toLowerCase()
        .indexOf(item.blankTarget.toLowerCase());
      const before = idx > 0 ? item.sentence.slice(0, idx).trim() : "";
      const after =
        idx >= 0 ? item.sentence.slice(idx + item.blankTarget.length).trim() : "";
      const fallbackSegments = [];
      if (before) fallbackSegments.push({ text: before, wrong: false });
      fallbackSegments.push({ text: item.errorWrong, wrong: true });
      if (after) fallbackSegments.push({ text: after, wrong: false });
      return {
        id: `${item.id}_error`,
        canonicalId: item.id,
        type: "error",
        prompt: "Bấm vào phần bị SAI rồi nhập cách sửa đúng:",
        segments: fallbackSegments,
        correction: item.blankTarget,
        acceptedAnswers: acceptedFixes,
        hint: item.hint || "",
        correctSentence: item.sentence,
        explanation: item.explanation,
      };
    }

    return {
      id: `${item.id}_error`,
      canonicalId: item.id,
      type: "error",
      prompt: "Bấm vào từ bị SAI rồi nhập cách sửa đúng:",
      segments,
      correction: item.blankTarget,
      acceptedAnswers: acceptedFixes,
      hint: item.hint || "",
      correctSentence: item.sentence,
      explanation: item.explanation,
    };
  }

  return null;
}

export function getCanonicalAvailableTypes(canonicalItems = []) {
  const ordered = ["mcq", "error", "fill", "order"];
  return ordered.filter((type) =>
    canonicalItems.some((item) => canBuildType(item, type))
  );
}

export function buildCanonicalSession(
  canonicalItems,
  { studyMode, questionMode, selectedMixTypes, limit = Infinity }
) {
  if (!canonicalItems?.length) return [];

  const shuffled = shuffleArray(canonicalItems);
  const pool = Number.isFinite(limit) ? shuffled.slice(0, limit) : shuffled;

  if (studyMode === "practice" && questionMode !== "mixed") {
    return pool
      .filter((item) => canBuildType(item, questionMode))
      .map((item) => convertCanonicalItem(item, questionMode));
  }

  // Mixed / Test: assign 1 distinct type per canonical item (max 3 types, balanced round-robin)
  const rawTypes = selectedMixTypes?.length
    ? selectedMixTypes
    : getCanonicalAvailableTypes(canonicalItems);
  const activeTypes = rawTypes.slice(0, 3);

  const shuffledTypes = shuffleArray(activeTypes);
  const questions = [];

  pool.forEach((item, idx) => {
    // Pick a compatible type rotating through shuffledTypes
    const preferred = shuffledTypes[idx % shuffledTypes.length];
    const chosenType = canBuildType(item, preferred)
      ? preferred
      : shuffledTypes.find((t) => canBuildType(item, t));
    if (chosenType) {
      questions.push(convertCanonicalItem(item, chosenType));
    }
  });

  return shuffleArray(questions);
}
