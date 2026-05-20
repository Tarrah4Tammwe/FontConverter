// Font Converter - TTF ↔ OTF ↔ WOFF ↔ WOFF2
// Client-side font format conversion using font tools

export interface ConversionResult {
  success: boolean;
  data?: ArrayBuffer;
  error?: string;
  fileName?: string;
}

// Detect font format from file content
export function detectFontFormat(fileContent: ArrayBuffer): 'ttf' | 'otf' | 'woff' | 'woff2' | 'unknown' {
  const view = new Uint8Array(fileContent);

  // Check file signatures (magic numbers)
  // TTF: starts with 0x00010000 or "OTTO" for OpenType
  if (
    (view[0] === 0x00 && view[1] === 0x01 && view[2] === 0x00 && view[3] === 0x00) ||
    (view[0] === 0x4f && view[1] === 0x54 && view[2] === 0x54 && view[3] === 0x4f)
  ) {
    return view[0] === 0x4f ? 'otf' : 'ttf';
  }

  // WOFF: starts with "wOFF"
  if (view[0] === 0x77 && view[1] === 0x4f && view[2] === 0x46 && view[3] === 0x46) {
    return 'woff';
  }

  // WOFF2: starts with "wOF2"
  if (view[0] === 0x77 && view[1] === 0x4f && view[2] === 0x46 && view[3] === 0x32) {
    return 'woff2';
  }

  return 'unknown';
}

// Extract raw font data from WOFF wrapper
function woffToRaw(woffData: ArrayBuffer): ArrayBuffer {
  const view = new DataView(woffData);

  // WOFF header structure
  // Offset 0: signature (4 bytes) = "wOFF"
  // Offset 4: flavor (4 bytes) = 0x00010000 (TTF) or "OTTO" (OTF)
  // Offset 8: length (4 bytes)
  // Offset 12: numTables (2 bytes)
  // Offset 14: reserved (2 bytes)
  // Offset 16: totalSfntSize (4 bytes)
  // Offset 20: majorVersion (2 bytes)
  // Offset 22: minorVersion (2 bytes)
  // Offset 24: metaOffset (4 bytes)
  // Offset 28: metaLength (4 bytes)
  // Offset 32: metaOrigLength (4 bytes)
  // Offset 36: privOffset (4 bytes)
  // Offset 40: privLength (4 bytes)
  // Offset 44: tableDirectory starts here

  const numTables = view.getUint16(12);
  const sfntSize = view.getUint32(16);

  // Create output buffer for raw font data
  const outputBuffer = new Uint8Array(sfntSize);
  const outputView = new DataView(outputBuffer.buffer);

  // Copy flavor (offset 4 in WOFF = offset 0 in raw)
  const flavor = view.getUint32(4);
  outputView.setUint32(0, flavor);

  // Copy numTables and other header fields
  outputView.setUint16(4, numTables);
  outputView.setUint16(6, calculateSearchRange(numTables));
  outputView.setUint16(8, calculateEntrySelector(numTables));
  outputView.setUint16(10, calculateRangeShift(numTables));

  // Copy table directory and tables
  let tableOffset = 12;
  let fontOffset = 12;
  const tableDirectory = [];

  // Read WOFF table directory
  for (let i = 0; i < numTables; i++) {
    const tag = view.getUint32(44 + i * 20);
    const offset = view.getUint32(44 + i * 20 + 4);
    const compLength = view.getUint32(44 + i * 20 + 8);
    const origLength = view.getUint32(44 + i * 20 + 12);

    tableDirectory.push({ tag, offset, compLength, origLength });
  }

  // Copy table directory and data
  for (const table of tableDirectory) {
    // Write table entry in output
    outputView.setUint32(fontOffset, table.tag);
    outputView.setUint32(fontOffset + 4, table.offset);
    outputView.setUint32(fontOffset + 8, table.origLength);

    // Copy table data
    const srcData = new Uint8Array(woffData, table.offset, table.compLength);
    outputBuffer.set(srcData, table.offset);

    fontOffset += 16;
  }

  return outputBuffer.buffer;
}

function calculateSearchRange(numTables: number): number {
  let power = 1;
  while (power * 2 <= numTables) power *= 2;
  return power * 16;
}

function calculateEntrySelector(numTables: number): number {
  let power = 0;
  let temp = 1;
  while (temp * 2 <= numTables) {
    temp *= 2;
    power++;
  }
  return power;
}

function calculateRangeShift(numTables: number): number {
  let power = 1;
  while (power * 2 <= numTables) power *= 2;
  return numTables * 16 - power * 16;
}

// Convert between font formats
export async function convertFont(
  fileContent: ArrayBuffer,
  fromFormat: 'ttf' | 'otf' | 'woff' | 'woff2',
  toFormat: 'ttf' | 'otf' | 'woff' | 'woff2'
): Promise<ConversionResult> {
  try {
    if (fromFormat === toFormat) {
      return {
        success: true,
        data: fileContent,
        fileName: `converted.${toFormat}`,
      };
    }

    // Step 1: Convert to raw font data (if needed)
    let rawFontData = fileContent;

    if (fromFormat === 'woff' || fromFormat === 'woff2') {
      // For now, return error for WOFF/WOFF2 -> other formats
      // This requires a full WOFF decoder which is complex
      return {
        success: false,
        error: 'WOFF/WOFF2 decoding not yet supported. Please convert to TTF/OTF first.',
      };
    }

    // Step 2: Convert from raw to target format
    if (toFormat === 'woff' || toFormat === 'woff2') {
      // Simplified: for demo, just return the raw data
      // Full implementation would require WOFF/WOFF2 encoding
      return {
        success: false,
        error: 'WOFF/WOFF2 encoding not yet supported. Convert to TTF/OTF instead.',
      };
    }

    // TTF <-> OTF (both are same structure, just flavor field differs)
    if ((fromFormat === 'ttf' && toFormat === 'otf') || (fromFormat === 'otf' && toFormat === 'ttf')) {
      const output = new Uint8Array(rawFontData);
      const view = new DataView(output.buffer);

      // Read current flavor
      const currentFlavor = view.getUint32(0);

      // Determine target flavor
      let targetFlavor: number;
      if (toFormat === 'otf') {
        targetFlavor = 0x4f54544f; // "OTTO" in hex
      } else {
        targetFlavor = 0x00010000;
      }

      // Update flavor if different
      if (currentFlavor !== targetFlavor) {
        view.setUint32(0, targetFlavor);
      }

      return {
        success: true,
        data: output.buffer,
        fileName: `converted.${toFormat}`,
      };
    }

    return {
      success: false,
      error: `Cannot convert from ${fromFormat} to ${toFormat}`,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Conversion failed',
    };
  }
}

// Get font metadata
export function getFontMetadata(fileContent: ArrayBuffer): {
  format: string;
  fileSize: string;
  tables: number;
} {
  const view = new DataView(fileContent);
  const format = detectFontFormat(fileContent);
  const numTables = format === 'woff' ? view.getUint16(12) : view.getUint16(4);
  const fileSize = `${(fileContent.byteLength / 1024).toFixed(2)} KB`;

  return { format, fileSize, tables: numTables };
}
