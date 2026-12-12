// Utility converting between structured JSON blocks and rich-text HTML

export function blocksToHtml(blocks = []) {
  return (blocks || [])
    .map((b) => {
      if (!b || !b.type) return "";
      switch (b.type) {
        case "heading": {
          const lvl = b.level === 1 || b.level === 3 ? b.level : 2;
          return `<h${lvl}>${b.text || ""}</h${lvl}>`;
        }
        case "paragraph":
          return `<p>${b.html || b.text || ""}</p>`;
        case "list": {
          const tag = b.ordered ? "ol" : "ul";
          const lis = (b.items || []).map((li) => `<li>${li}</li>`).join("");
          return `<${tag}>${lis}</${tag}>`;
        }
        case "formula":
          return `<div class="bunary-node-formula"><div class="bunary-node-label">${b.label || "Công thức ngữ pháp"}</div><div class="bunary-node-formula-code">${b.code || ""}</div></div>`;
        case "example":
          return `<div class="bunary-node-example"><div class="bunary-node-example-en">${b.en || ""}</div>${b.vi ? `<div class="bunary-node-example-vi">${b.vi}</div>` : ""}</div>`;
        case "note":
          return `<div class="bunary-node-note">${b.html || b.text || ""}</div>`;
        case "quote":
          return `<blockquote>${b.html || b.text || ""}</blockquote>`;
        case "table": {
          const thead = (b.headers || []).length
            ? `<thead><tr>${b.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`
            : "";
          const tbody = `<tbody>${(b.rows || [])
            .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
            .join("")}</tbody>`;
          return `<table>${thead}${tbody}</table>`;
        }
        case "divider":
          return "<hr />";
        default:
          return "";
      }
    })
    .join("");
}

export function htmlToBlocks(html = "") {
  if (!html || typeof window === "undefined") return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks = [];

  Array.from(doc.body.childNodes).forEach((node) => {
    if (node.nodeType === 3) {
      const txt = node.textContent.trim();
      if (txt) blocks.push({ type: "paragraph", html: txt });
      return;
    }
    if (node.nodeType !== 1) return;

    const tag = node.tagName.toLowerCase();
    const cls = node.classList;

    if (cls.contains("bunary-node-formula")) {
      const label =
        node.querySelector(".bunary-node-label")?.textContent?.trim() ||
        "Công thức ngữ pháp";
      const code =
        node.querySelector(".bunary-node-formula-code")?.innerHTML?.trim() ||
        node.textContent.trim();
      blocks.push({ type: "formula", label, code });
    } else if (cls.contains("bunary-node-example")) {
      const en =
        node.querySelector(".bunary-node-example-en")?.innerHTML?.trim() || "";
      const vi =
        node.querySelector(".bunary-node-example-vi")?.innerHTML?.trim() || "";
      if (en || vi) blocks.push({ type: "example", en, vi });
    } else if (cls.contains("bunary-node-note")) {
      blocks.push({ type: "note", html: node.innerHTML.trim() });
    } else if (tag === "h1" || tag === "h2" || tag === "h3") {
      const text = node.textContent.trim();
      if (text) {
        blocks.push({
          type: "heading",
          level: Number(tag.slice(1)),
          text,
        });
      }
    } else if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.querySelectorAll("li"))
        .map((li) => li.innerHTML.trim())
        .filter(Boolean);
      if (items.length) {
        blocks.push({ type: "list", ordered: tag === "ol", items });
      }
    } else if (tag === "table") {
      const headers = Array.from(node.querySelectorAll("thead th")).map((th) =>
        th.innerHTML.trim()
      );
      const rows = Array.from(node.querySelectorAll("tbody tr")).map((tr) =>
        Array.from(tr.querySelectorAll("td")).map((td) => td.innerHTML.trim())
      );
      blocks.push({ type: "table", headers, rows });
    } else if (tag === "blockquote") {
      blocks.push({ type: "quote", html: node.innerHTML.trim() });
    } else {
      const inner = node.innerHTML.trim();
      if (inner && inner !== "<br>") {
        blocks.push({ type: "paragraph", html: inner });
      }
    }
  });

  return blocks;
}

export function normalizeLessonSections(lesson) {
  if (!lesson) return [];
  const rawSections = lesson.sections || [];
  if (rawSections.length > 0) {
    return rawSections.map((sec, idx) => {
      const items = sec.blocks || sec.items || [];
      const isBlocks = items.length > 0 && Boolean(items[0]?.type);
      if (isBlocks) {
        return {
          key: sec.key || `part-${idx + 1}`,
          badge: sec.badge || `Phần ${idx + 1}`,
          title: sec.title || `Phần ${idx + 1}`,
          summary: sec.summary || "",
          items,
        };
      }
      // Legacy fallback ({ name, role, suffixes, exampleEn, exampleVi })
      const blocks = [
        { type: "heading", level: 2, text: sec.title || `Phần ${idx + 1}` },
      ];
      if (sec.summary) {
        blocks.push({ type: "paragraph", html: sec.summary });
      }
      items.forEach((it) => {
        blocks.push({
          type: "paragraph",
          html: `<strong>${it.name}:</strong> ${it.role || ""}${
            it.suffixes ? ` <em>(${it.suffixes})</em>` : ""
          }`,
        });
        if (it.exampleEn) {
          blocks.push({
            type: "example",
            en: it.exampleEn,
            vi: it.exampleVi || "",
          });
        }
      });
      return {
        key: sec.key || `part-${idx + 1}`,
        badge: sec.badge || `Phần ${idx + 1}`,
        title: sec.title || `Phần ${idx + 1}`,
        summary: sec.summary || "",
        items: blocks,
      };
    });
  }

  // Fallback if lesson only had contentHtml
  if (lesson.contentHtml) {
    return [
      {
        key: "main",
        badge: "Phần 1",
        title: lesson.vi || "Nội dung bài học",
        summary: lesson.intro || "",
        items: htmlToBlocks(lesson.contentHtml),
      },
    ];
  }

  return [];
}

/**
 * Parse and normalize AI-generated canonical exercises JSON.
 * Supports raw arrays, wrapped objects ({ canonicalExercises / exercises / questions }),
 * and optional markdown code fences.
 */
export function parseCanonicalExercisesJson(rawText) {
  const cleaned = String(rawText || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) {
    throw new Error("Vui lòng dán nội dung JSON trước khi áp dụng");
  }

  const parsed = JSON.parse(cleaned);
  const list = Array.isArray(parsed)
    ? parsed
    : parsed?.canonicalExercises || parsed?.exercises || parsed?.questions;

  if (!Array.isArray(list)) {
    throw new Error("JSON phải là một mảng [] hoặc object chứa mảng 'canonicalExercises'");
  }

  return list.map((item, idx) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`Phần tử thứ ${idx + 1} không phải object hợp lệ`);
    }
    const sentence = String(item.sentence || "");
    const tokens =
      Array.isArray(item.tokens) && item.tokens.length > 0
        ? item.tokens.map((t) => String(t))
        : sentence.trim().split(/\s+/).filter(Boolean);
    const distractors = Array.isArray(item.distractors)
      ? item.distractors.map((d) => String(d).trim()).filter(Boolean)
      : typeof item.distractors === "string"
      ? item.distractors
          .split(",")
          .map((d) => d.trim())
          .filter(Boolean)
      : [];

    return {
      ...item,
      id: item.id || `q_${idx + 1}`,
      sentence,
      tokens,
      blankTarget: String(item.blankTarget || ""),
      errorWrong: String(item.errorWrong || ""),
      distractors,
      hint: String(item.hint || ""),
      explanation: String(item.explanation || ""),
    };
  });
}
