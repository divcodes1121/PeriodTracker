import {
  buildExport,
  serializeExport,
  exportFilename,
  summarizeExport,
  EXPORT_VERSION,
} from './dataExport';

const AT = new Date('2026-07-29T18:30:00.000Z');

const input = {
  user: { name: 'A', cycleLength: 28 },
  periodEntries: [{ id: 'p1' }, { id: 'p2' }],
  symptomLogs: [{ id: 's1' }],
  moodEntries: [],
};

describe('buildExport', () => {
  it('carries a version so a future importer can branch on the shape', () => {
    expect(buildExport(input, AT).exportVersion).toBe(EXPORT_VERSION);
  });

  it('is a pure function of its input', () => {
    expect(buildExport(input, AT)).toEqual(buildExport(input, AT));
  });

  it('includes every record the user entered', () => {
    const { data } = buildExport(input, AT);
    expect(data.periods).toHaveLength(2);
    expect(data.symptoms).toHaveLength(1);
    expect(data.profile).toEqual(input.user);
  });

  /**
   * Predictions and phase are recomputed from these records on load. Writing
   * them into the file would freeze a guess into a document that outlives the
   * maths that produced it, and a reader could not tell which numbers were
   * recorded and which were inferred.
   */
  it('contains nothing derived', () => {
    const { data } = buildExport(input, AT);
    const keys = Object.keys(data);
    for (const derived of ['predictions', 'phase', 'insights', 'garden', 'nextPeriod']) {
      expect(keys).not.toContain(derived);
    }
  });

  it('tells the reader the file is plain and unencrypted', () => {
    expect(buildExport(input, AT).notice.toLowerCase()).toContain('anyone who opens it');
  });

  it('survives a store with empty collections', () => {
    const empty = { user: null, periodEntries: [], symptomLogs: [], moodEntries: [] };
    expect(() => serializeExport(buildExport(empty, AT))).not.toThrow();
  });
});

describe('exportFilename', () => {
  /**
   * Colons are legal on Android and illegal on iOS and Windows, and an ISO
   * timestamp is full of them — a filename that works on one platform and
   * fails on another is the kind of bug that only shows up in a store review.
   */
  it('carries no character that is illegal on any target filesystem', () => {
    const name = exportFilename(AT);
    expect(name).toBe('mensia-export-2026-07-29.json');
    expect(name).not.toMatch(/[:*?"<>|\\/]/);
  });
});

describe('summarizeExport', () => {
  it('pluralises each count', () => {
    expect(summarizeExport(input)).toBe('2 periods · 1 symptom log');
  });

  it('says so plainly when there is nothing but a profile', () => {
    const s = summarizeExport({ user: {}, periodEntries: [], symptomLogs: [], moodEntries: [] });
    expect(s).toContain('Nothing logged yet');
  });
});
