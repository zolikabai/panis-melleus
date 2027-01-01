// A zip whose bytes depend only on its content: fixed date, sorted as given.
const zlib = require('zlib');
module.exports = files => {
  const parts = [], dir = []; let at = 0;
  for (const [name, data] of files) {
    const body = Buffer.from(data), n = Buffer.from(name), packed = /\.(webp|zip)$/.test(name) ? body : zlib.deflateRawSync(body, { level: 9 }), h = Buffer.alloc(30), c = Buffer.alloc(46), how = packed === body ? 0 : 8;
    h.writeUInt32LE(0x04034b50); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(how, 8); h.writeUInt16LE(0x5e21, 12); h.writeUInt32LE(zlib.crc32(body), 14); h.writeUInt32LE(packed.length, 18); h.writeUInt32LE(body.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42);
    parts.push(h, n, packed); dir.push(c, n); at += 30 + n.length + packed.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, d, e]);
};
