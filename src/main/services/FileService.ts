import { dialog } from 'electron';
import { readFile } from 'fs/promises';
import { basename, extname } from 'path';
import Papa from 'papaparse';
import type { ParsedData, ColumnInfo, DataSchema } from '../types/file.types';

const MAX_SAMPLE_VALUES = 5;

export class FileService {
  async pickAndParseFile(): Promise<ParsedData | null> {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: 'Data Files', extensions: ['csv', 'tsv', 'json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const filePath = result.filePaths[0];
    const ext = extname(filePath).toLowerCase();
    const content = await readFile(filePath, 'utf-8');

    let rows: Record<string, unknown>[];

    if (ext === '.json') {
      const parsed = JSON.parse(content);
      rows = Array.isArray(parsed) ? parsed : [parsed];
    } else {
      // CSV or TSV
      const delimiter = ext === '.tsv' ? '\t' : undefined;
      const parsed = Papa.parse(content, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        delimiter,
      });
      rows = parsed.data as Record<string, unknown>[];
    }

    const schema = this.inferSchema(rows);

    return {
      fileName: basename(filePath),
      filePath,
      rows,
      schema,
    };
  }

  private inferSchema(rows: Record<string, unknown>[]): DataSchema {
    if (rows.length === 0) {
      return { columns: [], rowCount: 0 };
    }

    const keys = Object.keys(rows[0]);
    const columns: ColumnInfo[] = keys.map(name => {
      const values = rows
        .slice(0, 100)
        .map(r => r[name])
        .filter(v => v !== null && v !== undefined && v !== '');

      const type = this.inferColumnType(values);
      const sample = values
        .slice(0, MAX_SAMPLE_VALUES)
        .map(v => String(v));

      return { name, type, sample };
    });

    return { columns, rowCount: rows.length };
  }

  private inferColumnType(
    values: unknown[],
  ): 'string' | 'number' | 'boolean' | 'date' | 'mixed' {
    if (values.length === 0) return 'string';

    const types = new Set<string>();
    for (const v of values) {
      if (typeof v === 'number') {
        types.add('number');
      } else if (typeof v === 'boolean') {
        types.add('boolean');
      } else if (typeof v === 'string') {
        if (/^\d{4}-\d{2}-\d{2}/.test(v)) {
          types.add('date');
        } else {
          types.add('string');
        }
      }
    }

    if (types.size === 1) return types.values().next().value as ColumnInfo['type'];
    return 'mixed';
  }
}
