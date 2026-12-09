import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const IMAGE_EXT_REGEX = /\.(jpg|jpeg|png|webp|gif)$/i;
const CATEGORY_FOLDERS = ['五行山水', '五行聖像', '開運牡丹', '實境展示'];

export async function GET() {
  try {
    const artworksDir = path.join(process.cwd(), 'public', 'artworks');

    if (!fs.existsSync(artworksDir)) {
      return NextResponse.json({ success: true, artworks: [] });
    }

    const artworks = [];
    const categorizedKeys = new Set();

    // 1. 讀取四個分類資料夾
    for (const category of CATEGORY_FOLDERS) {
      const subDir = path.join(artworksDir, category);
      if (!fs.existsSync(subDir)) continue;

      const subFiles = fs.readdirSync(subDir).filter((file) => {
        const fullPath = path.join(subDir, file);
        return fs.statSync(fullPath).isFile() && IMAGE_EXT_REGEX.test(file);
      });

      for (const filename of subFiles) {
        const cleanName = filename.substring(0, filename.lastIndexOf('.')) || filename;
        const displayName = cleanName.replace(/[-_]/g, ' ');
        const normKey = displayName.trim().toLowerCase();

        categorizedKeys.add(normKey);
        artworks.push({
          name: displayName,
          category,
          wm: '品心美學 · 彭品心原創',
          url: `/artworks/${encodeURIComponent(category)}/${encodeURIComponent(filename)}`,
          price: 680,
          size: '1000px 高畫質防盜保護',
          _sortKey: filename,
        });
      }
    }

    // 2. 讀取原本 public/artworks 根目錄舊畫（已歸類至資料夾的自動排除重複）
    const rootFiles = fs.readdirSync(artworksDir).filter((file) => {
      const fullPath = path.join(artworksDir, file);
      return fs.statSync(fullPath).isFile() && IMAGE_EXT_REGEX.test(file);
    });

    for (const filename of rootFiles) {
      const cleanName = filename.substring(0, filename.lastIndexOf('.')) || filename;
      const displayName = cleanName.replace(/[-_]/g, ' ');
      const normKey = displayName.trim().toLowerCase();

      if (categorizedKeys.has(normKey)) continue;

      artworks.push({
        name: displayName,
        category: '',
        wm: '品心美學 · 彭品心原創',
        url: `/artworks/${encodeURIComponent(filename)}`,
        price: 680,
        size: '1000px 高畫質防盜保護',
        _sortKey: filename,
      });
    }

    artworks.sort((a, b) => b._sortKey.localeCompare(a._sortKey));
    const result = artworks.map(({ _sortKey, ...item }) => item);

    return NextResponse.json({ success: true, artworks: result });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
