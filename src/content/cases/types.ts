export type CaseCategory = 'level-recap' | 'variant' | 'official';

export interface CaseEntry {
  id: string;
  category: CaseCategory;
  title: string;
  summary: string;
  tactics: string[];
  redFlags: string[];
  defense: string[];
  source: string;
}
