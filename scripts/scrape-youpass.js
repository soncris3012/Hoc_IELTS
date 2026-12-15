const fs = require('fs');
const path = require('path');
const https = require('https');

const API_BASE = 'https://api.youpass.vn/v1/public';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          Accept: 'application/json',
        },
        timeout: 12000,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(new Error(`Invalid JSON from ${url}: ${err.message}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error(`Timeout fetching ${url}`));
    });
  });
}

async function safeFetch(url) {
  try {
    const res = await fetchJson(url);
    return res?.data ?? res;
  } catch (err) {
    console.warn('Warning fetching', url, err.message);
    return null;
  }
}

async function runBatch(items, fn, batchSize = 6) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    const out = await Promise.all(chunk.map(fn));
    results.push(...out);
  }
  return results;
}

async function main() {
  console.log('Starting expanded YouPass live data scrape...');

  const [
    reading1,
    reading2,
    listening1,
    listening2,
    writingAll1,
    writingT1_1,
    writingT1_2,
    writingT2_1,
    writingT2_2,
    tagPositions,
  ] = await Promise.all([
    safeFetch(`${API_BASE}/quizzes/list/1,9/3/1/true/null/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/1,9/3/2/true/null/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/2,10/3/1/true/null/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/2,10/3/2/true/null/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/7/3/1/true/null/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/7/3/1/true/1/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/7/3/2/true/1/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/7/3/1/true/2/null/null/null`),
    safeFetch(`${API_BASE}/quizzes/list/7/3/2/true/2/null/null/null`),
    safeFetch(`${API_BASE}/tag-positions`),
  ]);

  // Fetch all 4 pages of Reading & Listening Mock Test groups
  const mockPages = [1, 2, 3, 4];
  const mockReadingPages = await Promise.all(
    mockPages.map((p) => safeFetch(`${API_BASE}/mock-test/4/${p}/1/priority.desc`))
  );
  const mockListeningPages = await Promise.all(
    mockPages.map((p) => safeFetch(`${API_BASE}/mock-test/4/${p}/2/priority.desc`))
  );

  // Fetch Speaking Part 1 (pages 1..7), Part 2 (page 1), Part 3 (pages 1..4)
  const [speakingP1Pages, speakingP2Page1, speakingP3Pages] = await Promise.all([
    Promise.all([1, 2, 3, 4, 5, 6, 7].map((p) => safeFetch(`${API_BASE}/speaking-topics/list/20/${p === 1 ? '1' : '1'}/null/${p}`))),
    safeFetch(`${API_BASE}/speaking-topics/list/20/2/null/1`),
    Promise.all([1, 2, 3, 4].map((p) => safeFetch(`${API_BASE}/speaking-topics/list/20/3/null/${p}`))),
  ]);

  // Collect all mock test IDs to cache mockDetails
  const mockIds = new Set();
  for (const pageObj of [...mockReadingPages, ...mockListeningPages]) {
    for (const grp of pageObj?.items || []) {
      for (const mt of grp.mock_tests || []) {
        if (mt?.id) mockIds.add(mt.id);
      }
    }
  }

  console.log(`Fetching mockDetails for ${mockIds.size} full mock tests...`);
  const mockDetails = {};
  const mockIdList = Array.from(mockIds);
  const mockDetailRes = await runBatch(
    mockIdList,
    (id) => safeFetch(`${API_BASE}/mock-test/detail/${id}`),
    8
  );
  mockIdList.forEach((id, idx) => {
    if (mockDetailRes[idx]) {
      mockDetails[String(id)] = mockDetailRes[idx];
    }
  });

  // Fetch Cambridge C10-C20 search lists across Reading, Listening, Writing
  const camLists = {};
  const camCodes = ['C10', 'C11', 'C12', 'C13', 'C14', 'C16', 'C17', 'C18', 'C19', 'C20'];
  console.log('Fetching Cambridge C10-C20 lists...');
  await runBatch(
    camCodes,
    async (code) => {
      const [r, l, w] = await Promise.all([
        safeFetch(`${API_BASE}/quizzes?page_size=20&page=1&status=published&is_test=true&quiz_types=3&search=${code}&mode=0&types=1&types=9`),
        safeFetch(`${API_BASE}/quizzes?page_size=20&page=1&status=published&is_test=true&quiz_types=3&search=${code}&mode=0&types=2&types=10`),
        safeFetch(`${API_BASE}/quizzes?page_size=20&page=1&status=published&is_test=true&quiz_types=3&search=${code}&mode=0&types=7`),
      ]);
      if (r) camLists[`${code}_reading`] = r;
      if (l) camLists[`${code}_listening`] = l;
      if (w) camLists[`${code}_writing`] = w;
    },
    3
  );

  // Representative & latest quizzes across skills for fast cached access + offline resilience
  const quizIdsToCache = new Set([
    14065, // [Simulation Q4] Sloths
    13985, // [YouPass Collect] - Photography magazines and Photo Safari tour
    14076, // [YouPass Collect] - Fire Exit Plan in a College Accommodation
    13858, // [Simulation Q4] The Lego brick
    13860, // [Simulation Q4] Predicting our future happiness
    13794, // [YouPass Collect] - The Power of Strangers
    13792, // [YouPass Collect] - The rise of short-sightedness
    13908, // Full Reading Mock Test
    13870, // Listening Section 1 Hollowmere
    13872, // Listening Section 2 Whitegull
    11896, // Listening Map Accommodation Agency
    13847, // Writing Task 1 Coal mine redevelopment
    10294, // Writing Task 2 Technology's Impact
    14063, // Reading Simulation Test 18 Full
    12378, // Listening Simulation Test 1 Full
    6150,  // Speaking Part 1 sample
    3600,  // Speaking Part 1 sample
    6177,  // Speaking Part 1 sample
    5633,  // Speaking Part 2 sample with full notes + vocab
    12855, // Speaking Part 2 [T09-12/26] New topic
    12856, // Speaking Part 3 [T09-12/26]
  ]);

  (reading1?.items || []).slice(0, 8).forEach((q) => quizIdsToCache.add(q.id));
  (listening1?.items || []).slice(0, 6).forEach((q) => quizIdsToCache.add(q.id));
  (writingT1_1?.items || []).slice(0, 5).forEach((q) => quizIdsToCache.add(q.id));
  (writingT2_1?.items || []).slice(0, 5).forEach((q) => quizIdsToCache.add(q.id));
  (speakingP1Pages[0]?.topics || []).slice(0, 3).forEach((t) => {
    if (t?.quizzes?.[0]?.id) quizIdsToCache.add(t.quizzes[0].id);
  });
  (speakingP2Page1?.topics || []).slice(0, 5).forEach((t) => {
    if (t?.quizzes?.[0]?.id) quizIdsToCache.add(t.quizzes[0].id);
  });

  console.log(`Fetching detailed data for ${quizIdsToCache.size} quizzes...`);
  const quizzes = {};
  const ids = Array.from(quizIdsToCache);
  const quizResults = await runBatch(
    ids,
    (id) => safeFetch(`${API_BASE}/quizzes/${id}/true/null`),
    6
  );
  ids.forEach((id, idx) => {
    if (quizResults[idx]) {
      quizzes[String(id)] = quizResults[idx];
    }
  });

  const lists = {
    reading_1: reading1,
    reading_2: reading2,
    listening_1: listening1,
    listening_2: listening2,
    writing_all_1: writingAll1,
    writing_1_1: writingT1_1,
    writing_1_2: writingT1_2,
    writing_2_1: writingT2_1,
    writing_2_2: writingT2_2,
    speaking_2_1: speakingP2Page1,
  };

  mockReadingPages.forEach((d, idx) => {
    if (d) lists[`mock_reading_${idx + 1}`] = d;
  });
  mockListeningPages.forEach((d, idx) => {
    if (d) lists[`mock_listening_${idx + 1}`] = d;
  });
  speakingP1Pages.forEach((d, idx) => {
    if (d) lists[`speaking_1_${idx + 1}`] = d;
  });
  speakingP3Pages.forEach((d, idx) => {
    if (d) lists[`speaking_3_${idx + 1}`] = d;
  });

  const cachePayload = {
    generatedAt: new Date().toISOString(),
    totals: {
      reading: reading1?.total || 581,
      listening: listening1?.total || 757,
      writingAll: writingAll1?.total || 904,
      writingTask1: writingT1_1?.total || 390,
      writingTask2: writingT2_1?.total || 514,
      speakingPart1: speakingP1Pages[0]?.total || 139,
      speakingPart2: speakingP2Page1?.total || 12,
      speakingPart3: speakingP3Pages[0]?.total || 248,
      mockReading: mockReadingPages[0]?.total || 15,
      mockListening: mockListeningPages[0]?.total || 15,
    },
    tagPositions: tagPositions || [],
    lists,
    camLists,
    mockDetails,
    quizzes,
  };

  const outPath = path.join(__dirname, '..', 'src', 'data', 'youpassInitialCache.json');
  fs.writeFileSync(outPath, JSON.stringify(cachePayload));
  const stats = fs.statSync(outPath);
  console.log(`Done! Saved ${(stats.size / 1024 / 1024).toFixed(2)} MB to ${outPath}`);
  console.log('Cached quiz count:', Object.keys(quizzes).length);
  console.log('Cached mockDetails count:', Object.keys(mockDetails).length);
  console.log('Cached camLists count:', Object.keys(camLists).length);
  console.log('Totals:', cachePayload.totals);
}

main().catch((err) => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
