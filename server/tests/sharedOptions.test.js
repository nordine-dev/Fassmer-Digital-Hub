import { describe, expect, it } from 'vitest';
import * as boatOptions from '../../client/src/utils/boatOptions.js';
import * as inspectionOptions from '../../client/src/utils/inspectionOptions.js';
import * as issueOptions from '../../client/src/utils/issueOptions.js';
import { checkLabel, label } from '../../client/src/utils/labels.js';
import * as server from '../src/models/constants.js';
import * as userOptions from '../../client/src/utils/userOptions.js';
import * as serverLabels from '../src/utils/labels.js';
import { createChecklist } from '../src/config/checklistTemplate.js';
import { recentMonths } from '../src/services/dashboardService.js';

describe('shared vocabularies', () => {
  it('match between client and server', () => {
    for (const [name, values] of Object.entries({ ...boatOptions, ...inspectionOptions, ...issueOptions, ...userOptions })) {
      if (Array.isArray(values)) expect(values, name).toEqual(server[name]);
    }
    expect(Object.keys(boatOptions.STATUS_TONES)).toEqual(server.BOAT_STATUSES);
    expect(Object.keys(inspectionOptions.OUTCOME_TONES)).toEqual(server.INSPECTION_OUTCOMES);
    expect(Object.keys(issueOptions.SEVERITY_TONES)).toEqual(server.ISSUE_SEVERITIES);
    expect(Object.keys(issueOptions.ISSUE_STATUS_TONES)).toEqual(server.ISSUE_STATUSES);
  });

  it('have a German label for every stored value', () => {
    for (const value of Object.values(server).flat()) expect(label(value), value).not.toBe(value);
    for (const item of createChecklist()) expect(checkLabel(item.label), item.label).not.toBe(item.label);
    const { CATEGORY_LABELS, SEVERITY_LABELS, CHECK_LABELS, BOAT_TYPE_LABELS, RESULT_LABELS, OUTCOME_LABELS } = serverLabels;
    for (const [value, text] of Object.entries({ ...CATEGORY_LABELS, ...SEVERITY_LABELS, ...BOAT_TYPE_LABELS, ...RESULT_LABELS, ...OUTCOME_LABELS })) expect(label(value)).toBe(text);
    for (const [value, text] of Object.entries(CHECK_LABELS)) expect(checkLabel(value)).toBe(text);
    for (const item of createChecklist()) expect(CHECK_LABELS).toHaveProperty([item.label]);
    expect(Object.keys(BOAT_TYPE_LABELS)).toEqual(server.BOAT_TYPES);
    expect(Object.keys(RESULT_LABELS)).toEqual(server.CHECK_RESULTS);
    expect(Object.keys(OUTCOME_LABELS)).toEqual(server.INSPECTION_OUTCOMES);
    expect(Object.keys(CATEGORY_LABELS)).toEqual(server.ISSUE_CATEGORIES);
    expect(Object.keys(SEVERITY_LABELS)).toEqual(server.ISSUE_SEVERITIES);
  });

  it('cover every category in the checklist', () => {
    expect([...new Set(createChecklist().map((item) => item.category))]).toEqual(server.CATEGORIES);
  });

  it('list six months across a year boundary', () => {
    expect(recentMonths(new Date('2027-02-28T23:00:00Z'))).toEqual(['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02']);
  });
});
