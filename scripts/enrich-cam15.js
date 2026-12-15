const fs = require('fs');
const path = require('path');
const https = require('https');

const API_BASE = 'https://api.youpass.vn/v1/public';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(
        url,
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
            Accept: 'application/json',
          },
          timeout: 12000,
        },
        (res) => {
          let d = '';
          res.on('data', (c) => (d += c));
          res.on('end', () => {
            try {
              resolve(JSON.parse(d));
            } catch (e) {
              reject(e);
            }
          });
        }
      )
      .on('error', reject);
  });
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getSentenceAt(part, paraNum, sentNum) {
  const p = (part.vocabs || [])[paraNum - 1];
  if (!p) return null;
  if (p.children && p.children.length > 0) {
    return p.children[sentNum - 1] || p.children[0];
  }
  return p;
}

function extractEvidenceFromLocate(part, locateInfo) {
  const ranges = locateInfo?.paragraph_ranges || [];
  if (!ranges.length) return { quotes: [], timestampSec: null, speaker: '' };
  const quotes = [];
  let firstSec = null;
  let speaker = '';

  for (const r of ranges) {
    const pStart = r.start?.paragraph || 1;
    const sStart = r.start?.sentence || 1;
    const pEnd = r.end?.paragraph || pStart;
    const sEnd = r.end?.sentence || sStart;

    for (let p = pStart; p <= pEnd; p++) {
      const paraObj = (part.vocabs || [])[p - 1];
      if (!paraObj) continue;
      const children = paraObj.children && paraObj.children.length > 0 ? paraObj.children : [paraObj];
      const fromIdx = p === pStart ? sStart : 1;
      const toIdx = p === pEnd ? Math.min(sEnd, children.length) : children.length;
      for (let s = fromIdx; s <= toIdx; s++) {
        const sentObj = children[s - 1];
        if (sentObj?.value) {
          quotes.push(sentObj.value.trim());
          if (firstSec === null && sentObj.meta?.from !== undefined) {
            firstSec = sentObj.meta.from;
          }
          if (!speaker && sentObj.meta?.speaker) {
            speaker = sentObj.meta.speaker;
          }
        }
      }
    }
  }

  if (firstSec === null && locateInfo?.time_ranges?.from !== undefined) {
    firstSec = locateInfo.time_ranges.from;
  }

  return {
    quotes: Array.from(new Set(quotes)),
    timestampSec: firstSec,
    speaker,
  };
}

function buildListeningExplain(q, qsType, part) {
  const ansList = [];
  if (Array.isArray(q.correct_answers) && q.correct_answers.length > 0) {
    q.correct_answers.forEach((a) => a && ansList.push(String(a).trim()));
  } else if (q.correct_answer) {
    ansList.push(String(q.correct_answer).trim());
  }
  const ansText = ansList.join(', ');

  let selectedOptText = '';
  const opts = q.options && q.options.length > 0 ? q.options : qsType === 'SINGLE_CHOICE' || qsType === 'MULTIPLE_CHOICE_MANY' || qsType === 'TABLE_SELECTION' || qsType === 'MATCHING_ENDINGS' ? [] : [];
  if (q.options && q.options.length > 0) {
    const matched = q.options.filter((o) => ansList.includes(o.option)).map((o) => `${o.option}. ${o.text}`);
    if (matched.length) selectedOptText = matched.join(' | ');
  }

  const { quotes, timestampSec, speaker } = extractEvidenceFromLocate(part, q.locate_info);
  const timeTag = timestampSec !== null ? `[${fmtMMSS(timestampSec)}]` : '';
  const speakerTag = speaker ? `${speaker}` : 'Audio Transcript';

  const typeLabelMap = {
    GAP_FILLING: 'Điền từ vào chỗ trống (Nghe chính xác từ xuất hiện trong audio, lưu ý giới hạn số từ).',
    SUMMARY_COMPLETION: 'Điền từ vào bảng/ghi chú (Chú ý từ khóa đứng trước/sau chỗ trống và bẫy đổi ý).',
    SINGLE_CHOICE: 'Trắc nghiệm 1 đáp án (Nghe toàn bộ câu để loại trừ các phương án gây nhiễu).',
    MULTIPLE_CHOICE_MANY: 'Chọn nhiều đáp án đúng (Xác định các ý được cả speaker xác nhận/nhấn mạnh).',
    MATCHING_ENDINGS: 'Nối thông tin (Theo dõi thứ tự các mục A–H tương ứng với từng câu hỏi).',
    TABLE_SELECTION: 'Bản đồ / Sơ đồ (Theo dõi vị trí xuất phát và các từ chỉ phương hướng: next to, opposite, past...).',
    MATCHING_FEATURES: 'Nối đặc điểm với đối tượng tương ứng trong audio.',
  };

  const stepHint = typeLabelMap[qsType] || 'Nghe kỹ từ khóa định vị và paraphrase trong băng.';
  const quoteHtml =
    quotes.length > 0
      ? `<p style="margin-left: 16px; border-left: 3px solid #FF6D3A; padding-left: 10px;"><em>"${quotes.join(' ')}"</em></p>`
      : '';

  return [
    `<p><strong>Đáp án: ${selectedOptText || ansText}</strong></p>`,
    `<p><u><strong>Giải thích</strong></u></p>`,
    `<p>${stepHint}</p>`,
    `<p><u><strong>Vị trí trong bài</strong></u> ${speakerTag} ${timeTag}:</p>`,
    quoteHtml,
  ]
    .filter(Boolean)
    .join('');
}

async function main() {
  const cam15Path = path.join(__dirname, '..', 'src', 'data', 'cam15Quizzes.json');
  const cam15 = JSON.parse(fs.readFileSync(cam15Path, 'utf8'));

  // 1. Fetch canonical list metadata (tags, views, time) from live YouPass C15 endpoints
  console.log('Fetching canonical C15 tags & metadata from live YouPass...');
  const [rList, lList, wList] = await Promise.all([
    fetchJson(`${API_BASE}/quizzes?page_size=25&page=1&status=published&is_test=true&quiz_types=3&search=C15&mode=0&types=1&types=9`).catch(() => null),
    fetchJson(`${API_BASE}/quizzes?page_size=25&page=1&status=published&is_test=true&quiz_types=3&search=C15&mode=0&types=2&types=10`).catch(() => null),
    fetchJson(`${API_BASE}/quizzes?page_size=25&page=1&status=published&is_test=true&quiz_types=3&search=C15&mode=0&types=7`).catch(() => null),
  ]);

  const metaById = new Map();
  for (const listRes of [rList, lList, wList]) {
    for (const it of listRes?.data?.items || []) {
      metaById.set(String(it.id), it);
    }
  }
  console.log(`Loaded live metadata for ${metaById.size} C15 items.`);

  // 2. Manual verified locate_info fixes for the 10 questions missing locate_info
  const verifiedLocates = {
    '7301': {
      40: {
        paragraph_ranges: [{ start: { paragraph: 7, sentence: 1, index: 1 }, end: { paragraph: 7, sentence: 4, index: 1 } }],
      },
    },
    '7310': {
      23: {
        paragraph_ranges: [{ start: { paragraph: 4, sentence: 2, index: 1 }, end: { paragraph: 4, sentence: 3, index: 1 } }],
      },
      25: {
        paragraph_ranges: [{ start: { paragraph: 10, sentence: 2, index: 1 }, end: { paragraph: 10, sentence: 2, index: 1 } }],
      },
    },
    '7450': {
      17: {
        time_ranges: { from: 257.6, to: 277.1 },
        paragraph_ranges: [{ start: { paragraph: 7, sentence: 4, index: 1 }, end: { paragraph: 7, sentence: 5, index: 1 } }],
      },
      19: {
        time_ranges: { from: 288.4, to: 329.2 },
        paragraph_ranges: [{ start: { paragraph: 8, sentence: 3, index: 1 }, end: { paragraph: 8, sentence: 5, index: 1 } }],
      },
    },
    '7455': {
      17: {
        time_ranges: { from: 300.3, to: 313.6 },
        paragraph_ranges: [{ start: { paragraph: 10, sentence: 4, index: 1 }, end: { paragraph: 10, sentence: 5, index: 1 } }],
      },
      19: {
        time_ranges: { from: 358.2, to: 376.5 },
        paragraph_ranges: [{ start: { paragraph: 14, sentence: 1, index: 1 }, end: { paragraph: 14, sentence: 2, index: 1 } }],
      },
    },
    '7461': {
      21: {
        time_ranges: { from: 90.1, to: 103.1 },
        paragraph_ranges: [{ start: { paragraph: 7, sentence: 4, index: 1 }, end: { paragraph: 7, sentence: 4, index: 1 } }],
      },
      23: {
        time_ranges: { from: 125.3, to: 140.6 },
        paragraph_ranges: [
          { start: { paragraph: 12, sentence: 2, index: 1 }, end: { paragraph: 12, sentence: 2, index: 1 } },
          { start: { paragraph: 13, sentence: 2, index: 1 }, end: { paragraph: 13, sentence: 2, index: 1 } },
        ],
      },
    },
    '7464': {
      29: {
        time_ranges: { from: 362.5, to: 378.4 },
        paragraph_ranges: [
          { start: { paragraph: 25, sentence: 3, index: 1 }, end: { paragraph: 25, sentence: 4, index: 1 } },
          { start: { paragraph: 26, sentence: 1, index: 1 }, end: { paragraph: 26, sentence: 1, index: 1 } },
        ],
      },
    },
  };

  let patchedTags = 0;
  let patchedLocates = 0;
  let patchedExplains = 0;

  for (const [id, quiz] of Object.entries(cam15)) {
    const liveMeta = metaById.get(id);
    if (liveMeta) {
      if (liveMeta.tags && liveMeta.tags.length > 0) {
        quiz.tags = liveMeta.tags;
        patchedTags++;
      }
      if (liveMeta.total_submitted) {
        quiz.total_submitted = liveMeta.total_submitted;
      }
      if (liveMeta.time) {
        // Normalize Reading/Listening single-part display time to realistic 20/10 while preserving YouPass metadata cleanly
        quiz.time = quiz.type === 7 ? (quiz.writing_task_type === 1 ? 20 : 40) : quiz.type === 9 ? 20 : 15;
      }
    }

    if (quiz.type !== 7) {
      const part = quiz.parts?.[0];
      if (part) {
        for (const qs of part.question_sets || []) {
          for (const q of qs.questions || []) {
            // Apply verified locate fixes
            const fixLoc = verifiedLocates[id]?.[q.order];
            if (fixLoc && (!q.locate_info?.paragraph_ranges?.length)) {
              q.locate_info = fixLoc;
              patchedLocates++;
            }

            // Fill time_ranges from vocabs sentence meta if missing on Listening
            if ((quiz.type === 2 || quiz.type === 10) && q.locate_info?.paragraph_ranges?.length && !q.locate_info.time_ranges) {
              const firstR = q.locate_info.paragraph_ranges[0];
              const sent = getSentenceAt(part, firstR.start?.paragraph || 1, firstR.start?.sentence || 1);
              if (sent?.meta?.from !== undefined) {
                q.locate_info.time_ranges = {
                  from: sent.meta.from,
                  to: sent.meta.to || sent.meta.from + 10,
                };
              }
            }

            // Generate standardized Listening explanation if missing
            if ((quiz.type === 2 || quiz.type === 10) && !q.explain) {
              q.explain = buildListeningExplain(q, qs.question_type, part);
              patchedExplains++;
            }
          }
        }
      }
    }
  }

  // Fix Test 2 Section 3 vs Section 4 swapped local_audio paths
  if (cam15['7461']?.parts?.[0]) {
    cam15['7461'].parts[0].local_audio = '/audio/cam15/IELTS15_test2_audio3.mp3';
  }
  if (cam15['7458']?.parts?.[0]) {
    cam15['7458'].parts[0].local_audio = '/audio/cam15/IELTS15_test2_audio4.mp3';
  }

  // Ensure 11882 also mirrors 7453's tags if live item 11882 lacked section tags
  if (cam15['11882'] && cam15['7453']?.tags) {
    cam15['11882'].tags = cam15['7453'].tags;
  }

  fs.writeFileSync(cam15Path, JSON.stringify(cam15));
  console.log(`CAM15 enrichment complete: tags=${patchedTags}, locates=${patchedLocates}, listeningExplains=${patchedExplains}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
