import type { MetricKey } from '../types/game';

// Fixed display order for the four metrics. This order is used for layout only —
// the final-report logic never uses it to arbitrarily break ties.
export const METRIC_ORDER: MetricKey[] = [
  'politics',
  'economy',
  'society',
  'culture',
];

export const METRIC_LABELS: Record<MetricKey, string> = {
  politics: 'Саясат',
  economy: 'Экономика',
  society: 'Қоғам',
  culture: 'Мәдениет',
};

// Short glosses shown under the metric name in compact contexts.
export const METRIC_HINTS: Record<MetricKey, string> = {
  politics: 'Орталық биліктің тұрақтылығы және басқару қабілеті',
  economy: 'Қазына, сауда және шаруашылықтың жағдайы',
  society: 'Азаматтардың бірлігі, құқықтары және әлеуметтік тыныштық',
  culture: 'Сенім, ой еркіндігі, дәстүр және идеялардың дамуы',
};

export const INITIAL_METRIC_VALUE = 50;
