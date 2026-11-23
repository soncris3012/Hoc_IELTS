import { NextRequest, NextResponse } from 'next/server';
import initialCacheData from '@/data/youpassInitialCache.json';
import {
  CAM15_LISTENING_MOCK_GROUP,
  CAM15_MOCK_DETAILS,
  CAM15_READING_MOCK_GROUP,
  CAMBRIDGE_15_QUIZZES,
  getCambridge15ListItems,
} from '@/data/cambridge15Data';

const API_BASE = 'https://api.youpass.vn/v1/public';

// Typed wrapper over server-side offline cache
interface InitialCacheShape {
  totals: Record<string, number>;
  tagPositions: unknown[];
  lists: Record<string, unknown>;
  quizzes: Record<string, unknown>;
}

const initialCache = initialCacheData as unknown as InitialCacheShape;

async function fetchUpstream(url: string) {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'HocIELTS-YouPass-Mirror/1.0',
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) {
    throw new Error(`Upstream HTTP ${res.status}`);
  }
  const json = await res.json();
  return json?.data ?? json;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const action = searchParams.get('action') || 'list';

  try {
    if (action === 'tags') {
      try {
        const data = await fetchUpstream(`${API_BASE}/tag-positions`);
        return NextResponse.json({ success: true, data, totals: initialCache.totals });
      } catch {
        return NextResponse.json({
          success: true,
          cached: true,
          data: initialCache.tagPositions,
          totals: initialCache.totals,
        });
      }
    }

    if (action === 'quiz') {
      const id = searchParams.get('id');
      if (!id || !/^\d+$/.test(id)) {
        return NextResponse.json({ success: false, error: 'Missing or invalid quiz id' }, { status: 400 });
      }

      // Check Cambridge 15 offline cache first
      if (CAMBRIDGE_15_QUIZZES[id]) {
        return NextResponse.json({
          success: true,
          cached: true,
          source: 'cambridge15',
          data: CAMBRIDGE_15_QUIZZES[id],
        });
      }

      // Fast-path cached featured quizzes unless ?fresh=1
      if (searchParams.get('fresh') !== '1' && initialCache.quizzes[id]) {
        return NextResponse.json({ success: true, cached: true, data: initialCache.quizzes[id] });
      }
      try {
        const data = await fetchUpstream(`${API_BASE}/quizzes/${id}/true/null`);
        return NextResponse.json({ success: true, data });
      } catch (err) {
        if (initialCache.quizzes[id]) {
          return NextResponse.json({ success: true, cached: true, data: initialCache.quizzes[id] });
        }
        throw err;
      }
    }

    if (action === 'mock-list') {
      const skill = searchParams.get('skill') === '2' ? '2' : '1';
      const page = Math.max(1, Number(searchParams.get('page') || 1));
      const cacheKey = skill === '2' ? `mock_listening_${page}` : `mock_reading_${page}`;
      const cam15Group = skill === '2' ? CAM15_LISTENING_MOCK_GROUP : CAM15_READING_MOCK_GROUP;

      try {
        const data = await fetchUpstream(`${API_BASE}/mock-test/4/${page}/${skill}/priority.desc`);
        // Prepend Cambridge 15 Full Mock Test group on page 1
        if (page === 1 && data && Array.isArray(data.items)) {
          data.items = [cam15Group, ...data.items];
          data.total = (data.total || 0) + 1;
        }
        return NextResponse.json({ success: true, data });
      } catch (err) {
        if (initialCache.lists[cacheKey]) {
          const cachedData = initialCache.lists[cacheKey] as { items?: unknown[]; total?: number };
          if (page === 1 && cachedData && Array.isArray(cachedData.items)) {
            return NextResponse.json({
              success: true,
              cached: true,
              data: {
                ...cachedData,
                items: [cam15Group, ...cachedData.items],
                total: (cachedData.total || 0) + 1,
              },
            });
          }
          return NextResponse.json({ success: true, cached: true, data: initialCache.lists[cacheKey] });
        }
        throw err;
      }
    }

    if (action === 'mock-detail') {
      const id = searchParams.get('id');
      if (!id || !/^\d+$/.test(id)) {
        return NextResponse.json({ success: false, error: 'Missing or invalid mock test id' }, { status: 400 });
      }
      const numId = Number(id);
      if (CAM15_MOCK_DETAILS[numId]) {
        return NextResponse.json({ success: true, data: CAM15_MOCK_DETAILS[numId] });
      }

      const data = await fetchUpstream(`${API_BASE}/mock-test/detail/${id}`);
      return NextResponse.json({ success: true, data });
    }

    if (action === 'speaking') {
      const part = ['1', '2', '3'].includes(searchParams.get('part') || '')
        ? searchParams.get('part')!
        : '1';
      const page = Math.max(1, Number(searchParams.get('page') || 1));
      const bookType = searchParams.get('bookType') || 'null';
      const search = (searchParams.get('search') || '').trim();
      const cacheKey = `speaking_${part}_${page}`;

      try {
        let url: string;
        if (search) {
          const qs = new URLSearchParams({
            page_size: '20',
            page: String(page),
            status: 'published',
            speaking_part_type: part,
            search,
            mode: '0',
          });
          if (bookType !== 'null') qs.set('tag_book_type', bookType);
          url = `${API_BASE}/speaking-topics?${qs.toString()}`;
        } else {
          url = `${API_BASE}/speaking-topics/list/20/${part}/${encodeURIComponent(bookType)}/${page}`;
        }
        const data = await fetchUpstream(url);
        return NextResponse.json({ success: true, data });
      } catch (err) {
        if (!search && bookType === 'null' && initialCache.lists[cacheKey]) {
          return NextResponse.json({ success: true, cached: true, data: initialCache.lists[cacheKey] });
        }
        throw err;
      }
    }

    // Default action === 'list' (Reading / Listening / Writing)
    const skill = (searchParams.get('skill') || 'reading') as 'reading' | 'listening' | 'writing';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const part = searchParams.get('part') || 'null';
    const qType = searchParams.get('qType') || 'null';
    const bookType = searchParams.get('bookType') || 'null';
    const topic = searchParams.get('topic') || 'null';
    const rawSearch = (searchParams.get('search') || '').trim();

    // Smart search normalization:
    // "cam 15" -> "C15", "cam 15 test 1" -> "C15T1", "cambridge 15" -> "C15", "cambridge" -> "[C"
    let search = rawSearch;
    if (rawSearch) {
      const mFull = rawSearch.match(/(?:cam(?:bridge)?|ielts)\s*([0-9]{1,2})\s*(?:test|t)\s*([1-4])/i);
      if (mFull) {
        search = `C${mFull[1]}T${mFull[2]}`;
      } else {
        const mBook = rawSearch.match(/(?:cam(?:bridge)?|ielts)\s*([0-9]{1,2})/i);
        if (mBook) {
          search = `C${mBook[1]}`;
        } else if (/^c\s*([0-9]{1,2})$/i.test(rawSearch)) {
          const mC = rawSearch.match(/^c\s*([0-9]{1,2})$/i);
          if (mC) search = `C${mC[1]}`;
        } else if (/^(?:cambridge|cam)$/i.test(rawSearch)) {
          search = '[C';
        }
      }
    }

    const typeCodes: Record<string, string> = {
      reading: '1,9',
      listening: '2,10',
      writing: '7',
    };
    const typesParam = typeCodes[skill] || '1,9';

    // Fast-path: If user specifically searched for C15, return C15 items directly
    if (search.toUpperCase() === 'C15') {
      const c15Items = getCambridge15ListItems(skill, part);
      return NextResponse.json({
        success: true,
        source: 'cambridge15_fastpath',
        data: {
          items: c15Items,
          total: c15Items.length,
          page: 1,
          page_size: 20,
        },
      });
    }

    // Determine cache key for first page unfiltered views
    let cacheKey: string | null = null;
    if (!search && page === 1 && qType === 'null' && bookType === 'null' && topic === 'null') {
      if (skill === 'reading' && part === 'null') cacheKey = 'reading_1';
      else if (skill === 'listening' && part === 'null') cacheKey = 'listening_1';
      else if (skill === 'writing') {
        cacheKey = part === '1' ? 'writing_1_1' : part === '2' ? 'writing_2_1' : 'writing_all_1';
      }
    }

    try {
      let url: string;
      if (search) {
        const qs = new URLSearchParams({
          page_size: '20',
          page: String(page),
          status: 'published',
          is_test: 'true',
          quiz_types: '3',
          search,
          mode: '0',
        });
        if (skill === 'reading') {
          qs.append('types', '1');
          qs.append('types', '9');
          if (part !== 'null') qs.set('tag_passage', part);
        } else if (skill === 'listening') {
          qs.append('types', '2');
          qs.append('types', '10');
          if (part !== 'null') qs.set('tag_section', part);
        } else {
          qs.append('types', '7');
          if (part !== 'null') qs.set('writing_task_type', part);
        }
        if (qType !== 'null') qs.set('tag_question_type', qType);
        if (bookType !== 'null') qs.set('tag_book_type', bookType);
        if (topic !== 'null') qs.set('tag_topic', topic);
        url = `${API_BASE}/quizzes?${qs.toString()}`;
      } else {
        url = `${API_BASE}/quizzes/list/${typesParam}/3/${page}/true/${encodeURIComponent(
          part
        )}/${encodeURIComponent(qType)}/${encodeURIComponent(bookType)}/${encodeURIComponent(topic)}`;
      }

      const data = await fetchUpstream(url);

      // If user selected "Cambridge C10 - C20" (bookType === '14') and on page 1,
      // prepend Cambridge 15 items so they are always accessible!
      if (bookType === '14' && page === 1 && data && Array.isArray(data.items)) {
        const c15Items = getCambridge15ListItems(skill, part);
        const existingIds = new Set(data.items.map((it: { id: number }) => it.id));
        const missingC15 = c15Items.filter((it) => !existingIds.has(it.id));
        data.items = [...missingC15, ...data.items];
        data.total = (data.total || 0) + missingC15.length;
      }

      return NextResponse.json({ success: true, data });
    } catch (err) {
      if (cacheKey && initialCache.lists[cacheKey]) {
        return NextResponse.json({ success: true, cached: true, data: initialCache.lists[cacheKey] });
      }
      throw err;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error fetching YouPass API';
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}
