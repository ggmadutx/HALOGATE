"use strict";

function normalize(encoding) {
  return String(encoding || "utf-8")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function encodingExists(encoding) {
  const name = normalize(encoding);
  return name === "utf8" || name === "ascii" || name === "latin1" || name === "binary" || name === "ucs2" || name === "utf16le";
}

function toNodeEncoding(encoding) {
  const name = normalize(encoding);
  if (name === "ascii") return "ascii";
  if (name === "latin1" || name === "binary") return "latin1";
  if (name === "ucs2" || name === "utf16le") return "utf16le";
  return "utf8";
}

class Decoder {
  constructor(encoding) {
    this.encoding = toNodeEncoding(encoding);
    this.decoder = new TextDecoder(this.encoding === "utf8" ? "utf-8" : this.encoding === "utf16le" ? "utf-16le" : "utf-8");
  }

  write(buf) {
    const bytes = buf instanceof Uint8Array ? buf : Uint8Array.from(Buffer.from(buf));
    if (this.encoding === "ascii" || this.encoding === "latin1") {
      return Buffer.from(bytes).toString(this.encoding);
    }
    return this.decoder.decode(bytes, { stream: true });
  }

  end(buf) {
    if (buf) this.write(buf);
    if (this.encoding === "ascii" || this.encoding === "latin1") return "";
    return this.decoder.decode();
  }
}

const iconv = {
  encodingExists,
  getDecoder(encoding) {
    if (encoding && !encodingExists(encoding)) {
      throw new Error(`Encoding not recognized: '${encoding}'`);
    }
    return new Decoder(encoding);
  },
  decode(buf, encoding) {
    return Buffer.from(buf).toString(toNodeEncoding(encoding));
  },
  encode(str, encoding) {
    return Buffer.from(String(str ?? ""), toNodeEncoding(encoding));
  },
};

module.exports = iconv;
