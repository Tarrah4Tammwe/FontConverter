import { convertFont } from '@/lib/converters/font-converter';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const toFormat = formData.get('toFormat') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!['ttf', 'otf', 'woff', 'woff2'].includes(toFormat)) {
      return NextResponse.json({ error: 'Invalid target format' }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    
    // Detect source format from file
    const fromFormat = file.name.split('.').pop()?.toLowerCase() || 'ttf';

    const result = await convertFont(buffer, fromFormat as any, toFormat as any);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    // Return converted font as binary
    return new NextResponse(result.data, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${result.fileName}"`,
      },
    });
  } catch (error) {
    console.error('Font conversion error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Conversion failed' },
      { status: 500 }
    );
  }
}
