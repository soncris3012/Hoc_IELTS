import {
  YouPassMockTestDetail,
  YouPassMockTestGroup,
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

// Detailed breakdown of parts for each mock test
export const CAM15_MOCK_DETAILS: Record<number, YouPassMockTestDetail> = {
  // Reading
  15101: {
    id: 15101,
    title: 'Cambridge IELTS 15 - Reading Test 1',
    skill_id: 1,
    quizzes: {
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
      part_1: { id: 7305, time: 20, question_count: 13 }, // Extinct species
      part_2: { id: 7307, time: 20, question_count: 13 }, // Urban engineers
      part_3: { id: 7306, time: 20, question_count: 14 }, // Having a laugh
    },
  },
  15103: {
    id: 15103,
    title: 'Cambridge IELTS 15 - Reading Test 3',
    skill_id: 1,
    quizzes: {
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
      part_1: { id: 7300, time: 20, question_count: 13 }, // Silbo Gomero
      part_2: { id: 7299, time: 20, question_count: 13 }, // Return of huarango
      part_3: { id: 7301, time: 20, question_count: 14 }, // Big businesses
    },
  },

  // Listening
  15201: {
    id: 15201,
    title: 'Cambridge IELTS 15 - Listening Test 1',
    skill_id: 2,
    quizzes: {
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
      part_1: { id: 7460, time: 10, question_count: 10 }, // Festival info
      part_2: { id: 7459, time: 10, question_count: 10 }, // Minster Park
      part_3: { id: 7458, time: 10, question_count: 10 }, // Mozambique
      part_4: { id: 7461, time: 10, question_count: 10 }, // Exploring Dickens
    },
  },
  15203: {
    id: 15203,
    title: 'Cambridge IELTS 15 - Listening Test 3',
    skill_id: 2,
    quizzes: {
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
      part_1: { id: 7451, time: 10, question_count: 10 }, // Customer Satisfaction
      part_2: { id: 7450, time: 10, question_count: 10 }, // Coft Valley
      part_3: { id: 7453, time: 10, question_count: 10 }, // Refrigeration
      part_4: { id: 7452, time: 10, question_count: 10 }, // Industrial Revolution
    },
  },
};

/**
 * Return list items for Cambridge 15 filtered by skill, passage/section/task
 */
export function getCambridge15ListItems(
  skill: 'reading' | 'listening' | 'writing',
  partFilter = 'null'
): YouPassQuizListItem[] {
  const all = Object.values(CAMBRIDGE_15_QUIZZES);

  return all
    .filter((q) => {
      if (skill === 'reading') {
        if (q.type !== 1 && q.type !== 9) return false;
        if (partFilter !== 'null') {
          // Part filter: 32=P1, 33=P2, 34=P3
          const pTag = (q.tags || []).find((t) => t.id === Number(partFilter));
          if (!pTag) return false;
        }
        return true;
      }
      if (skill === 'listening') {
        if (q.type !== 2 && q.type !== 10) return false;
        if (partFilter !== 'null') {
          // Part filter: 35=S1, 36=S2, 37=S3, 38=S4
          const sTag = (q.tags || []).find((t) => t.id === Number(partFilter));
          if (!sTag) return false;
        }
        return true;
      }
      if (skill === 'writing') {
        if (q.type !== 7) return false;
        if (partFilter === '1' && q.writing_task_type !== 1) return false;
        if (partFilter === '2' && q.writing_task_type !== 2) return false;
        return true;
      }
      return false;
    })
    .map((q) => ({
      id: q.id,
      type: q.type,
      mode: q.mode,
      title: q.title,
      status: q.status || 'published',
      time: q.time || (skill === 'writing' ? (q.writing_task_type === 1 ? 20 : 40) : 20),
      thumbnail: q.thumbnail,
      tags: q.tags || [
        { id: 14, title: 'Cambridge IELTS 15', code: 'C15' },
        ...(skill === 'reading'
          ? [{ id: 32, title: 'Passage', code: 'PASSAGE' }]
          : skill === 'listening'
          ? [{ id: 35, title: 'Section', code: 'SECTION' }]
          : [{ id: 39, title: `Task ${q.writing_task_type || 1}`, code: 'TASK' }]),
      ],
      total_submitted: q.total_submitted || 1240,
      vote_count: q.vote_count || 48,
      writing_task_type: q.writing_task_type,
      speaking_part_type: q.speaking_part_type,
      date_updated: q.date_updated,
      has_guided_retry: q.has_guided_retry ?? true,
    }));
}
