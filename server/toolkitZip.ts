/**
 * Small standards-compliant ZIP writer using STORE method, with no external
 * runtime dependencies. Only call on trusted, static filenames and content.
 */
export function createZipArchive(entries: Readonly<Record<string, Buffer | string>>): Buffer {
  const files = Object.entries(entries);
  if (!files.length || files.length > 128) throw new Error('Invalid bundle file count');
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  let totalBytes = 0;
  const seen = new Set<string>();
  for (const [name, raw] of files) {
    if (!name || name.length > 180 || !/^[a-zA-Z0-9._/[\]-]+$/.test(name) ||
        name.split('/').some(part => !part || part === '.' || part === '..') || seen.has(name)) {
      throw new Error('Unsafe or duplicate ZIP filename');
    }
    seen.add(name);
    const filename = Buffer.from(name, 'utf8');
    const body = Buffer.isBuffer(raw) ? raw : Buffer.from(raw, 'utf8');
    totalBytes += body.length;
    if (totalBytes > 12 * 1024 * 1024) throw new Error('Bundle is too large');
    const crc = crc32(body);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(0, 8); // stored (no compression)
    local.writeUInt16LE(0, 10); // stable timestamp
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(body.length, 22);
    local.writeUInt16LE(filename.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, filename, body);

    const directory = Buffer.alloc(46);
    directory.writeUInt32LE(0x02014b50, 0);
    directory.writeUInt16LE(20, 4);
    directory.writeUInt16LE(20, 6);
    directory.writeUInt16LE(0x0800, 8);
    directory.writeUInt16LE(0, 10);
    directory.writeUInt16LE(0, 12);
    directory.writeUInt16LE(0, 14);
    directory.writeUInt32LE(crc, 16);
    directory.writeUInt32LE(body.length, 20);
    directory.writeUInt32LE(body.length, 24);
    directory.writeUInt16LE(filename.length, 28);
    directory.writeUInt16LE(0, 30);
    directory.writeUInt16LE(0, 32);
    directory.writeUInt16LE(0, 34);
    directory.writeUInt16LE(0, 36);
    directory.writeUInt32LE(0, 38);
    directory.writeUInt32LE(offset, 42);
    central.push(directory, filename);
    offset += local.length + filename.length + body.length;
  }
  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...central, end]);
}

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const octet of data) {
    crc ^= octet;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
