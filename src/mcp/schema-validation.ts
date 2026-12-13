export interface ToolSchema {
  type?: 'object' | 'array' | 'string' | 'integer' | 'boolean';
  properties?: Record<string, ToolSchema>;
  required?: string[];
  additionalProperties?: boolean;
  items?: ToolSchema;
  enum?: unknown[];
  const?: unknown;
  minLength?: number;
  maxLength?: number;
  maxItems?: number;
  description?: string;
}

const SUPPORTED_KEYWORDS = new Set([
  'type',
  'properties',
  'required',
  'additionalProperties',
  'items',
  'enum',
  'const',
  'minLength',
  'maxLength',
  'maxItems',
  'description',
]);

export function assertSupportedSchema(schema: ToolSchema, location = 'schema'): void {
  for (const keyword of Object.keys(schema))
    if (!SUPPORTED_KEYWORDS.has(keyword))
      throw new Error(`Unsupported schema keyword at ${location}: ${keyword}`);
  for (const [name, property] of Object.entries(schema.properties ?? {}))
    assertSupportedSchema(property, `${location}.${name}`);
  if (schema.items) assertSupportedSchema(schema.items, `${location}[]`);
}

function hasType(value: unknown, type: ToolSchema['type']): boolean {
  switch (type) {
    case 'object':
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    case 'array':
      return Array.isArray(value);
    case 'string':
      return typeof value === 'string';
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    case 'boolean':
      return typeof value === 'boolean';
    default:
      return true;
  }
}

export function validateSchema(value: unknown, schema: ToolSchema, location = 'value'): void {
  if (schema.type && !hasType(value, schema.type))
    throw new Error(`${location} must be ${schema.type}.`);
  if (schema.const !== undefined && value !== schema.const)
    throw new Error(`${location} has an invalid constant.`);
  if (schema.enum && !schema.enum.includes(value))
    throw new Error(`${location} has an invalid option.`);
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength)
      throw new Error(`${location} is too short.`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength)
      throw new Error(`${location} is too long.`);
  }
  if (Array.isArray(value)) {
    if (schema.maxItems !== undefined && value.length > schema.maxItems)
      throw new Error(`${location} has too many entries.`);
    if (schema.items)
      value.forEach((entry, index) =>
        validateSchema(entry, schema.items as ToolSchema, `${location}[${index}]`),
      );
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    for (const name of schema.required ?? [])
      if (!Object.hasOwn(record, name)) throw new Error(`${location}.${name} is required.`);
    for (const [name, entry] of Object.entries(record)) {
      const property = schema.properties?.[name];
      if (property) validateSchema(entry, property, `${location}.${name}`);
      else if (schema.additionalProperties === false)
        throw new Error(`${location}.${name} is not allowed.`);
    }
  }
}
