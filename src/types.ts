/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Topic {
  id: string;
  title: string;
  score: number;
  fullTitle?: string;
  introduction?: string;
  sections?: {
    title: string;
    content: string;
  }[];
  conclusion?: string;
}

export interface TimelineEvent {
  date: string;
  content: string;
}

export interface TrendData {
  date: string;
  value1: number;
  value2: number;
  value3: number;
}

export type ViewType = 'hot' | 'detail' | 'timeline' | 'trend' | 'related';
