import 'server-only';
import path from 'node:path';

// Read from disk at request time, so both folders are listed under
// outputFileTracingIncludes in next.config.ts.
export const LOGO_PATH = path.join(process.cwd(), 'public/images/quotation-logo.png');
/** Pixel size of the logo file, for keeping its proportions. */
export const LOGO_RATIO = 255 / 300;
export const FONT_DIR = path.join(process.cwd(), 'src/assets/fonts/carlito');
