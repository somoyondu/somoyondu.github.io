import { Schema } from 'mongoose';
import * as schemas from '.';

/**
 * `@Prop({ type: Types.ObjectId })` silently becomes Mixed, which stops ids
 * from being cast, so lookups by a string id match nothing.
 */
describe('schema references', () => {
  const entries = Object.entries(schemas).filter(([, s]) => s instanceof Schema);

  it.each(entries)('%s stores every reference as an ObjectId', (_name, schema) => {
    const wrong = Object.entries((schema as unknown as Schema).paths)
      .filter(([, path]) => (path.options as any)?.ref)
      .filter(([, path]) => path.instance !== 'ObjectId')
      .map(([key]) => key);
    expect(wrong).toEqual([]);
  });
});
