import {
  YouPassMockTestDetail,
  YouPassMockTestGroup,
  YouPassPart,
  YouPassQuizDetail,
  YouPassQuizListItem,
} from '@/types/youpass';
import cam15QuizzesJson from './cam15Quizzes.json';

export const CAMBRIDGE_15_QUIZZES = cam15QuizzesJson as unknown as Record<string, YouPassQuizDetail>;

export const CAMBRIDGE_15_PDF_URL = '/books/Cambridge_IELTS_15_Academic.pdf';

// 4 Full Mock Tests for Reading
export const CAM15_READING_MOCK_GROUP: YouPassMockTestGroup = {
  title: 'Cambridge IELTS 15 Academic - Reading (Full 4 Tests)',
  mock_tests: [
    {
      id: 15101,
      title: 'Cambridge IELTS 15 - Reading Test 1',
      book_code: 'CAM 15',
      skill_id: 1,
      thumbnail: 'fa84ef8b-9264-49c9-a661-2e91edfd12da',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
    {
      id: 15102,
      title: 'Cambridge IELTS 15 - Reading Test 2',
      book_code: 'CAM 15',
      skill_id: 1,
      thumbnail: 'eab528a1-03f7-498a-8c61-51d6a4b96ab1',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
    {
      id: 15103,
      title: 'Cambridge IELTS 15 - Reading Test 3',
      book_code: 'CAM 15',
      skill_id: 1,
      thumbnail: '89bcebff-6f5a-4bc2-859d-5806e5bb1f6f',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
    {
      id: 15104,
      title: 'Cambridge IELTS 15 - Reading Test 4',
      book_code: 'CAM 15',
      skill_id: 1,
      thumbnail: '18217eaf-a563-4a7f-95c5-b23a21bb1414',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
  ],
};

// 4 Full Mock Tests for Listening
export const CAM15_LISTENING_MOCK_GROUP: YouPassMockTestGroup = {
  title: 'Cambridge IELTS 15 Academic - Listening (Full 4 Tests + Audio MP3)',
  mock_tests: [
    {
      id: 15201,
      title: 'Cambridge IELTS 15 - Listening Test 1',
      book_code: 'CAM 15',
      skill_id: 2,
      thumbnail: '64b4be6c-0c06-4334-89ee-b70d02ab2deb',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
    {
      id: 15202,
      title: 'Cambridge IELTS 15 - Listening Test 2',
      book_code: 'CAM 15',
      skill_id: 2,
      thumbnail: '5a644e49-c1f1-41bc-baa6-89b395bf6a79',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
    {
      id: 15203,
      title: 'Cambridge IELTS 15 - Listening Test 3',
      book_code: 'CAM 15',
      skill_id: 2,
      thumbnail: '4b51e66e-651a-4427-8840-d789b3635887',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
    {
      id: 15204,
      title: 'Cambridge IELTS 15 - Listening Test 4',
      book_code: 'CAM 15',
      skill_id: 2,
      thumbnail: '55cfeed6-5db8-4e27-8fc6-e90b6300517e',
      source: 'Cambridge University Press 2020',
      has_guided_retry: true,
    },
  ],
};

// Detailed breakdown of full tests + canonical part sequences
export const CAM15_MOCK_DETAILS: Record<number, YouPassMockTestDetail> = {
  // Reading
  15101: {
    id: 15101,
    title: 'Cambridge IELTS 15 - Reading Test 1',
    skill_id: 1,
    quizzes: {
      full: { id: 15111, time: 60, question_count: 40 },
      part_1: { id: 7309, time: 20, question_count: 13 }, // Nutmeg
      part_2: { id: 7310, time: 20, question_count: 13 }, // Driverless cars
      part_3: { id: 7308, time: 20, question_count: 14 }, // What is exploration?
    },
  },
  15102: {
    id: 15102,
    title: 'Cambridge IELTS 15 - Reading Test 2',
    skill_id: 1,
    quizzes: {
      full: { id: 15112, time: 60, question_count: 40 },
      part_1: { id: 7307, time: 20, question_count: 13 }, // Urban engineers
      part_2: { id: 7305, time: 20, question_count: 13 }, // Extinct species
      part_3: { id: 7306, time: 20, question_count: 14 }, // Having a laugh
    },
  },
  15103: {
    id: 15103,
    title: 'Cambridge IELTS 15 - Reading Test 3',
    skill_id: 1,
    quizzes: {
      full: { id: 15113, time: 60, question_count: 40 },
      part_1: { id: 7304, time: 20, question_count: 13 }, // Henry Moore
      part_2: { id: 7303, time: 20, question_count: 13 }, // The Desolenator
      part_3: { id: 7302, time: 20, question_count: 14 }, // Fairy tales
    },
  },
  15104: {
    id: 15104,
    title: 'Cambridge IELTS 15 - Reading Test 4',
    skill_id: 1,
    quizzes: {
      full: { id: 15114, time: 60, question_count: 40 },
      part_1: { id: 7299, time: 20, question_count: 13 }, // Return of huarango
      part_2: { id: 7300, time: 20, question_count: 13 }, // Silbo Gomero
      part_3: { id: 7301, time: 20, question_count: 14 }, // Big businesses
    },
  },

  // Listening
  15201: {
    id: 15201,
    title: 'Cambridge IELTS 15 - Listening Test 1',
    skill_id: 2,
    quizzes: {
      full: { id: 15211, time: 40, question_count: 40 },
      part_1: { id: 7462, time: 10, question_count: 10 }, // Bankside Recruitment
      part_2: { id: 7463, time: 10, question_count: 10 }, // Matthews Island
      part_3: { id: 7464, time: 10, question_count: 10 }, // Birth Order
      part_4: { id: 7465, time: 10, question_count: 10 }, // Eucalyptus Tree
    },
  },
  15202: {
    id: 15202,
    title: 'Cambridge IELTS 15 - Listening Test 2',
    skill_id: 2,
    quizzes: {
      full: { id: 15212, time: 40, question_count: 40 },
      part_1: { id: 7460, time: 10, question_count: 10 }, // Festival info
      part_2: { id: 7459, time: 10, question_count: 10 }, // Minster Park
      part_3: { id: 7461, time: 10, question_count: 10 }, // Exploring Dickens
      part_4: { id: 7458, time: 10, question_count: 10 }, // Mozambique
    },
  },
  15203: {
    id: 15203,
    title: 'Cambridge IELTS 15 - Listening Test 3',
    skill_id: 2,
    quizzes: {
      full: { id: 15213, time: 40, question_count: 40 },
      part_1: { id: 7454, time: 10, question_count: 10 }, // Employment Agency
      part_2: { id: 7455, time: 10, question_count: 10 }, // Street Play
      part_3: { id: 7457, time: 10, question_count: 10 }, // Media Coverage
      part_4: { id: 7456, time: 10, question_count: 10 }, // Early history
    },
  },
  15204: {
    id: 15204,
    title: 'Cambridge IELTS 15 - Listening Test 4',
    skill_id: 2,
    quizzes: {
      full: { id: 15214, time: 40, question_count: 40 },
      part_1: { id: 7451, time: 10, question_count: 10 }, // Customer Satisfaction
      part_2: { id: 7450, time: 10, question_count: 10 }, // Coft Valley
      part_3: { id: 7453, time: 10, question_count: 10 }, // Refrigeration
      part_4: { id: 7452, time: 10, question_count: 10 }, // Industrial Revolution
    },
  },
};

const FULL_TEST_BLUEPRINTS: Record<
  number,
  { mockId: number; title: string; type: number; time: number; partIds: number[] }
> = {
  15111: { mockId: 15101, title: 'Cambridge IELTS 15 - Full Reading Test 1', type: 9, time: 60, partIds: [7309, 7310, 7308] },
  15112: { mockId: 15102, title: 'Cambridge IELTS 15 - Full Reading Test 2', type: 9, time: 60, partIds: [7307, 7305, 7306] },
  15113: { mockId: 15103, title: 'Cambridge IELTS 15 - Full Reading Test 3', type: 9, time: 60, partIds: [7304, 7303, 7302] },
  15114: { mockId: 15104, title: 'Cambridge IELTS 15 - Full Reading Test 4', type: 9, time: 60, partIds: [7299, 7300, 7301] },
  15211: { mockId: 15201, title: 'Cambridge IELTS 15 - Full Listening Test 1', type: 10, time: 40, partIds: [7462, 7463, 7464, 7465] },
  15212: { mockId: 15202, title: 'Cambridge IELTS 15 - Full Listening Test 2', type: 10, time: 40, partIds: [7460, 7459, 7461, 7458] },
  15213: { mockId: 15203, title: 'Cambridge IELTS 15 - Full Listening Test 3', type: 10, time: 40, partIds: [7454, 7455, 7457, 7456] },
  15214: { mockId: 15204, title: 'Cambridge IELTS 15 - Full Listening Test 4', type: 10, time: 40, partIds: [7451, 7450, 7453, 7452] },
};

/**
 * Retrieve any Cambridge 15 single quiz or assembled 40-question Full Test by ID.
 */
export function getCambridge15QuizById(id: string | number): YouPassQuizDetail | null {
  const numId = Number(id);
  const strId = String(id);
  if (CAMBRIDGE_15_QUIZZES[strId]) {
    return CAMBRIDGE_15_QUIZZES[strId];
  }

  const bp = FULL_TEST_BLUEPRINTS[numId];
  if (!bp) return null;

  const combinedParts: YouPassPart[] = [];
  bp.partIds.forEach((pid, idx) => {
    const subQuiz = CAMBRIDGE_15_QUIZZES[String(pid)];
    const subPart = subQuiz?.parts?.[0];
    if (subPart) {
      combinedParts.push({
        ...subPart,
        passage: idx + 1,
        title: subPart.title || subQuiz.title,
      });
    }
  });

  const firstSub = CAMBRIDGE_15_QUIZZES[String(bp.partIds[0])];
  return {
    id: numId,
    type: bp.type,
    mode: 0,
    title: bp.title,
    status: 'published',
    time: bp.time,
    thumbnail: firstSub?.thumbnail,
    mock_test_id: bp.mockId,
    mock_test_type: 1,
    has_guided_retry: true,
    parts: combinedParts,
  };
}

/**
 * Return list items for Cambridge 15 filtered by skill, passage/section/task, question type, and topic.
 */
export function getCambridge15ListItems(
  skill: 'reading' | 'listening' | 'writing',
  partFilter = 'null',
  qTypeFilter = 'null',
  topicFilter = 'null'
): YouPassQuizListItem[] {
  const all = Object.values(CAMBRIDGE_15_QUIZZES).filter((q) => q.id !== 11882);

  return all
    .filter((q) => {
      if (skill === 'reading') {
        if (q.type !== 1 && q.type !== 9) return false;
      } else if (skill === 'listening') {
        if (q.type !== 2 && q.type !== 10) return false;
      } else if (skill === 'writing') {
        if (q.type !== 7) return false;
      } else {
        return false;
      }

      if (partFilter !== 'null') {
        if (skill === 'writing') {
          if (String(q.writing_task_type || '') !== partFilter) return false;
        } else {
          const pTag = (q.tags || []).find((t) => t.id === Number(partFilter));
          if (!pTag) return false;
        }
      }

      if (qTypeFilter !== 'null') {
        const qtTag = (q.tags || []).find((t) => t.id === Number(qTypeFilter));
        if (!qtTag) return false;
      }

      if (topicFilter !== 'null') {
        const tpTag = (q.tags || []).find((t) => t.id === Number(topicFilter));
        if (!tpTag) return false;
      }

      return true;
    })
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((q) => ({
      id: q.id,
      type: q.type,
      mode: q.mode,
      title: q.title,
      status: q.status || 'published',
      time: q.time || (skill === 'writing' ? (q.writing_task_type === 1 ? 20 : 40) : 20),
      thumbnail: q.thumbnail,
      tags: q.tags || [],
      total_submitted: q.total_submitted || 1240,
      vote_count: q.vote_count || 48,
      writing_task_type: q.writing_task_type,
      speaking_part_type: q.speaking_part_type,
      date_updated: q.date_updated,
      has_guided_retry: q.has_guided_retry ?? true,
    }));
}
