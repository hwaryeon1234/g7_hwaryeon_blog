/**
 * IBM Plex Sans KR 동봉 생성기 — `@fontsource/ibm-plex-sans-kr` 설치본에서 화면이 쓰는 굵기(400·500·600·700)의
 * woff2 조각과 @font-face 묶음을 `dist/vendor/ibm-plex-sans-kr/{버전}/` 로 옮긴다.
 *
 * 왜 조각인가: 한글 글꼴은 한 파일이 수 MB 라 통째로 받으면 첫 화면이 느리다. fontsource 는 글자 범위(unicode-range)마다
 * 작은 파일로 나눠 두어 브라우저가 그 화면에 나온 글자의 조각만 받는다. woff(구형)는 빼고 woff2 만 싣는다 — 지원 브라우저 전부가 woff2 를 읽는다.
 *
 * 사용: node scripts/vendor-ibm-plex-sans-kr.mjs
 * 출력 디렉토리 이름의 버전은 설치본 package.json 의 버전을 따른다(손으로 적은 버전 라벨과 내용이 어긋나지 않게).
 */
import fs from 'node:fs';
import path from 'node:path';

const PKG_ROOT = 'node_modules/@fontsource/ibm-plex-sans-kr';
const WEIGHTS = [400, 500, 600, 700];
// 같은 px 에서 이 글꼴의 한글은 이전 글꼴(Pretendard)보다 약 4.7% 높고 2.5% 넓어 화면 전체가 커 보였다(1.8.3 실측).
// 화면의 글자 크기 값은 그대로 두고 글꼴 자체를 줄인다 — @font-face 의 size-adjust 는 이 글꼴로 그리는 글자에만 걸린다.
const SIZE_ADJUST = '96%';

const version = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8')).version;
const outDir = path.join('dist/vendor/ibm-plex-sans-kr', version);
const outFiles = path.join(outDir, 'files');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outFiles, { recursive: true });

let css = `/*
 * IBM Plex Sans KR ${version} (fontsource) — 굵기 ${WEIGHTS.join('·')}, woff2 글자 범위 조각.
 * Copyright 2018 IBM Corp. SIL Open Font License 1.1 — 전문은 같은 디렉토리의 LICENSE.
 * 이 파일은 scripts/vendor-ibm-plex-sans-kr.mjs 가 만든다. 손으로 고치지 않는다.
 */
`;
let fileCount = 0;
let bytes = 0;

for (const weight of WEIGHTS) {
    const source = fs.readFileSync(path.join(PKG_ROOT, `${weight}.css`), 'utf8');
    // woff 대체 경로를 걷어 woff2 하나만 남긴다
    const rewritten = source
        .replace(/,\s*url\(\.\/files\/[^)]+\.woff\)\s*format\('woff'\)/g, '')
        .replace(/font-display: swap;/g, `font-display: swap;\n  size-adjust: ${SIZE_ADJUST};`);
    css += `\n${rewritten.trim()}\n`;
    for (const match of rewritten.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)) {
        const name = match[1];
        const target = path.join(outFiles, name);
        if (!fs.existsSync(target)) {
            fs.copyFileSync(path.join(PKG_ROOT, 'files', name), target);
            fileCount += 1;
            bytes += fs.statSync(target).size;
        }
    }
}

fs.writeFileSync(path.join(outDir, 'ibm-plex-sans-kr.css'), css);
fs.copyFileSync(path.join(PKG_ROOT, 'LICENSE'), path.join(outDir, 'LICENSE'));

console.log(`[vendor-ibm-plex-sans-kr] ${version}: woff2 ${fileCount}개, ${(bytes / 1024 / 1024).toFixed(2)}MB → ${outDir}`);
