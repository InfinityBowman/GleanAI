export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'mixed';
  sample: string[];
}

export interface DataSchema {
  columns: ColumnInfo[];
  rowCount: number;
}

export interface ParsedData {
  fileName: string;
  filePath: string;
  rows: Record<string, unknown>[];
  schema: DataSchema;
}
