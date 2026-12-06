import { drawGlassCherryDecoration } from './glass-cherry-themes.mjs';
import { drawMoonlightButterfly } from './moonlight-butterfly.mjs';
import { drawStorybookDecoration } from './storybook-themes.mjs';
import { cardHeaders, equalStoredValue, lazyCardImages } from './gallery-storage.mjs';
/**
 * 📜 Narrative Card - SillyTavern Extension
 * 사용자가 직접 드래그한 텍스트를 발췌해 카드 이미지로 만듭니다.
 */

import { getContext, extension_settings } from '../../../extensions.js';
import { saveSettingsDebounced } from '../../../../script.js';

// ── 선택 가능한 폰트 목록 ────────────────────────────────
// 각 항목의 family는 실제 CSS/canvas font-family 값,
// google은 Google Fonts CSS2 API에 넘길 family 파라미터(공백 → +).
const CARD_FONTS = [
    { value: 'noto_serif', category: 'myeongjo', label: '📜 명조', family: '"Noto Serif KR"', google: 'Noto+Serif+KR:wght@400;700' },
    { value: 'noto_sans', category: 'gothic',  label: '🅰️ 고딕', family: '"Noto Sans KR"',  google: 'Noto+Sans+KR:wght@400;700' },
    { value: 'gowun', category: 'other',      label: '🖋️ 고운돋움', family: '"Gowun Dodum"', google: 'Gowun+Dodum' },
    { value: 'myeongjo', category: 'myeongjo',   label: '🏛️ 나눔명조', family: '"Nanum Myeongjo"', google: 'Nanum+Myeongjo:wght@400;700' },
    { value: 'gaegu', category: 'other',      label: '✏️ 개구체', family: '"Gaegu"', google: 'Gaegu:wght@400;700' },
    { value: 'gamja', category: 'other',      label: '🥔 감자꽃', family: '"Gamja Flower"', google: 'Gamja+Flower' },
    { value: 'hakgyo', category: 'other',     label: '🎒 학교안심 둥근미소', family: '"Hakgyoansim Dunggeunmiso TTF"', google: 'Hakgyoansim+Dunggeunmiso+TTF' },
    { value: 'songmyung', category: 'myeongjo',  label: '🏺 송명체', family: '"Song Myung"', google: 'Song+Myung' },
    { value: 'blackhan', category: 'gothic',   label: '💥 블랙한산스', family: '"Black Han Sans"', google: 'Black+Han+Sans' },
    { value: 'jua', category: 'other',        label: '🐥 주아체', family: '"Jua"', google: 'Jua' },
    { value: 'dohyeon', category: 'gothic',    label: '📢 도현체', family: '"Do Hyeon"', google: 'Do+Hyeon' },
    { value: 'poorstory', category: 'other',  label: '💌 푸어스토리', family: '"Poor Story"', google: 'Poor+Story' },
    { value: 'stylish', category: 'other',    label: '🧊 스타일리쉬', family: '"Stylish"', google: 'Stylish' },
    { value: 'dokdo', category: 'other',      label: '🖌️ 동해독도체', family: '"East Sea Dokdo"', google: 'East+Sea+Dokdo' },
    // 구글폰트가 아닌 별도 CDN 폰트
    { value: 'pretendard', category: 'gothic', label: '💠 프리텐다드', family: '"Pretendard"',
      cssUrl: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@latest/dist/web/static/pretendard.css' },
    { value: 'ridibatang', category: 'myeongjo', label: '📖 리디바탕', family: '"Ridibatang"',
      inlineCss: `@font-face { font-family: 'Ridibatang'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.0/RIDIBatang.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    // 눈누 폰트 추가분
    { value: 'paperlogy', category: 'gothic', label: '📄 페이퍼로지', family: '"Paperlogy"',
      inlineCss: `@font-face { font-family: 'Paperlogy'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; }` },
    { value: 'gmarketsans', category: 'gothic', label: '🛒 G마켓 산스', family: '"GMarketSans"',
      inlineCss: `@font-face { font-family: 'GMarketSans'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSansMedium.woff') format('woff'); font-weight: 500; font-display: swap; }` },
    { value: 'escoredream', category: 'gothic', label: '🌙 에스코어드림', family: '"Escoredream"',
      inlineCss: `@font-face { font-family: 'Escoredream'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-4Regular.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'suit', category: 'gothic',       label: '🧥 수트', family: '"Suit"',
      inlineCss: `@font-face { font-family: 'Suit'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_suit@1.0/SUIT-Regular.woff2') format('woff2'); font-weight: normal; font-display: swap; }` },
    { value: 'sweet', category: 'gothic',      label: '🍬 스위트', family: '"Sweet"',
      inlineCss: `@font-face { font-family: 'Sweet'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; }` },
    { value: 'bookk', category: 'myeongjo',      label: '📚 부크크명조', family: '"BookkMyungjo"',
      inlineCss: `@font-face { font-family: 'BookkMyungjo'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302@1.0/BookkMyungjo-Lt.woff2') format('woff2'); font-weight: 400; font-display: swap; }` },
    { value: 'maruburi', category: 'myeongjo',   label: '🌳 마루부리', family: '"Maru Buri"',
      cssUrl: 'https://cdn.jsdelivr.net/gh/fonts-archive/MaruBuri/MaruBuri.css' },
    { value: 'dangam', category: 'other',     label: '🍊 창원단감둥근체', family: '"ChangwonDangamRounded"',
      inlineCss: `@font-face { font-family: 'ChangwonDangamRounded'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2511-1@1.0/ChangwonDangamRound-Regular.woff2') format('woff2'); font-weight: normal; font-display: swap; }` },
    { value: 'mona12', category: 'other',     label: '👾 Mona12', family: '"Mona12"',
      cssUrl: 'https://cdn.jsdelivr.net/gh/MonadABXY/mona-font/web/mona.css' },
    { value: 'jalharu', category: 'other',    label: '🍀 잘풀리는하루체', family: '"JalpulrineunHaruche"',
      inlineCss: `@font-face { font-family: 'JalpulrineunHaruche'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-10-21@1.0/Jal_Haru.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'gothica1', category: 'gothic',   label: '🅶 고딕 A1', family: '"Gothic A1"', google: 'Gothic+A1:wght@400;700' },
    { value: 'gowunbatang', category: 'myeongjo', label: '🍂 고운바탕', family: '"Gowun Batang"', google: 'Gowun+Batang:wght@400;700' },
    { value: 'montserrat', category: 'other', label: '🔠 몬세라트', family: '"Montserrat"', google: 'Montserrat:wght@400;700' },
    { value: 'yesgothic', category: 'gothic',  label: '📗 예스고딕', family: '"YesGothic"',
      inlineCss: `@font-face { font-family: 'YesGothic'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_13@1.0/YESGothic-Regular.woff') format('woff'); font-weight: normal; font-display: swap; } @font-face { font-family: 'YesGothic'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_13@1.0/YESGothic-Bold.woff') format('woff'); font-weight: 700; font-display: swap; }` },
    // 새 글꼴은 항상 이 목록의 맨 마지막에 추가
    { value: 'cafe24_gounbam', category: 'myeongjo', label: '🌌 카페24 고운밤', family: '"Cafe24Oneprettynight"',
      inlineCss: `@font-face { font-family: 'Cafe24Oneprettynight'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.1/Cafe24Oneprettynight.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'kcc_eunyeong', category: 'other', label: '✒️ KCC 은영체', family: '"KccEunyeong"',
      inlineCss: `@font-face { font-family: 'KccEunyeong'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_one@1.0/KCC-eunyoung-Regular.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'binggrae_melona', category: 'other', label: '🍈 빙그레 메로나체', family: '"BinggraeMelona"',
      inlineCss: `@font-face { font-family: 'BinggraeMelona'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.0/BinggraeMelona.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'one_mobile', category: 'gothic', label: '📱 원스토어 모바일고딕', family: '"OneMobile"',
      inlineCss: `@font-face { font-family: 'OneMobile'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2105_2@1.0/ONE-Mobile-Regular.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'cafe24_ssukssuk', category: 'other', label: '🌱 카페24 쑥쑥', family: '"Cafe24Ssukssuk"',
      inlineCss: `@font-face { font-family: 'Cafe24Ssukssuk'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.1/Cafe24Ssukssuk.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'cafe24_shiningstar', category: 'other', label: '✨ 카페24 빛나는별', family: '"Cafe24Shiningstar"',
      inlineCss: `@font-face { font-family: 'Cafe24Shiningstar'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.1/Cafe24Shiningstar.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'sd_misaeng', category: 'other', label: '📝 미생체', family: '"SDMiSaeng"',
      inlineCss: `@font-face { font-family: 'SDMiSaeng'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_two@1.0/SDMiSaeng.woff') format('woff'); font-weight: normal; font-display: swap; }` },
    { value: 'komacon', category: 'other', label: '💬 만화진흥원체', family: '"KOMACON"',
      inlineCss: `@font-face { font-family: 'KOMACON'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_seven@1.2/KOMACON.woff') format('woff'); font-weight: normal; font-display: swap; }` },

    // 1.1.13: 기존 저장값과 목록 순서를 유지하고 새 글꼴은 끝에 추가합니다.
    { value: 'busan_dandi_myeongjo', category: 'myeongjo', label: '🌉 부산단디명조', family: '"BusanDandiMyeongjo"',
      inlineCss: `@font-face { font-family: 'BusanDandiMyeongjo'; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2610132210@l-2/l/부산단디명조L.woff2') format('woff2'); font-weight: 300; font-display: swap; } @font-face { font-family: 'BusanDandiMyeongjo'; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2610132210@l-2/l/부산단디명조M.woff2') format('woff2'); font-weight: 500; font-display: swap; } @font-face { font-family: 'BusanDandiMyeongjo'; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2610132210@l-2/l/부산단디명조B.woff2') format('woff2'); font-weight: 700; font-display: swap; }` },
    { value: 'busan_dandi_gothic', category: 'gothic', label: '🌊 부산단디고딕', family: '"BusanDandiGothic"',
      inlineCss: `@font-face { font-family: 'BusanDandiGothic'; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2610132210@l/l/부산단디고딕L.woff2') format('woff2'); font-weight: 300; font-display: swap; } @font-face { font-family: 'BusanDandiGothic'; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2610132210@l/l/부산단디고딕M.woff2') format('woff2'); font-weight: 500; font-display: swap; } @font-face { font-family: 'BusanDandiGothic'; src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2610132210@l/l/부산단디고딕B.woff2') format('woff2'); font-weight: 700; font-display: swap; }` },
    { value: 'omyu_pretty', category: 'other', label: '🎀 오뮤 다예쁨체', family: '"OmuDaye"',
      inlineCss: `@font-face { font-family: 'OmuDaye'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-01@1.0/omyu_pretty.woff2') format('woff2'); font-weight: 400; font-display: swap; }` },
    { value: 'ownglyph_uiyeun', category: 'other', label: '🍃 온글잎 의연체', family: '"OngleipEoyeonce"',
      inlineCss: `@font-face { font-family: 'OngleipEoyeonce'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2105@1.1/Uiyeun.woff') format('woff'); font-weight: 400; font-display: swap; }` },
    { value: 'hakgyo_wooju', category: 'other', label: '🪐 학교안심 우주', family: '"SchoolSafeUniverse"',
      inlineCss: `@font-face { font-family: 'SchoolSafeUniverse'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2307-2@1.0/HakgyoansimWoojuR.woff2') format('woff2'); font-weight: 400; font-display: swap; }` },
    { value: 'freesentation', category: 'gothic', label: '📊 프리젠테이션', family: '"Presentation"',
      inlineCss: `@font-face { font-family: 'Presentation'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2404@1.0/Freesentation-4Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; } @font-face { font-family: 'Presentation'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2404@1.0/Freesentation-7Bold.woff2') format('woff2'); font-weight: 700; font-display: swap; }` },
    { value: 'wanted_sans', category: 'gothic', label: '🔷 원티드 산스', family: '"Wanted Sans Variable"',
      inlineCss: `@font-face { font-family: 'Wanted Sans Variable'; src: url('https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2') format('woff2'); font-weight: 400 1000; font-display: swap; }` },
    { value: 'kimjungchul_myeongjo', category: 'myeongjo', label: '🪶 김정철명조', family: '"KimJeongcheolMyoungjo"',
      inlineCss: `@font-face { font-family: 'KimJeongcheolMyoungjo'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302_01@1.0/KimjungchulMyungjo-Light.woff2') format('woff2'); font-weight: 300; font-display: swap; } @font-face { font-family: 'KimJeongcheolMyoungjo'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302_01@1.0/KimjungchulMyungjo-Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; } @font-face { font-family: 'KimJeongcheolMyoungjo'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302_01@1.0/KimjungchulMyungjo-Bold.woff2') format('woff2'); font-weight: 700; font-display: swap; }` },
    { value: 'mapo_flower', category: 'myeongjo', label: '🌸 마포꽃섬', family: '"MapoFlowerIsland"',
      inlineCss: `@font-face { font-family: 'MapoFlowerIsland'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/MapoFlowerIslandA.woff') format('woff'); font-weight: 400; font-display: swap; }` },
];
const FONT_CATEGORIES = [
    { value: 'gothic', label: '고딕' },
    { value: 'myeongjo', label: '명조' },
    { value: 'other', label: '손글씨·기타' },
];
function getFontDef(value) {
    // 확장에 등록한 글꼴만 사용합니다. 과거 외부 폰트 설정은 기본 명조로 표시합니다.
    return CARD_FONTS.find(f => f.value === value) || CARD_FONTS[0];
}

// ── 웹폰트 강제 로드 (기기별 시스템 폰트 차이 방지) ─────────
// 안드로이드/iOS 모두 한글 세리프(명조체) 시스템 폰트가 기본 설치돼 있지
// 않은 경우가 많아, CSS에 폰트명을 지정해도 기기에 따라 다른(주로 산세리프)
// 폰트로 렌더링되는 문제가 있음. Google Fonts를 통해 웹폰트를 직접 불러와서
// 항상 동일한 서체가 나오도록 고정함. 사용자가 고른 폰트를 그때그때 로드.
//
// 중요: 구글 폰트의 한글 폰트는 대부분 유니코드 범위별로 수십 개 파일로
// 쪼개져 제공됨(서브셋). document.fonts.load(font)만 호출하면 브라우저가
// "기본" 서브셋 정도만 받아오고, 실제 카드 텍스트에 쓰인 글자가 다른
// 서브셋에 속해 있으면 그 글자만 로드가 안 된 채로 남아있다가 캔버스에
// 그릴 때 시스템 폰트로 대체되어 버림 (일부 단어만 다른 폰트로 보이는
// 원인). 이를 막기 위해 실제 사용될 텍스트를 함께 넘겨서 그 글자가
// 포함된 서브셋을 정확히 짚어 로드하도록 함.
const _fontLoadPromises = {}; // 캐시 키 -> Promise
function ensureFontReady(fontValue = 'noto_serif', sampleText = '') {
    const cacheKey = fontValue + '::' + sampleText;
    if (_fontLoadPromises[cacheKey]) return _fontLoadPromises[cacheKey];

    const def = getFontDef(fontValue);
    const linkCacheKey = 'link::' + fontValue;
    _fontLoadPromises[cacheKey] = (async () => {
        try {
            if (!_fontLoadPromises[linkCacheKey]) {
                _fontLoadPromises[linkCacheKey] = true;
                const linkId = 'ncard-webfont-link-' + fontValue;
                if (!document.getElementById(linkId)) {
                    if (def.inlineCss) {
                        // 폰트 파일 URL 하나짜리 @font-face 규칙을 직접 주입 (예: 리디바탕)
                        const style = document.createElement('style');
                        style.id = linkId;
                        style.textContent = def.inlineCss;
                        document.head.appendChild(style);
                    } else {
                        // 구글폰트 또는 별도 CDN이 제공하는 스타일시트 링크 (예: 프리텐다드)
                        const link = document.createElement('link');
                        link.id = linkId;
                        link.rel = 'stylesheet';
                        link.href = def.cssUrl || `https://fonts.googleapis.com/css2?family=${def.google}&display=swap`;
                        document.head.appendChild(link);
                    }
                }
            }

            // 실제로 쓰일 글자들 + 기본 한/영/숫자 샘플을 합쳐서 필요한 서브셋을 확실히 로드
            const baseSample = '가나다라마바사자차카타파하는은이가를을 ABC123';
            const textForLoad = (sampleText ? sampleText + ' ' : '') + baseSample;

            if (document.fonts && document.fonts.load) {
                await Promise.all([
                    document.fonts.load(`16px ${def.family}`, textForLoad),
                    document.fonts.load(`bold 16px ${def.family}`, textForLoad),
                ]);
            }

            // 로드 완료 신호 이후에도 실제 래스터라이즈까지 아주 짧게 지연되는
            // 기기가 있어, 보이지 않는 캔버스에 실제 텍스트로 한 번 미리 그려
            // 강제로 준비시켜둠.
            try {
                const warm = document.createElement('canvas');
                warm.width = 10; warm.height = 10;
                const wctx = warm.getContext('2d');
                wctx.font = `16px ${def.family}`;
                wctx.fillText(textForLoad, 0, 8);
                wctx.font = `bold 16px ${def.family}`;
                wctx.fillText(textForLoad, 0, 8);
                await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            } catch (_) { /* 워밍업 실패해도 치명적이지 않으니 무시 */ }
        } catch (e) {
            console.warn('[NarrativeCard] 웹폰트 로드 실패 (시스템 기본 폰트로 표시됨):', e);
        }
    })();

    return _fontLoadPromises[cacheKey];
}

// ── CSS 주입 ──────────────────────────────────────────────
function injectStyles() {
    if (document.getElementById('ncard-injected-css')) return;
    const style = document.createElement('style');
    style.id = 'ncard-injected-css';
    style.textContent = `
/* ── 마법봉 메뉴 항목 폰트 보정 (테마 CSS 미상속 대비) ─────── */
#ncard-wand-item {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: inherit;
    font-weight: normal;
}
#ncard-wand-item i { width: 16px; text-align: center; flex-shrink: 0; }

/* ── 드래그 선택 + 버튼 ─────────────────────────────────── */
.ncard-add-btn {
    position: fixed !important;
    z-index: 2147483647 !important;
    background: #fde97a;
    color: #5a4a00;
    border: none;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    font-size: 20px;
    font-weight: bold;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 3px 14px rgba(253,220,80,0.55), 0 2px 6px rgba(0,0,0,0.2);
    transition: transform .15s, background .15s, box-shadow .15s;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
}
.ncard-add-btn:hover,
.ncard-add-btn:active { background: #ffe44d; transform: scale(1.15); box-shadow: 0 4px 18px rgba(253,220,80,0.7), 0 2px 8px rgba(0,0,0,0.2); }

/* ── 발췌 팝업 ───────────────────────────────────────────── */
/*
 * 모바일 정중앙 고정을 위해 position:fixed + inset:0 + flex centering을
 * 모두 !important로 중복 선언합니다.
 * SillyTavern 내부 z-index 및 transform 충돌을 방지하기 위해
 * 최고 z-index(2147483647)를 사용합니다.
 */
.ncard-popup-overlay {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    inset: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    height: 100dvh !important;
    min-width: 100vw !important;
    min-height: 100vh !important;
    margin: 0 !important;
    padding: 0 !important;
    transform: none !important;
    -webkit-transform: none !important;
    background: transparent !important;
    z-index: 2147483647 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
    pointer-events: none !important;
}
.ncard-popup-overlay > * { pointer-events: auto !important; }
.ncard-popup {
    position: relative !important;
    /* 절대 위치 지정 — 부모가 flex centering이므로 이것이 정중앙에 옵니다 */
    margin: auto !important;
    background: #ffffff;
    border-radius: 16px;
    width: min(92vw, 420px) !important;
    max-height: 82vh !important;
    max-height: 82dvh !important;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0,0,0,0.35);
    border: 1px solid rgba(0,0,0,0.08);
    transform: none !important;
    -webkit-transform: none !important;
}
.ncard-popup-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px 10px;
    border-bottom: 1px solid rgba(0,0,0,0.1);
    flex-shrink: 0;
}
.ncard-popup-title {
    color: #1c1a17;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
}
.ncard-popup-close {
    cursor: pointer;
    opacity: 0.6;
    font-size: 20px;
    color: #1c1a17;
    line-height: 1;
    padding: 4px;
    touch-action: manipulation;
}
.ncard-popup-close:hover { opacity: 1; }

.ncard-popup-body {
    overflow-y: auto;
    padding: 14px 16px;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.ncard-excerpt-item {
    background: rgba(0,0,0,0.04);
    border-radius: 10px;
    padding: 10px 12px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    position: relative;
}
.ncard-excerpt-text {
    flex: 1;
    color: #222;
    font-size: 13px;
    line-height: 1.6;
    word-break: break-all;
    white-space: pre-wrap;
}
.ncard-excerpt-del {
    flex-shrink: 0;
    cursor: pointer;
    opacity: 0.55;
    color: #d34848;
    font-size: 16px;
    touch-action: manipulation;
    padding: 2px 4px;
}
.ncard-excerpt-del:hover { opacity: 1; }
.ncard-excerpt-edit {
    flex-shrink: 0;
    cursor: pointer;
    opacity: 0.45;
    color: #555;
    font-size: 13px;
    touch-action: manipulation;
    padding: 2px 4px;
    line-height: 1;
}
.ncard-excerpt-edit:hover { opacity: 1; color: #d4a017; }
.ncard-excerpt-editing {
    background: rgba(212,160,23,0.08) !important;
    border: 1px solid rgba(212,160,23,0.35) !important;
}
.ncard-excerpt-textarea {
    flex: 1;
    font-size: 13px;
    line-height: 1.6;
    color: #222;
    background: #fff;
    border: 1px solid rgba(0,0,0,0.18);
    border-radius: 6px;
    padding: 4px 8px;
    resize: vertical;
    min-height: 220px;
    font-family: inherit;
    word-break: break-all;
    box-sizing: border-box;
    width: 100%;
    outline: none;
}
.ncard-excerpt-textarea:focus { border-color: #d4a017; box-shadow: 0 0 0 2px rgba(212,160,23,0.15); }
.ncard-excerpt-editrow {
    display: flex;
    gap: 5px;
    margin-top: 6px;
    justify-content: flex-end;
}
.ncard-excerpt-save {
    padding: 3px 11px;
    border-radius: 6px;
    border: none;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    background: #d4a017;
    color: #1c1a17;
    touch-action: manipulation;
}
.ncard-excerpt-save:hover { background: #e0bb30; }
.ncard-excerpt-cancel {
    padding: 3px 11px;
    border-radius: 6px;
    border: none;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    background: rgba(0,0,0,0.07);
    color: #444;
    touch-action: manipulation;
}
.ncard-excerpt-cancel:hover { background: rgba(0,0,0,0.12); }
.ncard-excerpt-empty {
    color: rgba(0,0,0,0.35);
    font-size: 13px;
    text-align: center;
    padding: 24px 0;
}

/* 타입 선택 라디오 */
.ncard-type-row {
    display: flex;
    gap: 8px;
    margin-bottom: 2px;
}
.ncard-type-btn {
    padding: 4px 12px;
    border-radius: 20px;
    border: 1px solid rgba(0,0,0,0.18);
    background: transparent;
    color: #555;
    font-size: 11px;
    cursor: pointer;
    touch-action: manipulation;
    transition: background .15s, color .15s;
}
.ncard-type-btn.active {
    background: #d4a017;
    color: #1c1a17;
    border-color: #d4a017;
    font-weight: 600;
}

.ncard-popup-foot {
    padding: 12px 16px;
    border-top: 1px solid rgba(0,0,0,0.1);
    display: flex;
    gap: 8px;
    flex-shrink: 0;
}
.ncard-popup-foot button {
    flex: 1;
    padding: 10px 0;
    border-radius: 10px;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
}
.ncard-btn-clear {
    background: rgba(0,0,0,0.06);
    color: #333;
}
.ncard-btn-gen {
    background: #d4a017;
    color: #1c1a17;
}
.ncard-btn-gen:hover { background: #e0bb30; }
.ncard-btn-gen:disabled { opacity: 0.5; cursor: not-allowed; }

/* ── 카드 인라인 표시 ─────────────────────────────────────── */
.ncard-wrap {
    display: flex;
    justify-content: center;
    margin-top: 16px;
    animation: ncard-drop .4s ease;
}
@keyframes ncard-drop {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
}
.ncard-img {
    max-width: 320px;
    width: 100%;
    border-radius: 10px;
    box-shadow: 0 6px 24px rgba(0,0,0,.3);
    cursor: pointer;
}

/* ── 설정 패널 ─────────────────────────────────────────── */
.ncard-settings .inline-drawer-content { padding: 10px 4px; }
.ncard-field { margin-bottom: 10px; }
.ncard-field label {
    display: block;
    font-size: 12px;
    opacity: .8;
    margin-bottom: 3px;
}
.ncard-font-size-row {
    display: flex;
    align-items: center;
    gap: 10px;
}
.ncard-font-size-row input[type=range] { flex: 1; }
.ncard-font-size-val {
    min-width: 32px;
    font-size: 12px;
    text-align: right;
    opacity: .8;
}

/* ── 갤러리 모달 ──────────────────────────────────────── */
.ncard-modal-overlay {
    position: fixed !important;
    top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
    inset: 0 !important;
    width: 100vw !important; height: 100vh !important; height: 100dvh !important;
    margin: 0 !important;
    background: transparent !important;
    z-index: 2147483647 !important;
    display: flex !important; align-items: center !important; justify-content: center !important;
    transform: none !important;
    pointer-events: none !important;
}
.ncard-modal-overlay > * { pointer-events: auto !important; }
.ncard-modal {
    position: relative;
    background: #ffffff;
    border-radius: 12px;
    width: min(92vw, 900px);
    max-height: 86vh;
    max-height: 86dvh;
    display: flex; flex-direction: column;
    overflow: hidden;
    box-shadow: 0 8px 40px rgba(0,0,0,0.35);
    border: 1px solid rgba(0,0,0,0.08);
}
.ncard-modal-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 18px;
    border-bottom: 1px solid rgba(0,0,0,.1);
    color: #1c1a17;
}
.ncard-modal-close { cursor: pointer; opacity: .7; font-size: 22px; color: #1c1a17; line-height: 1; padding: 2px 6px; touch-action: manipulation; }
.ncard-modal-close:hover { opacity: 1; }

/* ── 캐릭터 선택 드롭다운 ─────────────────────── */
.ncard-char-filter-row {
    padding: 10px 18px;
    border-bottom: 1px solid rgba(0,0,0,.08);
    display: flex; align-items: center; gap: 8px;
    background: #fafafa;
}
.ncard-char-filter-row label { font-size: 12px; color: #555; flex-shrink: 0; }
.ncard-char-filter-row select {
    flex: 1;
    background: #fff;
    color: #1c1a17;
    border: 1px solid rgba(0,0,0,.15);
    border-radius: 8px;
    padding: 6px 8px;
    font-size: 13px;
}

/* ── 카드 뷰어(확대) 닫기 버튼 ───────────────────── */
.ncard-viewer-close {
    position: absolute;
    top: -14px;
    right: -14px;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #fff;
    color: #1c1a17;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(0,0,0,0.35);
    touch-action: manipulation;
    z-index: 2;
}
.ncard-viewer-close:hover { transform: scale(1.08); }
.ncard-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    grid-auto-rows: 220px;
    gap: 14px;
    padding: 18px;
    overflow-y: auto;
    background: #ffffff;
}
.ncard-grid img {
    width: 100%;
    border-radius: 8px;
    cursor: pointer;
    transition: transform .15s;
}
.ncard-grid img:hover { transform: scale(1.03); }

/* ── 갤러리 아이템 버튼행 ────────── */
.ncard-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); grid-auto-rows: 220px; gap: 14px; padding: 18px; overflow-y: auto; }

@media (max-width: 600px) {
    .ncard-img { max-width: 240px; }
    .ncard-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 10px; padding: 12px; }
}
`;
    document.head.appendChild(style);
}

// 모바일 중앙 고정 폴백 CSS
function ensureFallbackStyles() {
    if (document.getElementById('ncard-fallback-css')) return;
    const style = document.createElement('style');
    style.id = 'ncard-fallback-css';
    style.textContent = `
.ncard-popup-overlay{position:fixed!important;inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;margin:0!important;padding:0!important;background:transparent!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;transform:none!important;-webkit-transform:none!important;}
.ncard-popup{position:relative!important;margin:auto!important;transform:none!important;-webkit-transform:none!important;background:#ffffff;color:#1c1a17;}
.ncard-modal-overlay{position:fixed!important;inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;margin:0!important;background:transparent!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;transform:none!important;}
.ncard-modal{background:#ffffff;border-radius:12px;width:min(92vw,900px);max-height:86vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,.35);color:#1c1a17;}
.ncard-wrap{display:flex;justify-content:center;margin-top:14px;}
.ncard-img{max-width:320px;width:100%;border-radius:10px;cursor:pointer;}
`;
    document.head.appendChild(style);
}

// ── 상수 ──────────────────────────────────────────────────
const EXT = 'narrative_card';

const THEMES = [
    // 기존 테마
    { value: 'dark',      label: '🌑 다크 (무지 + 세리프)',       bg: '#1c1a17', text: '#ffffff', sub: 'rgba(255,255,255,0.5)',  line: 'rgba(255,255,255,0.25)', meta: 'rgba(255,255,255,0.35)' },
    { value: 'light',     label: '☀️ 라이트 (무지 + 세리프)',     bg: '#f5f3ee', text: '#1c1a17', sub: 'rgba(28,26,23,0.55)',    line: 'rgba(28,26,23,0.25)',    meta: 'rgba(28,26,23,0.4)' },
    { value: 'cream',     label: '📜 크림 / 빈티지 페이퍼',       bg: '#ece3d1', text: '#2b2418', sub: 'rgba(43,36,24,0.55)',    line: 'rgba(43,36,24,0.3)',     meta: 'rgba(43,36,24,0.45)' },
    { value: 'spring',    label: '🌸 봄 (벚꽃 파스텔)',           bg: '#fdf1f4', text: '#5a2e3a', sub: 'rgba(170,90,110,0.65)',  line: 'rgba(214,140,160,0.5)',  meta: 'rgba(170,90,110,0.55)', accent: '#e8a3b3', deco: 'petals' },
    { value: 'summer',    label: '🌊 여름 (시원한 블루)',          bg: '#0f3a4a', text: '#ffffff', sub: 'rgba(255,255,255,0.6)',  line: 'rgba(135,220,235,0.4)', meta: 'rgba(255,255,255,0.45)', accent: '#7fd8e8', deco: 'waves' },
    { value: 'autumn',    label: '🍂 가을 (단풍 브라운)',          bg: '#2e1f14', text: '#f4e3c9', sub: 'rgba(244,227,201,0.6)', line: 'rgba(214,138,73,0.5)',   meta: 'rgba(244,227,201,0.5)', accent: '#d68a49', deco: 'leaves' },
    { value: 'winter',    label: '❄️ 겨울 (눈 내리는 네이비)',    bg: '#10182a', text: '#eef2fb', sub: 'rgba(238,242,251,0.55)', line: 'rgba(180,200,235,0.4)', meta: 'rgba(238,242,251,0.45)', accent: '#aac3ec', deco: 'snow' },
    // 신규 테마
    { value: 'midnight',  label: '🌙 미드나잇 퍼플',              bg: '#0e0b1a', text: '#e8e0ff', sub: 'rgba(200,180,255,0.55)', line: 'rgba(150,100,255,0.35)', meta: 'rgba(200,180,255,0.4)', accent: '#9b6dff', deco: 'stars' },
    { value: 'rosegold',  label: '🌹 로즈 골드',                  bg: '#1a0e0e', text: '#ffd9d9', sub: 'rgba(255,180,180,0.6)',  line: 'rgba(220,130,130,0.4)', meta: 'rgba(255,180,180,0.45)', accent: '#e8a0a0', deco: 'petals' },
    { value: 'forest',    label: '🌿 포레스트 그린',              bg: '#0d1f12', text: '#d4f0c8', sub: 'rgba(180,230,160,0.6)', line: 'rgba(100,180,80,0.4)',   meta: 'rgba(180,230,160,0.45)', accent: '#7bc86a', deco: 'leaves' },
    { value: 'neon',      label: '⚡ 네온 다크',                  bg: '#08080f', text: '#ffffff', sub: 'rgba(0,255,200,0.65)',   line: 'rgba(0,255,200,0.3)',   meta: 'rgba(0,255,200,0.45)', accent: '#00ffc8', deco: 'none' },
    { value: 'parchment', label: '📖 양피지 (세피아)',             bg: '#d9c9a3', text: '#2a1e0e', sub: 'rgba(42,30,14,0.6)',    line: 'rgba(42,30,14,0.3)',    meta: 'rgba(42,30,14,0.45)' },
    { value: 'mono',      label: '🖤 모노크롬 (신문 느낌)',        bg: '#f2f2f2', text: '#111111', sub: 'rgba(17,17,17,0.55)',   line: 'rgba(17,17,17,0.3)',    meta: 'rgba(17,17,17,0.4)' },
    { value: 'dusk',      label: '🌅 황혼 (오렌지-퍼플)',         bg: '#1a0f1f', text: '#ffe8cc', sub: 'rgba(255,180,100,0.6)', line: 'rgba(220,130,70,0.4)',  meta: 'rgba(255,180,100,0.45)', accent: '#ff9b4e', deco: 'petals' },
    // 파스텔 신규 테마
    { value: 'pastel_sky',    label: '🩵 파스텔 스카이',    bg: '#e8f4fd', text: '#2d5a7a', sub: 'rgba(45,90,122,0.6)',   line: 'rgba(100,170,220,0.4)', meta: 'rgba(45,90,122,0.45)',  accent: '#7ac0e8', deco: 'snow' },
    { value: 'pastel_lilac',  label: '💜 파스텔 라일락',    bg: '#f0ebfa', text: '#5a3a7a', sub: 'rgba(90,58,122,0.6)',   line: 'rgba(170,130,220,0.4)', meta: 'rgba(90,58,122,0.45)',  accent: '#b48ae0', deco: 'stars' },
    { value: 'pastel_peach',  label: '🍑 파스텔 피치',      bg: '#fff0e8', text: '#7a3a20', sub: 'rgba(122,58,32,0.6)',   line: 'rgba(220,140,100,0.4)', meta: 'rgba(122,58,32,0.45)',  accent: '#e8a070', deco: 'petals' },
    { value: 'pastel_mint',   label: '🌿 파스텔 민트',      bg: '#e8faf4', text: '#1a5a40', sub: 'rgba(26,90,64,0.6)',    line: 'rgba(80,190,140,0.4)',  meta: 'rgba(26,90,64,0.45)',   accent: '#60c8a0', deco: 'leaves' },
    { value: 'pastel_butter', label: '🌼 파스텔 버터',      bg: '#fdfae8', text: '#6a5a10', sub: 'rgba(106,90,16,0.6)',   line: 'rgba(210,190,80,0.4)',  meta: 'rgba(106,90,16,0.45)',  accent: '#d4c040', deco: 'petals' },
    // 독특한 신규 테마
    { value: 'bubblegum',   label: '🍬 버블검 (파스텔 핑크 팝)', bg: '#f5d5e2', text: '#704057', sub: 'rgba(112,64,87,0.58)',   line: 'rgba(112,64,87,0.20)',  meta: 'rgba(112,64,87,0.46)',  accent: '#fff8fb', accent2: '#f4e4bd', deco: 'bubblegum' },
    { value: 'galaxy',      label: '🌌 갤럭시 (우주 그라디언트)', bg: '#0a0015', text: '#e8d8ff', sub: 'rgba(232,216,255,0.55)', line: 'rgba(150,100,255,0.3)', meta: 'rgba(232,216,255,0.45)', accent: '#c78fff', accent2: '#7fffd4', deco: 'galaxy' },
    { value: 'cottagecore', label: '🌾 코티지코어 (들꽃과 나무)', bg: '#f7f0e3', text: '#3b2a14', sub: 'rgba(59,42,20,0.55)',   line: 'rgba(59,42,20,0.25)',   meta: 'rgba(59,42,20,0.45)',   accent: '#c9935a', accent2: '#7ab87a', deco: 'cottagecore' },
    // 신규 테마
    { value: 'meadow',      label: '🌿 풀밭',       bg: '#d8f0b0', text: '#1a3a0e', sub: 'rgba(26,58,14,0.6)',    line: 'rgba(80,160,40,0.35)',  meta: 'rgba(26,58,14,0.45)',   accent: '#7bc84a', accent2: '#4a9a20', deco: 'meadow' },
    { value: 'ocean',       label: '🌊 파도',       bg: '#0a2240', text: '#d0f0ff', sub: 'rgba(208,240,255,0.6)', line: 'rgba(100,200,240,0.35)',meta: 'rgba(208,240,255,0.45)', accent: '#50c8f0', accent2: '#1a6aaa', deco: 'ocean' },
    { value: 'aurora',      label: '🌌 오로라',     bg: '#060d18', text: '#c8f8e8', sub: 'rgba(200,248,232,0.6)', line: 'rgba(80,220,160,0.3)',  meta: 'rgba(200,248,232,0.45)', accent: '#40e8a0', accent2: '#8844ff', deco: 'aurora' },
    { value: 'polaroid',    label: '📷 폴라로이드', bg: '#ede8df', text: '#222222', sub: 'rgba(34,34,34,0.55)',   line: 'rgba(34,34,34,0.2)',    meta: 'rgba(34,34,34,0.4)',    accent: '#888888', deco: 'polaroid' },
    { value: 'newspaper',   label: '📰 신문',       bg: '#f5f2e8', text: '#111111', sub: 'rgba(17,17,17,0.55)',   line: 'rgba(17,17,17,0.5)',    meta: 'rgba(17,17,17,0.45)',   accent: '#111111', deco: 'newspaper' },
    { value: 'soap_bubble', label: '🫧 비눗방울',   bg: '#eef8ff', text: '#1a4a6a', sub: 'rgba(26,74,106,0.6)',   line: 'rgba(100,180,240,0.3)', meta: 'rgba(26,74,106,0.45)',  accent: '#80c8f0', accent2: '#b8e4ff', deco: 'soap_bubble' },
    // 심플 & 고급스러운 신규 테마
    { value: 'ivory_serif', label: '🤍 아이보리 세리프', bg: '#f7f5f0', text: '#20201c', sub: 'rgba(32,32,28,0.55)', line: 'rgba(32,32,28,0.15)', meta: 'rgba(32,32,28,0.4)', accent: '#20201c', deco: 'hairline' },
    { value: 'graphite',    label: '🖤 그라파이트',      bg: '#232323', text: '#eceae4', sub: 'rgba(236,234,228,0.55)', line: 'rgba(236,234,228,0.15)', meta: 'rgba(236,234,228,0.4)', accent: '#c9a24b', deco: 'corner' },
    { value: 'bone_gold',   label: '📜 본 골드',         bg: '#eee7d8', text: '#2b2418', sub: 'rgba(43,36,24,0.55)', line: '#9c8248', meta: 'rgba(43,36,24,0.45)', accent: '#9c8248', deco: 'frame' },
    { value: 'deep_navy',   label: '🔷 딥 네이비',       bg: '#141b26', text: '#eef1f5', sub: 'rgba(238,241,245,0.55)', line: 'rgba(180,160,110,0.4)', meta: 'rgba(238,241,245,0.4)', accent: '#b4a06e', deco: 'hairline' },
    // 귀여운 신규 테마
    { value: 'cloud_pop',   label: '☁️ 구름팝',          bg: '#eaf3ff', text: '#2e4a68', sub: 'rgba(46,74,104,0.6)', line: 'rgba(46,74,104,0.2)', meta: 'rgba(46,74,104,0.45)', accent: '#ffffff', accent2: '#ffffff', deco: 'clouds_pretty' },
    { value: 'lemon_soda',  label: '🍋 레몬소다',        bg: '#fff8dc', text: '#6a5a10', sub: 'rgba(106,90,16,0.6)', line: 'rgba(106,90,16,0.2)', meta: 'rgba(106,90,16,0.45)', accent: '#f0d868', deco: 'bubbles_big' },
    // 호그와트 기숙사 테마
    { value: 'gryffindor', label: '🦁 그리핀도르', bg: '#2b0e12', text: '#f0dcae', sub: 'rgba(240,220,174,0.6)', line: 'rgba(240,220,174,0.2)', meta: 'rgba(240,220,174,0.55)', accent: '#d4af37', accent2: '#7f0e17', deco: 'house' },
    { value: 'slytherin',  label: '🐍 슬리데린',   bg: '#0d1f1a', text: '#d8e8de', sub: 'rgba(216,232,222,0.55)', line: 'rgba(216,232,222,0.2)', meta: 'rgba(216,232,222,0.5)', accent: '#c0c0c0', accent2: '#1a5c3a', deco: 'house' },
    { value: 'ravenclaw',  label: '🦅 래번클로',   bg: '#0c1524', text: '#dde6f0', sub: 'rgba(221,230,240,0.55)', line: 'rgba(221,230,240,0.2)', meta: 'rgba(221,230,240,0.5)', accent: '#946f42', accent2: '#1e3a63', deco: 'house' },
    { value: 'hufflepuff', label: '🦡 후플푸프',   bg: '#1c1808', text: '#f3e6b8', sub: 'rgba(243,230,184,0.6)', line: 'rgba(243,230,184,0.2)', meta: 'rgba(243,230,184,0.55)', accent: '#f0c14b', accent2: '#2b2410', deco: 'house' },
    // 마블 히어로 테마
    { value: 'ironman_lab',         label: '🦾 아이언맨 — 스타크 화이트 랩', bg: '#eef3f6', text: '#20282d', sub: 'rgba(32,40,45,0.55)', line: 'rgba(180,138,69,0.45)', meta: 'rgba(68,82,90,0.72)', accent: '#2a9db4', accent2: '#b48a45', deco: 'ironman_lab' },
    { value: 'strange_manuscript',  label: '🔮 닥터 스트레인지 — 생텀 고문서', bg: '#e8dcc2', text: '#34261d', sub: 'rgba(52,38,29,0.58)', line: 'rgba(155,111,50,0.5)', meta: 'rgba(93,67,48,0.72)', accent: '#7d2631', accent2: '#9b6f32', deco: 'strange_manuscript' },
    { value: 'spiderman_night',     label: '🕷️ 스파이더맨 — 퀸즈 애프터 다크', bg: '#0a2035', text: '#f5f4ef', sub: 'rgba(245,244,239,0.58)', line: 'rgba(239,76,90,0.45)', meta: 'rgba(184,207,219,0.72)', accent: '#ef4c5a', accent2: '#d5a856', deco: 'spiderman_night' },
    // 새 테마는 항상 이 목록의 맨 마지막에 추가
    { value: 'classic_literature', label: '📚 고전 문학',     bg: '#f5f0e7', text: '#302b25', sub: 'rgba(48,43,37,0.56)',  line: 'rgba(117,101,82,0.28)', meta: 'rgba(48,43,37,0.46)', accent: '#9a8873', deco: 'classic_literature' },
    { value: 'youth_diary',       label: '📘 청춘 다이어리', bg: '#f3f8fb', text: '#31546e', sub: 'rgba(49,84,110,0.56)', line: 'rgba(116,164,199,0.23)', meta: 'rgba(49,84,110,0.46)', accent: '#8fb1ca', deco: 'youth_diary' },
    { value: 'kitsch_romance',    label: '💗 키치 로맨스',   bg: '#fae8ee', text: '#8e4b62', sub: 'rgba(142,75,98,0.56)', line: 'rgba(142,75,98,0.20)',  meta: 'rgba(142,75,98,0.46)', accent: '#a9cbbf', accent2: '#d999ad', deco: 'kitsch_romance' },
    { value: 'starry_night', label: '✨ 별이 있는 밤', bg: '#09182b', text: '#f3f0e7', meta: '#bacbd4', deco: 'starry_night', readingMargins: { top: 125, bottom: 95, x: 0.11 } },
    { value: 'cozy_doodle', label: '🐰 포근한 낙서', bg: '#fff5e4', text: '#62412e', meta: '#97775c', deco: 'cozy_doodle', readingMargins: { top: 155, bottom: 150, x: 0.11 } },
    { value: 'moonlight_butterfly', label: '🦋 달빛 나비', bg: '#f5faff', text: '#445971', meta: '#8196a6', deco: 'moonlight_butterfly', readingMargins: { top: 180, bottom: 155, x: 0.12 } },
    { value: 'glass_water', label: '🫧 유리 속 물결', bg: '#fcfefd', text: '#365f5b', meta: '#7b9993', deco: 'glass_water', readingMargins: { top: 120, bottom: 120, x: 0.14 } },
    { value: 'cherry_lace', label: '🍒 체리 레이스', bg: '#fff8ee', text: '#70454a', meta: '#9d7576', deco: 'cherry_lace', readingMargins: { top: 220, bottom: 105, x: 0.14 } },
];


const RATIOS = [
    { value: 'landscape', label: '🖼️ 가로형 (4:3)', w: 760, h: 570 },
    { value: 'portrait',  label: '📱 세로형 (3:4)', w: 570, h: 760 },
    { value: 'square',    label: '⬛ 정사각형 (1:1)', w: 640, h: 640 },
    { value: 'wide',      label: '🎞️ 와이드 (16:9)', w: 800, h: 450 },
];

const TEXT_COLORS = [
    { label: '기본',    value: null },
    { label: '흰색',    value: '#ffffff' },
    { label: '아이보리', value: '#f5f0e8' },
    { label: '골드',    value: '#d4a017' },
    { label: '연청',    value: '#aac3ec' },
    { label: '연분홍',  value: '#ffb8c8' },
    { label: '연두',    value: '#a8e4a0' },
    { label: '연보라',  value: '#c9b8ff' },
    { label: '피치',    value: '#ffcba4' },
    { label: '민트',    value: '#a8e8d8' },
    { label: '라임',    value: '#d4f078' },
    { label: '스카이',  value: '#b0d8ff' },
    { label: '코랄',    value: '#ff9b7c' },
    { label: '검정',    value: '#111111' },
    { label: '커스텀',  value: 'custom' },
];

const MARK_COLORS = [
    { label: '노랑',   value: '#ffe150' },
    { label: '핑크',   value: '#ff9ec8' },
    { label: '연두',   value: '#b0f090' },
    { label: '하늘',   value: '#8fd0ff' },
    { label: '보라',   value: '#c9a8ff' },
    { label: '오렌지', value: '#ffb060' },
    { label: '민트',   value: '#7ee8c8' },
    { label: '파스텔 레몬', value: '#fdf3b0' },
    { label: '파스텔 로즈', value: '#f6c9d4' },
    { label: '파스텔 라벤더', value: '#dccdf0' },
    { label: '파스텔 세이지', value: '#c9e3c4' },
    { label: '파스텔 피치', value: '#f8d6b8' },
    { label: '파스텔 스카이', value: '#c2e0f4' },
    { label: '커스텀', value: 'custom' },
];

// hex 색상을 반투명 rgba 문자열로 변환 (형광펜 배경용)
function hexToRgba(hex, alpha = 0.55) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

const BG_COLORS = [
    { label: '테마 기본', value: null },
    { label: '흰색',   value: '#ffffff' },
    { label: '아이보리', value: '#f5f0e8' },
    { label: '베이지', value: '#ece3d1' },
    { label: '연청',   value: '#d6e8f7' },
    { label: '연분홍', value: '#fce8ee' },
    { label: '연두',   value: '#e4f7e0' },
    { label: '연보라', value: '#ede8ff' },
    { label: '피치',   value: '#ffeedd' },
    { label: '민트',   value: '#e0f7f2' },
    { label: '라임',   value: '#f2fad8' },
    { label: '스카이', value: '#e2f2ff' },
    { label: '검정',   value: '#111111' },
    { label: '남색',   value: '#10182a' },
    { label: '와인',   value: '#2a0e14' },
    { label: '포레스트', value: '#0d1f12' },
    { label: '커스텀', value: 'custom' },
];

const DEFAULTS = {
    theme: 'dark',
    font_size: 100,   // 100 = 기준치 (%)
    ratio: 'landscape',
    preset_enabled: false,
    round_corners: false,
};

function getExtSettings() {
    // SillyTavern 확장의 공식 설정 객체를 직접 사용한다.
    // 일부 버전의 getContext()에는 extensionSettings가 노출되지 않아
    // 체크박스가 화면에서만 켜지고 실제 저장은 무시되는 경우가 있었다.
    if (!extension_settings[EXT]) extension_settings[EXT] = {};
    return extension_settings[EXT];
}

function cfg() {
    const s = getExtSettings();
    if (!s) return { ...DEFAULTS };
    const result = Object.assign({}, DEFAULTS, s);
    if (!THEMES.some(t => t.value === result.theme)) result.theme = DEFAULTS.theme;
    return result;
}

// ── 드래그 선택 → + 버튼 ─────────────────────────────────

// 현재 발췌 목록 (팝업이 열려있는 동안 공유)
// { text, type: 'narration'|'quote' }
let excerptList = [];
let _addBtn = null;
let _lastMesEl = null;
let _addBtnAvoidObserver = null;
let _addBtnAvoidTimers = [];
let _addBtnAvoidFrame = null;

function stopAddBtnAvoidance() {
    if (_addBtnAvoidObserver) {
        _addBtnAvoidObserver.disconnect();
        _addBtnAvoidObserver = null;
    }
    _addBtnAvoidTimers.forEach(id => clearTimeout(id));
    _addBtnAvoidTimers = [];
    if (_addBtnAvoidFrame !== null) {
        cancelAnimationFrame(_addBtnAvoidFrame);
        _addBtnAvoidFrame = null;
    }
}

function removeAddBtn() {
    stopAddBtnAvoidance();
    if (_addBtn) { _addBtn.remove(); _addBtn = null; }
}

// Android/Galaxy의 텍스트 선택 도구막대는 브라우저 DOM 바깥의 시스템 UI라
// 직접 감지할 수 없다. 터치 기기에서는 그 높이만큼 위쪽 여백을 미리 확보하고,
// 웹페이지 안의 다른 확장 팝업은 실제 사각형 충돌을 검사해 추가로 피한다.
function isTouchSelectionDevice() {
    try {
        return navigator.maxTouchPoints > 0
            || window.matchMedia?.('(hover: none), (pointer: coarse)').matches;
    } catch (_) {
        return false;
    }
}

function isFloatingPopupCandidate(el, btn) {
    if (!el || el === btn || el === document.body || el === document.documentElement) return false;
    if (el.contains(btn) || btn.contains(el) || el.closest?.('.ncard-popup-overlay, .ncard-add-btn')) return false;

    let cs;
    try { cs = getComputedStyle(el); } catch (_) { return false; }
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;

    const rect = el.getBoundingClientRect();
    if (rect.width < 24 || rect.height < 20) return false;
    // 화면 전체를 덮는 반투명 백드롭은 실제 팝업 몸체가 아니므로 제외한다.
    if (rect.width > window.innerWidth * 0.92 && rect.height > window.innerHeight * 0.75) return false;

    const hint = `${el.id || ''} ${typeof el.className === 'string' ? el.className : ''}`;
    const semanticPopup = el.matches?.('[role="dialog"], [role="menu"], [role="tooltip"], [popover], [aria-modal="true"]')
        || /(popup|popover|tooltip|context.?menu|floating|toolbar|bubble|galaxy)/i.test(hint);
    const z = parseInt(cs.zIndex, 10);
    return semanticPopup
        || cs.position === 'fixed'
        || ((cs.position === 'absolute' || cs.position === 'sticky') && !isNaN(z) && z >= 10);
}

function popupRectsOverlapping(rect, btn) {
    const collisions = [];
    document.querySelectorAll('body *').forEach(el => {
        if (!isFloatingPopupCandidate(el, btn)) return;
        const r = el.getBoundingClientRect();
        if (rect.left < r.right && rect.right > r.left && rect.top < r.bottom && rect.bottom > r.top) {
            collisions.push(r);
        }
    });
    return collisions;
}

function repositionAddBtn(btn) {
    if (!btn?.isConnected || btn !== _addBtn) return;

    const size = btn.offsetWidth || 36;
    const gap = 8;
    const edge = 6;
    const anchorX = Number(btn.dataset.anchorX);
    const anchorY = Number(btn.dataset.anchorY);
    const selectionBottom = Number(btn.dataset.selectionBottom);
    const touchMode = isTouchSelectionDevice();
    const touchReserve = touchMode ? 44 : 0;

    let left = Math.max(edge, Math.min(anchorX - size / 2, window.innerWidth - size - edge));
    // 모바일은 최초 원본 위치값(12px 간격 + 44px 확보)을 그대로 사용하고,
    // PC만 선택 영역 바로 위 8px 위치를 사용한다.
    let top = touchMode
        ? anchorY - size - 12 - touchReserve
        : anchorY - size - gap;

    // 화면 위쪽에 공간이 없으면 시스템 선택 메뉴와 함께 뭉치지 않도록 아래로 보낸다.
    if (top < edge && Number.isFinite(selectionBottom)) {
        top = selectionBottom + 14;
    }
    top = Math.max(edge, Math.min(top, window.innerHeight - size - edge));

    // 모바일에서만 시스템/확장 선택 도구막대를 피한다. PC에서 이 로직을
    // 돌리면 SillyTavern의 고정 레이아웃까지 팝업으로 오인해 버튼이
    // 선택문보다 한참 아래로 밀릴 수 있다.
    if (touchMode) {
        for (let i = 0; i < 6; i++) {
            const probe = { left, top, right: left + size, bottom: top + size };
            const collisions = popupRectsOverlapping(probe, btn);
            if (!collisions.length) break;

            const nextTop = Math.min(...collisions.map(r => r.top)) - size - gap;
            if (nextTop >= edge) {
                top = nextTop;
            } else {
                const nextBottom = Math.max(...collisions.map(r => r.bottom)) + gap;
                top = Math.min(nextBottom, window.innerHeight - size - edge);
            }
        }
    }

    btn.style.left = `${Math.round(left)}px`;
    btn.style.top = `${Math.round(top)}px`;
}

function watchAddBtnAvoidance(btn) {
    const reflow = () => {
        if (_addBtnAvoidFrame !== null) return;
        _addBtnAvoidFrame = requestAnimationFrame(() => {
            _addBtnAvoidFrame = null;
            repositionAddBtn(btn);
        });
    };
    [0, 60, 140, 280, 500, 800].forEach(delay => {
        _addBtnAvoidTimers.push(setTimeout(reflow, delay));
    });

    // 타 확장의 팝업이 선택 직후 조금 늦게 붙는 경우도 짧게 추적한다.
    _addBtnAvoidObserver = new MutationObserver(records => {
        // 버튼 자신의 left/top 변경은 다시 관찰하지 않아 무한 재배치를 막는다.
        if (records.some(record => record.target !== btn && !btn.contains(record.target))) reflow();
    });
    _addBtnAvoidObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'open', 'aria-hidden'],
    });
    _addBtnAvoidTimers.push(setTimeout(stopAddBtnAvoidance, 1000));
}

function showAddBtn(x, y, selectedText, mesEl, host = document.body, selectionBottom = y) {
    removeAddBtn();
    _lastOverlayHost = (host === document.body) ? null : host;
    const btn = document.createElement('button');
    btn.className = 'ncard-add-btn';
    btn.textContent = '+';
    btn.title = '발췌에 추가';
    btn.dataset.anchorX = String(x);
    btn.dataset.anchorY = String(y);
    btn.dataset.selectionBottom = String(selectionBottom);
    host.appendChild(btn);
    _addBtn = btn;
    repositionAddBtn(btn);
    watchAddBtnAvoidance(btn);

    const add = (e) => {
        e.preventDefault();
        e.stopPropagation();
        removeAddBtn();
        // 발췌 추가 (중복 방지)
        // 채팅 원문에 이미 있던 마크다운 강조(**굵게**, __밑줄__ 등)를 그대로 두면
        // 우리 카드의 굵게/형광펜 마커(**, ==)와 겹쳐서 의도치 않은 부분이
        // 제멋대로 굵게 나오는 문제가 생기므로, 발췌해올 때 미리 벗겨냄.
        let cleaned = selectedText
            .replace(/\*\*(.+?)\*\*/g, '$1')   // **굵게** → 굵게
            .replace(/__(.+?)__/g, '$1')       // __굵게__ → 굵게
            .replace(/==(.+?)==/g, '$1');      // ==형광펜== → 형광펜
        const trimmed = cleaned.trim();
        if (!excerptList.some(item => item.text === trimmed)) {
            excerptList.push({ text: trimmed });
        }
        _lastMesEl = mesEl;
        // 팝업이 이미 열려있으면 목록만 갱신, 없으면 열기
        const existing = document.getElementById('ncard-popup-overlay');
        if (existing) {
            refreshPopupList();
        } else {
            openExcerptPopup(mesEl);
        }
        window.getSelection()?.removeAllRanges();
    };

    btn.addEventListener('pointerup', add);
    btn.addEventListener('touchend', add);
    btn.addEventListener('click', add);
}

// 채팅 영역의 mouseup / touchend 이벤트로 드래그 감지
document.addEventListener('mouseup', handleSelectionEnd, true);
document.addEventListener('touchend', handleSelectionEnd, true);
// selectionchange: 드래그 중에도 즉시 + 버튼 표시 (debounce 80ms)
document.addEventListener('selectionchange', () => {
    clearTimeout(window._ncardSelTimer);
    window._ncardSelTimer = setTimeout(() => handleSelectionEnd({ target: null }), 80);
});

// ── feather-translator 번역문 수정창 전용 발췌 지원 ─────────
// textarea 안의 선택은 window.getSelection()으로 안 잡히고, 포커스/클릭에
// 선택이 쉽게 풀려서 범용 처리로는 불안정함. 아래 두 경로로 이중 감지:
//  1) textarea의 'select' 이벤트 (선택이 일어나는 순간 발생)
//  2) 해당 textarea 위에서의 mouseup/touchend (드래그 종료 순간)
const NCARD_TEXTAREA_ALLOWLIST = '.feather-edit-text';

// 선택된 요소가 떠있는 모달/오버레이(position:fixed + 높은 z-index) 안에
// 있으면 그 오버레이를 반환 — + 버튼을 그 안에 넣어야 가려지지 않음.
// 특정 확장 클래스명에 의존하지 않는 범용 감지: 조상들을 body까지 훑으면서
// fixed/absolute + z-index >= 1000 인 요소 중 body에 가장 가까운 것을 찾음.
function findOverlayHost(el) {
    let host = null;
    let cur = el;
    while (cur && cur !== document.body && cur.nodeType === Node.ELEMENT_NODE) {
        try {
            const cs = getComputedStyle(cur);
            const z = parseInt(cs.zIndex, 10);
            if ((cs.position === 'fixed' || cs.position === 'absolute') && !isNaN(z) && z >= 1000) {
                host = cur; // 더 바깥(=body에 가까운) 오버레이로 계속 갱신
            }
        } catch (_) {}
        cur = cur.parentElement;
    }
    return host || document.body;
}

// 마지막으로 + 버튼이 붙었던 오버레이 호스트 — 발췌/옵션/결과 팝업도
// 같은 곳에 붙여야 타 확장 모달 위에 뜬다 (모달을 닫지 않아도 보이도록)
let _lastOverlayHost = null;

function isActuallyVisible(el) {
    if (!el?.isConnected) return false;
    let cur = el;
    while (cur && cur.nodeType === Node.ELEMENT_NODE) {
        if (cur.hidden || cur.getAttribute?.('aria-hidden') === 'true') return false;
        try {
            const cs = getComputedStyle(cur);
            if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
        } catch (_) {
            return false;
        }
        cur = cur.parentElement;
    }
    return true;
}

function popupHost() {
    if (_lastOverlayHost && isActuallyVisible(_lastOverlayHost)) return _lastOverlayHost;
    _lastOverlayHost = null;
    return document.body;
}

function showBtnForTextarea(el, selText) {
    const rect = el.getBoundingClientRect();
    console.log('[NarrativeCard] textarea 발췌 버튼 표시:', selText.slice(0, 20) + '...');
    showAddBtn(rect.left + rect.width / 2, rect.top - 8, selText, null, findOverlayHost(el), rect.bottom);
}

function tryTextareaSelection(el, delay) {
    clearTimeout(window._ncardTaSelTimer);
    window._ncardTaSelTimer = setTimeout(() => {
        const t = el.value.substring(el.selectionStart ?? 0, el.selectionEnd ?? 0).trim();
        if (t && t.length >= 2) showBtnForTextarea(el, t);
    }, delay);
}

document.addEventListener('select', (e) => {
    const el = e.target;
    if (!el || el.tagName !== 'TEXTAREA' || !el.matches?.(NCARD_TEXTAREA_ALLOWLIST)) return;
    console.log('[NarrativeCard] select 이벤트 감지');
    tryTextareaSelection(el, 150);
}, true);

['mouseup', 'touchend'].forEach(evt => {
    document.addEventListener(evt, (e) => {
        const el = e.target;
        if (!el || el.tagName !== 'TEXTAREA' || !el.matches?.(NCARD_TEXTAREA_ALLOWLIST)) return;
        console.log('[NarrativeCard] textarea ' + evt + ' 감지');
        tryTextareaSelection(el, 60);
    }, true);
});

function handleSelectionEnd(e) {
    // + 버튼 자체 클릭이면 무시
    if (e.target?.closest?.('.ncard-add-btn')) return;

    setTimeout(() => {
        // ST 네이티브 패널 공통 제외 목록
        const ST_NATIVE_EXCLUDE = [
            '#WorldInfo', '#world_popup',            // 로어북/월드인포
            '#left-nav-panel', '#right-nav-panel',   // 좌우 패널 (캐릭터 설명 등)
            '#character_popup',                      // 캐릭터 편집 팝업
            '#floatingPrompt',                       // 작가노트
            '#top-settings-holder', '#top-bar',      // 상단 설정 서랍
            '#send_form',                            // 채팅 입력창 영역
        ].join(', ');

        // textarea/input에 포커스가 있으면 위의 select 이벤트 경로가 담당하므로
        // 여기서는 버튼을 지우지만 않고 그냥 종료 (지우면 select 경로가 띄운 버튼이 사라짐)
        const active = document.activeElement;
        if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) return;

        // ── 일반 텍스트(채팅/타 확장 UI 등) 선택 ──
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) { removeAddBtn(); return; }
        const text = sel.toString().trim();
        if (!text || text.length < 2) { removeAddBtn(); return; }

        const range = sel.getRangeAt(0);
        const container = range.commonAncestorContainer;
        const anchorEl = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;

        // 제외 영역 1: 우리 확장의 팝업/버튼 내부, contenteditable — 편집 방해 방지
        if (anchorEl?.closest?.('.ncard-popup, .ncard-popup-overlay, .ncard-add-btn, [contenteditable="true"]')) {
            removeAddBtn();
            return;
        }

        // 제외 영역 2: ST 네이티브 패널
        if (anchorEl?.closest?.(ST_NATIVE_EXCLUDE)) {
            removeAddBtn();
            return;
        }

        // 채팅 메시지면 해당 mes 요소를, 그 외(타 확장 UI 등)면 null을 넘김
        const mesEl = anchorEl?.closest?.('.mes') || null;

        // 위치 계산
        const rect = range.getBoundingClientRect();
        const x = rect.left + rect.width / 2;

        // 타 확장의 떠있는 모달 안이라면 버튼도 그 모달 안에 넣어 가려지지 않게 함
        // 모바일 anchorY도 최초 원본처럼 선택 영역보다 8px 위를 전달한다.
        // PC에만 선택 영역의 실제 윗변을 그대로 전달한다.
        const anchorY = isTouchSelectionDevice() ? rect.top - 8 : rect.top;
        showAddBtn(x, anchorY, text, mesEl, findOverlayHost(anchorEl), rect.bottom);
    }, 30);
}

// 다른 곳 클릭 시 + 버튼 제거
document.addEventListener('pointerdown', (e) => {
    if (!e.target?.closest?.('.ncard-add-btn')) removeAddBtn();
}, true);

// ── 발췌 팝업 ─────────────────────────────────────────────

function openExcerptPopup(mesEl) {
    if (document.getElementById('ncard-popup-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'ncard-popup-overlay';
    overlay.className = 'ncard-popup-overlay';

    const popup = document.createElement('div');
    popup.className = 'ncard-popup';
    popup.setAttribute('style', 'position:relative!important;margin:auto!important;transform:none!important;');

    // 헤드
    const head = document.createElement('div');
    head.className = 'ncard-popup-head';
    head.innerHTML = `
        <div class="ncard-popup-title">📜 발췌 편집</div>
        <span class="ncard-popup-close" id="ncard-popup-close">&times;</span>
    `;

    // 바디
    const body = document.createElement('div');
    body.className = 'ncard-popup-body';
    body.id = 'ncard-popup-body';

    // 푸터
    const foot = document.createElement('div');
    foot.className = 'ncard-popup-foot';
    foot.innerHTML = `
        <button class="ncard-btn-clear" id="ncard-btn-clear">전체 삭제</button>
        <button class="ncard-btn-gen" id="ncard-btn-gen">🖼️ 카드 만들기</button>
    `;

    popup.appendChild(head);
    popup.appendChild(body);
    popup.appendChild(foot);
    overlay.appendChild(popup);
    popupHost().appendChild(overlay);

    refreshPopupList();

    // 이벤트
    document.getElementById('ncard-popup-close')?.addEventListener('click', closePopup);
    document.getElementById('ncard-popup-close')?.addEventListener('touchend', (e) => { e.preventDefault(); closePopup(); });

    overlay.addEventListener('pointerdown', (e) => {
        if (e.target === overlay) closePopup();
    });

    document.getElementById('ncard-btn-clear')?.addEventListener('click', () => {
        excerptList = [];
        refreshPopupList();
    });

    document.getElementById('ncard-btn-gen')?.addEventListener('click', () => {
        if (excerptList.length === 0) { toastr.warning('발췌된 텍스트가 없습니다.'); return; }
        closePopup();
        openPreviewPopup(mesEl || _lastMesEl);
    });
}

// 편집 텍스트 안의 **볼드**, ==형광펜== 마커를 화면용 HTML로 변환
// (실제 카드 렌더링 시에도 동일한 마커를 파싱해서 사용)
function markerToHtml(text) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let html = esc(text);
    html = html.replace(/==(.+?)==/g, '<mark style="background:#fff2a8;color:inherit;padding:0 1px;">$1</mark>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    return html;
}

function refreshPopupList() {
    const body = document.getElementById('ncard-popup-body');
    if (!body) return;
    body.innerHTML = '';

    if (excerptList.length === 0) {
        body.innerHTML = '<div class="ncard-excerpt-empty">텍스트를 드래그해서 +를 누르면<br>여기에 추가됩니다.</div>';
        return;
    }

    excerptList.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'ncard-excerpt-item';

        // ── 표시 모드 ──────────────────────────────────────
        const textEl = document.createElement('div');
        textEl.className = 'ncard-excerpt-text';
        textEl.innerHTML = markerToHtml(item.text);

        const btnGroup = document.createElement('div');
        btnGroup.style.cssText = 'display:flex;flex-direction:column;gap:2px;flex-shrink:0;';

        const editBtn = document.createElement('span');
        editBtn.className = 'ncard-excerpt-edit';
        editBtn.title = '수정';
        editBtn.innerHTML = '✏️';

        const delBtn = document.createElement('span');
        delBtn.className = 'ncard-excerpt-del';
        delBtn.innerHTML = '&times;';
        delBtn.title = '삭제';
        delBtn.addEventListener('click', () => { excerptList.splice(idx, 1); refreshPopupList(); });

        btnGroup.appendChild(editBtn);
        btnGroup.appendChild(delBtn);

        // ── 편집 모드 ──────────────────────────────────────
        const editWrap = document.createElement('div');
        editWrap.style.cssText = 'display:none;flex-direction:column;flex:1;gap:0;';

        const textarea = document.createElement('textarea');
        textarea.className = 'ncard-excerpt-textarea';
        textarea.value = item.text;

        // 굵게 / 형광펜 툴바 — 텍스트를 드래그로 선택하고 버튼만 누르면 마커가 자동으로 붙음
        const markToolbar = document.createElement('div');
        markToolbar.style.cssText = 'display:flex;gap:6px;margin-bottom:6px;flex-shrink:0;';

        function applyMarker(prefix, suffix) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            if (start === end) { toastr.info('굵게/형광펜 처리할 부분을 먼저 드래그해서 선택해줘'); return; }
            const val = textarea.value;
            const selected = val.slice(start, end);
            textarea.value = val.slice(0, start) + prefix + selected + suffix + val.slice(end);
            const newPos = end + prefix.length + suffix.length;
            textarea.focus();
            textarea.setSelectionRange(newPos, newPos);
            // 버튼 클릭으로 값을 바꾼 경우 input 이벤트가 자동으로 안 붙으니 직접 반영
            const newText = textarea.value.trim();
            if (newText) {
                excerptList[idx].text = newText;
                textEl.innerHTML = markerToHtml(newText);
            }
        }

        const boldBtn = document.createElement('button');
        boldBtn.type = 'button';
        boldBtn.textContent = '𝐁 굵게';
        boldBtn.style.cssText = 'font-size:11px;padding:4px 10px;border-radius:6px;border:1px solid rgba(0,0,0,0.18);background:#fff;color:#1c1a17;cursor:pointer;font-weight:700;';
        boldBtn.addEventListener('click', () => applyMarker('**', '**'));

        const markBtn = document.createElement('button');
        markBtn.type = 'button';
        markBtn.textContent = '🖍️ 형광펜';
        markBtn.style.cssText = 'font-size:11px;padding:4px 10px;border-radius:6px;border:1px solid rgba(0,0,0,0.18);background:#fff2a8;color:#1c1a17;cursor:pointer;';
        markBtn.addEventListener('click', () => applyMarker('==', '=='));

        markToolbar.appendChild(boldBtn);
        markToolbar.appendChild(markBtn);

        const editRow = document.createElement('div');
        editRow.className = 'ncard-excerpt-editrow';

        const doneBtn = document.createElement('button');
        doneBtn.className = 'ncard-excerpt-save';
        doneBtn.textContent = '완료';

        editRow.appendChild(doneBtn);
        editWrap.appendChild(markToolbar);
        editWrap.appendChild(textarea);
        editWrap.appendChild(editRow);

        // ── 모드 전환 ──────────────────────────────────────
        function enterEdit() {
            textEl.style.display = 'none';
            btnGroup.style.display = 'none';
            editWrap.style.display = 'flex';
            row.classList.add('ncard-excerpt-editing');
            textarea.focus();
            // 커서를 텍스트 끝으로
            textarea.setSelectionRange(textarea.value.length, textarea.value.length);
        }

        function exitEdit() {
            textEl.style.display = '';
            btnGroup.style.display = '';
            editWrap.style.display = 'none';
            row.classList.remove('ncard-excerpt-editing');
        }

        editBtn.addEventListener('click', enterEdit);

        // 자동저장: 입력할 때마다 바로 excerptList에 반영 (저장 깜빡할 일 없음)
        textarea.addEventListener('input', () => {
            const newText = textarea.value.trim();
            if (newText) {
                excerptList[idx].text = newText;
                textEl.innerHTML = markerToHtml(newText);
            }
        });

        doneBtn.addEventListener('click', exitEdit);

        // Ctrl+Enter / Cmd+Enter 로 완료, Esc로도 완료 (자동저장이라 취소 개념이 없음)
        textarea.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                doneBtn.click();
            } else if (e.key === 'Escape') {
                doneBtn.click();
            }
        });

        row.appendChild(textEl);
        row.appendChild(editWrap);
        row.appendChild(btnGroup);
        body.appendChild(row);
    });
}

function closePopup() {
    document.getElementById('ncard-popup-overlay')?.remove();
}

// 갤러리 "수정"으로 들어올 때, 복원할 스타일 값을 임시로 담아두는 곳
let _pendingEditMeta = null;

// ── 발췌 목록으로 카드 렌더링 ────────────────────────────


// ── 미리보기 팝업 (글씨크기/테마/비율/글자색 조절) ────────
function openPreviewPopup(mesEl) {
    const c = cfg();
    _previewState = {
        theme: c.theme,
        fontSize: c.font_size || 100,
        ratio: c.ratio || 'landscape',
        textColor: null,
        bgColor: null,
        bgImage: null,       // 로드된 Image 객체 (배경 사진)
        overlayOpacity: 50,  // 사진 위 오버레이 투명도 (%)
        charName: getCharacterName(), // 카드 하단에 표시될 이름 (수정 가능)
        markColor: null, // 형광펜 색 (null이면 기본 노랑)
        fontFamily: c.font_family || 'noto_serif',
        roundCorners: c.round_corners === true,
    };
    // 갤러리에서 "수정"으로 들어온 경우, 저장돼 있던 스타일 값을 덮어씀
    // (옛날 카드는 style 정보가 없을 수 있으므로 undefined 값은 기본값을 유지)
    if (_pendingEditMeta) {
        Object.entries(_pendingEditMeta).forEach(([k, v]) => {
            if (v !== undefined) _previewState[k] = v;
        });
        _pendingEditMeta = null;
    }
    if (!THEMES.some(t => t.value === _previewState.theme)) _previewState.theme = DEFAULTS.theme;
    _previewState.fontFamily = getFontDef(_previewState.fontFamily).value;
    _previewState.roundCorners = _previewState.roundCorners === true;

    const overlay = document.createElement('div');
    overlay.className = 'ncard-popup-overlay';
    overlay.style.cssText = 'position:fixed!important;inset:0!important;background:transparent!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;transform:none!important;overflow-y:auto!important;';

    const modal = document.createElement('div');
    modal.className = 'ncard-popup';
    modal.style.cssText = 'position:relative!important;margin:auto!important;width:min(96vw,520px)!important;max-height:94vh!important;';

    // 헤드
    const head = document.createElement('div');
    head.className = 'ncard-popup-head';
    head.innerHTML = '<div class="ncard-popup-title">🎨 카드 옵션 &amp; 미리보기</div>';

    const hIcons = document.createElement('div');
    hIcons.style.cssText = 'display:flex;align-items:center;gap:10px;';

    const hBack = document.createElement('span');
    hBack.className = 'ncard-popup-close';
    hBack.innerHTML = '←';
    hBack.title = '발췌 편집으로 돌아가기';
    const goBack = (e) => {
        e.preventDefault();
        // 지금까지 고른 스타일 값을 보존해뒀다가, 발췌 편집을 마치고
        // "카드 만들기"로 다시 들어오면 그대로 복원되게 함
        _pendingEditMeta = { ..._previewState };
        closePreviewPopup();
        openExcerptPopup(mesEl);
    };
    hBack.addEventListener('click', goBack);
    hBack.addEventListener('touchend', goBack);
    hIcons.appendChild(hBack);

    const hClose = document.createElement('span');
    hClose.className = 'ncard-popup-close';
    hClose.innerHTML = '&times;';
    hClose.addEventListener('click', () => closePreviewPopup());
    hIcons.appendChild(hClose);

    head.appendChild(hIcons);

    // 미리보기 이미지
    const prevWrap = document.createElement('div');
    prevWrap.style.cssText = 'display:flex;justify-content:center;align-items:center;flex:0 0 auto;min-height:0;overflow:hidden;padding:20px 14px 34px;background:#f2f2f2;box-sizing:border-box;';
    const prevImg = document.createElement('img');
    prevImg.id = 'ncard-prev-img';
    prevImg.style.cssText = 'display:block;max-width:100%;max-height:320px;max-height:min(48dvh,320px);border-radius:0;object-fit:contain;flex:0 0 auto;';
    prevWrap.appendChild(prevImg);

    // 컨트롤 바디
    const body = document.createElement('div');
    body.className = 'ncard-popup-body';
    body.style.cssText = 'gap:9px;min-height:0;overflow-y:auto;flex:1 1 auto;padding-top:18px;';

    // 헬퍼: 라벨+컨텐츠 행
    function ctrlRow(labelText, contentEl, labelWidth = 78) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;min-width:0;flex:0 0 auto;';
        const lbl = document.createElement('span');
        lbl.style.cssText = `font-size:12px;color:rgba(0,0,0,0.6);min-width:${labelWidth}px;flex-shrink:0;`;
        lbl.textContent = labelText;
        row.appendChild(lbl);
        row.appendChild(contentEl);
        return row;
    }

    // 프리셋은 사용자가 확장 설정에서 켠 경우에만 표시한다.
    // 배경 사진까지 포함해 IndexedDB에 저장하므로 settings.json이 커지지 않는다.
    if (c.preset_enabled) {
        const loadControls = document.createElement('div');
        loadControls.style.cssText = 'display:flex;align-items:center;gap:5px;flex:1;min-width:0;height:30px;margin:0;';
        const presetSelect = document.createElement('select');
        presetSelect.style.cssText = 'height:30px!important;min-height:30px!important;max-height:30px!important;margin:0!important;box-sizing:border-box!important;flex:1;min-width:0;background:#fff;color:#1c1a17;border:1px solid rgba(0,0,0,0.18);border-radius:7px;padding:3px 7px!important;font-size:11px;line-height:1.2!important;vertical-align:middle;';

        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.textContent = '불러오기';
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.textContent = '삭제';
        [loadBtn, deleteBtn].forEach(btn => {
            btn.style.cssText = 'height:30px!important;min-height:30px!important;max-height:30px!important;margin:0!important;box-sizing:border-box!important;flex:0 0 auto;border:1px solid rgba(0,0,0,0.16);border-radius:7px;background:#fff;color:#1c1a17;padding:3px 7px!important;font-size:10px;line-height:1.2!important;cursor:pointer;white-space:nowrap;vertical-align:middle;';
        });
        loadControls.appendChild(presetSelect);
        loadControls.appendChild(loadBtn);
        loadControls.appendChild(deleteBtn);

        const saveControls = document.createElement('div');
        saveControls.style.cssText = 'display:flex;align-items:center;gap:5px;flex:1;min-width:0;height:30px;margin:0;';
        const presetName = document.createElement('input');
        presetName.type = 'text';
        presetName.placeholder = '새 프리셋 이름';
        presetName.maxLength = 60;
        presetName.style.cssText = 'height:30px!important;min-height:30px!important;max-height:30px!important;margin:0!important;box-sizing:border-box!important;min-width:0;flex:1;background:#fff;color:#1c1a17;border:1px solid rgba(0,0,0,0.18);border-radius:7px;padding:3px 7px!important;font-size:11px;line-height:1.2!important;';
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.textContent = '저장';
        saveBtn.style.cssText = 'height:30px!important;min-height:30px!important;max-height:30px!important;margin:0!important;box-sizing:border-box!important;flex:0 0 auto;border:1px solid rgba(0,0,0,0.16);border-radius:7px;background:#fff;color:#1c1a17;padding:3px 10px!important;font-size:10px;line-height:1.2!important;cursor:pointer;white-space:nowrap;vertical-align:middle;';
        saveControls.appendChild(presetName);
        saveControls.appendChild(saveBtn);

        async function refreshPresetSelect(preferredId = '') {
            const presets = await getAllPresets();
            presetSelect.innerHTML = '';
            const empty = document.createElement('option');
            empty.value = '';
            empty.textContent = presets.length ? '저장된 프리셋 선택' : '저장된 프리셋 없음';
            presetSelect.appendChild(empty);
            presets.forEach(preset => {
                const opt = document.createElement('option');
                opt.value = preset.id;
                opt.textContent = preset.name;
                presetSelect.appendChild(opt);
            });
            if (preferredId && presets.some(p => p.id === preferredId)) {
                presetSelect.value = preferredId;
            }
        }

        loadBtn.addEventListener('click', async () => {
            if (!presetSelect.value) { toastr.info('불러올 프리셋을 선택해주세요.'); return; }
            try {
                const restored = await loadPresetState(presetSelect.value);
                if (!restored) { toastr.error('프리셋을 불러오지 못했습니다.'); return; }
                _pendingEditMeta = restored;
                closePreviewPopup();
                openPreviewPopup(mesEl);
                toastr.success('프리셋을 불러왔어요.', '', { timeOut: 1400 });
            } catch (e) {
                console.error('[NarrativeCard] 프리셋 불러오기 실패:', e);
                toastr.error('프리셋을 불러오지 못했습니다.');
            }
        });

        saveBtn.addEventListener('click', async () => {
            const name = presetName.value.trim();
            if (!name) { toastr.warning('프리셋 이름을 입력해주세요.'); presetName.focus(); return; }
            try {
                const presets = await getAllPresets();
                const sameName = presets.find(p => p.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase());
                if (sameName && !window.confirm(`“${sameName.name}” 프리셋을 덮어쓸까요?`)) return;
                const id = await savePreset(name, _previewState, sameName?.id || null);
                presetName.value = '';
                await refreshPresetSelect(id);
                toastr.success(sameName ? '프리셋을 덮어썼어요.' : '새 프리셋을 저장했어요.', '', { timeOut: 1400 });
            } catch (e) {
                console.error('[NarrativeCard] 프리셋 저장 실패:', e);
                toastr.error('프리셋을 저장하지 못했습니다.');
            }
        });

        deleteBtn.addEventListener('click', async () => {
            if (!presetSelect.value) { toastr.info('삭제할 프리셋을 선택해주세요.'); return; }
            const name = presetSelect.selectedOptions[0]?.textContent || '이 프리셋';
            if (!window.confirm(`“${name}” 프리셋을 삭제할까요?`)) return;
            try {
                await deletePreset(presetSelect.value);
                await refreshPresetSelect();
                toastr.success('프리셋을 삭제했어요.', '', { timeOut: 1400 });
            } catch (e) {
                console.error('[NarrativeCard] 프리셋 삭제 실패:', e);
                toastr.error('프리셋을 삭제하지 못했습니다.');
            }
        });

        body.appendChild(ctrlRow('프리셋', loadControls));
        body.appendChild(ctrlRow('프리셋 저장', saveControls));
        refreshPresetSelect().catch(e => console.warn('[NarrativeCard] 프리셋 목록 불러오기 실패:', e));
    }

    // 0) 캐릭터 이름 (카드 하단에 표시됨, 수정 가능)
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = _previewState.charName || '';
    nameInput.placeholder = '이름 없음';
    nameInput.style.cssText = 'height:30px;box-sizing:border-box;flex:1;min-width:0;background:#ffffff;color:#1c1a17;border:1px solid rgba(0,0,0,0.18);border-radius:7px;padding:3px 7px;font-size:11px;';
    let nameDebounce;
    nameInput.addEventListener('input', () => {
        _previewState.charName = nameInput.value;
        clearTimeout(nameDebounce);
        nameDebounce = setTimeout(doPreview, 200);
    });
    body.appendChild(ctrlRow('이름', nameInput));

    // 1) 테마
    const themeSelect = document.createElement('select');
    themeSelect.style.cssText = 'height:30px;box-sizing:border-box;flex:1;min-width:0;background:#ffffff;color:#1c1a17;border:1px solid rgba(0,0,0,0.18);border-radius:7px;padding:3px 7px;font-size:11px;';
    THEMES.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.value; opt.textContent = t.label;
        if (t.value === _previewState.theme) opt.selected = true;
        themeSelect.appendChild(opt);
    });
    themeSelect.addEventListener('change', () => { _previewState.theme = themeSelect.value; doPreview(); });
    body.appendChild(ctrlRow('테마', themeSelect));

    // 1.2) 폰트 — 네이티브 select 대신 커스텀 드롭다운
    // (모바일 브라우저는 네이티브 select의 option에 font-family를 줘도
    //  시스템 기본 폰트로만 보여주는 경우가 많아서, 직접 그려서 확실하게 반영함)
    const fontFieldWrap = document.createElement('div');
    fontFieldWrap.style.cssText = 'position:relative;flex:1;min-width:0;height:30px;margin:0!important;';
    // 전역 웹폰트 확장이 이 영역의 개별 폰트 미리보기를 덮어쓰지 않도록 보호한다.
    fontFieldWrap.dataset.dameunFontScope = 'preserve';

    const fontBtn = document.createElement('button');
    fontBtn.type = 'button';
    fontBtn.style.cssText = 'width:100%;height:30px!important;min-height:30px!important;max-height:30px!important;margin:0!important;box-sizing:border-box!important;overflow:hidden;text-align:left;background:#ffffff;color:#1c1a17;border:1px solid rgba(0,0,0,0.18);border-radius:7px;padding:3px 7px!important;font-size:11px;line-height:1.2!important;display:flex;justify-content:space-between;align-items:center;cursor:pointer;vertical-align:middle;';

    const fontBtnLabel = document.createElement('span');
    fontBtnLabel.style.cssText = 'display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2;';
    const fontBtnArrow = document.createElement('span');
    fontBtnArrow.textContent = '▾';
    fontBtnArrow.style.cssText = 'opacity:0.5;margin-left:8px;flex-shrink:0;';
    fontBtn.appendChild(fontBtnLabel);
    fontBtn.appendChild(fontBtnArrow);

    const fontDropdown = document.createElement('div');
    fontDropdown.style.cssText = 'display:none;position:absolute;top:calc(100% + 4px);left:0;right:0;overflow:hidden;background:#fff;border:1px solid rgba(0,0,0,0.18);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.2);z-index:50;';
    fontBtn.setAttribute('aria-expanded', 'false');
    const fontCategoryBar = document.createElement('div');
    fontCategoryBar.setAttribute('role', 'group');
    fontCategoryBar.setAttribute('aria-label', '폰트 분류');
    fontCategoryBar.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:6px;background:#f7f4ec;border-bottom:1px solid rgba(0,0,0,0.08);';
    const fontList = document.createElement('div');
    fontList.style.cssText = 'max-height:230px;overflow-y:auto;overscroll-behavior:contain;';
    fontDropdown.append(fontCategoryBar, fontList);
    let fontCategory = getFontDef(_previewState.fontFamily).category;
    let fontObserver = null;
    const categoryButtons = new Map();

    function closeFontDropdown() {
        fontDropdown.style.display = 'none';
        fontBtn.setAttribute('aria-expanded', 'false');
        fontObserver?.disconnect();
    }

    function fontOptionRow(value, label, family) {
        const row = document.createElement('button');
        row.type = 'button';
        row.dataset.fontValue = value;
        const selected = value === (_previewState.fontFamily || 'noto_serif');
        row.setAttribute('aria-pressed', String(selected));
        row.style.cssText = 'display:flex;align-items:center;gap:6px;width:100%;min-width:0;margin:0!important;padding:9px 12px!important;box-sizing:border-box;font-size:14px;line-height:1.5;text-align:left;cursor:pointer;color:#1c1a17;border:0;border-radius:0;border-bottom:1px solid rgba(0,0,0,0.06);background:transparent;';
        const labelSpan = document.createElement('span');
        labelSpan.textContent = label;
        labelSpan.style.cssText = 'flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
        const check = document.createElement('span');
        check.textContent = selected ? '✓' : '';
        check.setAttribute('aria-hidden', 'true');
        check.style.cssText = 'flex-shrink:0;font-family:sans-serif!important;';
        row.append(labelSpan, check);
        // 실제 폰트 모양으로 이름을 보여줌 — 로드가 끝나면 자동으로(font-display:swap) 바뀜
        labelSpan.style.setProperty('font-family', `${family}, "Noto Sans KR", sans-serif`, 'important');
        labelSpan.style.setProperty('font-weight', '400', 'important');
        // 목록에서 실제로 보이는 폰트만 불러옵니다. 숨겨진 분류는 요청하지 않습니다.
        if (fontObserver) fontObserver.observe(row);
        else ensureFontReady(value, label);
        row.addEventListener('mousedown', (e) => e.preventDefault()); // 버튼 blur로 닫히기 전에 클릭 처리
        row.addEventListener('click', () => {
            _previewState.fontFamily = value;
            updateFontButton();
            closeFontDropdown();
            fontBtn.focus();
            doPreview();
        });
        row.addEventListener('mouseenter', () => { row.style.background = '#f5f0e6'; });
        row.addEventListener('mouseleave', () => { row.style.background = ''; });
        return row;
    }

    function renderFontCategory() {
        fontObserver?.disconnect();
        fontObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const value = entry.target.dataset.fontValue;
                ensureFontReady(value, getFontDef(value).label);
                fontObserver.unobserve(entry.target);
            }
        }, { root: fontList }) : null;
        fontList.replaceChildren();
        fontList.scrollTop = 0;
        categoryButtons.forEach((button, category) => {
            const active = category === fontCategory;
            button.setAttribute('aria-pressed', String(active));
            button.style.background = active ? '#1c1a17' : 'transparent';
            button.style.color = active ? '#fff' : '#1c1a17';
        });
        CARD_FONTS.filter(f => f.category === fontCategory).forEach(f => {
            fontList.appendChild(fontOptionRow(f.value, f.label, f.family));
        });
        const selected = Array.from(fontList.children).find(row => row.dataset.fontValue === _previewState.fontFamily);
        if (selected) fontList.scrollTop = selected.offsetTop - fontList.offsetTop;
    }
    FONT_CATEGORIES.forEach(category => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = category.label;
        button.style.cssText = 'min-width:0;margin:0!important;padding:7px 0!important;border:0;border-radius:6px;font-size:11px;line-height:1.3;white-space:nowrap;cursor:pointer;';
        button.addEventListener('click', () => {
            fontCategory = category.value;
            renderFontCategory();
        });
        categoryButtons.set(category.value, button);
        fontCategoryBar.appendChild(button);
    });

    function updateFontButton() {
        const def = getFontDef(_previewState.fontFamily);
        fontBtnLabel.textContent = def.label;
        fontBtnLabel.style.setProperty('font-family', `${def.family}, "Noto Sans KR", sans-serif`, 'important');
        fontBtnLabel.style.setProperty('font-weight', '400', 'important');
    }
    updateFontButton();

    fontBtn.addEventListener('click', () => {
        const isOpen = fontDropdown.style.display === 'block';
        if (isOpen) closeFontDropdown();
        else {
            fontCategory = getFontDef(_previewState.fontFamily).category;
            fontDropdown.style.display = 'block';
            fontBtn.setAttribute('aria-expanded', 'true');
            renderFontCategory();
        }
    });
    function onFontOutsideClick(e) {
        if (!fontFieldWrap.contains(e.target)) closeFontDropdown();
    }
    document.addEventListener('click', onFontOutsideClick);
    function closePreviewPopup() {
        closeFontDropdown();
        document.removeEventListener('click', onFontOutsideClick);
        overlay.remove();
    }
    fontFieldWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            closeFontDropdown();
            fontBtn.focus();
        }
    });

    fontFieldWrap.appendChild(fontBtn);
    fontFieldWrap.appendChild(fontDropdown);
    body.appendChild(ctrlRow('폰트', fontFieldWrap));

    // 1.5) 배경색 (테마 기본 or 커스텀)
    const bgColorWrap = document.createElement('div');
    bgColorWrap.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;';
    let _customBgColorVal = '#ffffff';
    function selectBgSwatch(targetSw, colorVal) {
        bgColorWrap.querySelectorAll('.ncard-bgsw').forEach(s => {
            s.style.borderColor = 'transparent';
            s.style.transform = '';
        });
        targetSw.style.borderColor = '#1c1a17';
        targetSw.style.transform = 'scale(1.2)';
        _previewState.bgColor = colorVal;
        doPreview();
    }
    BG_COLORS.forEach(col => {
        if (col.value === 'custom') {
            const cpWrap = document.createElement('div');
            cpWrap.className = 'ncard-bgsw';
            cpWrap.title = '커스텀 배경색';
            cpWrap.style.cssText = 'width:24px;height:24px;border-radius:50%;cursor:pointer;border:2px solid transparent;flex-shrink:0;position:relative;overflow:hidden;transition:transform .12s;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);';
            const cpInput = document.createElement('input');
            cpInput.type = 'color';
            cpInput.value = _customBgColorVal;
            cpInput.style.cssText = 'position:absolute;inset:-4px;opacity:0.001;width:calc(100%+8px);height:calc(100%+8px);cursor:pointer;border:none;padding:0;margin:0;';
            cpInput.addEventListener('change', () => {
                _customBgColorVal = cpInput.value;
                cpWrap.style.background = cpInput.value;
                selectBgSwatch(cpWrap, cpInput.value);
            });
            cpInput.addEventListener('input', () => {
                _customBgColorVal = cpInput.value;
                cpWrap.style.background = cpInput.value;
                selectBgSwatch(cpWrap, cpInput.value);
            });
            cpWrap.appendChild(cpInput);
            bgColorWrap.appendChild(cpWrap);
        } else {
            const sw = document.createElement('div');
            sw.className = 'ncard-bgsw';
            sw.title = col.label;
            const isDefault = col.value === null;
            sw.style.cssText = 'width:22px;height:22px;border-radius:50%;cursor:pointer;border:2px solid transparent;flex-shrink:0;transition:transform .12s;';
            sw.style.background = isDefault
                ? 'linear-gradient(135deg,#d4a017 50%,#1c1a17 50%)'
                : col.value;
            if (col.value !== null) sw.style.border = '2px solid rgba(0,0,0,0.15)';
            if (_previewState.bgColor === col.value) {
                sw.style.borderColor = '#1c1a17';
                sw.style.transform = 'scale(1.2)';
            }
            sw.addEventListener('click', () => selectBgSwatch(sw, col.value));
            bgColorWrap.appendChild(sw);
        }
    });
    body.appendChild(ctrlRow('배경색', bgColorWrap));

    // 1.6) 배경 사진 (기기 갤러리에서 선택)
    const bgPhotoWrap = document.createElement('div');
    bgPhotoWrap.style.cssText = 'display:flex;align-items:center;gap:8px;flex:1;flex-wrap:wrap;';

    const bgPhotoInput = document.createElement('input');
    bgPhotoInput.type = 'file';
    bgPhotoInput.accept = 'image/*';
    bgPhotoInput.style.display = 'none';

    const bgPhotoBtn = document.createElement('button');
    bgPhotoBtn.type = 'button';
    bgPhotoBtn.className = 'ncard-type-btn';
    bgPhotoBtn.style.fontSize = '11px';
    bgPhotoBtn.textContent = '🖼️ 사진 선택';
    bgPhotoBtn.addEventListener('click', () => bgPhotoInput.click());

    const bgPhotoThumb = document.createElement('img');
    bgPhotoThumb.style.cssText = 'width:26px;height:26px;border-radius:6px;object-fit:cover;display:none;border:1px solid rgba(0,0,0,0.15);flex-shrink:0;';

    const bgPhotoClear = document.createElement('span');
    bgPhotoClear.textContent = '✕ 제거';
    bgPhotoClear.style.cssText = 'font-size:11px;color:#d34848;cursor:pointer;display:none;touch-action:manipulation;';

    bgPhotoInput.addEventListener('change', () => {
        const file = bgPhotoInput.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                _previewState.bgImage = img;
                bgPhotoThumb.src = reader.result;
                bgPhotoThumb.style.display = 'block';
                bgPhotoClear.style.display = 'inline';
                opacitySlider.disabled = false;
                opacityRow.style.opacity = '1';
                doPreview();
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });

    bgPhotoClear.addEventListener('click', () => {
        _previewState.bgImage = null;
        bgPhotoInput.value = '';
        bgPhotoThumb.style.display = 'none';
        bgPhotoClear.style.display = 'none';
        opacitySlider.disabled = true;
        opacityRow.style.opacity = '0.4';
        doPreview();
    });

    bgPhotoWrap.appendChild(bgPhotoBtn);
    bgPhotoWrap.appendChild(bgPhotoThumb);
    bgPhotoWrap.appendChild(bgPhotoClear);
    bgPhotoWrap.appendChild(bgPhotoInput);
    body.appendChild(ctrlRow('배경 사진', bgPhotoWrap));

    // 1.7) 오버레이 투명도 (사진 위에 톤을 깔아서 글씨 가독성 확보)
    const opacityWrap = document.createElement('div');
    opacityWrap.style.cssText = 'display:flex;align-items:center;gap:8px;flex:1;';
    const opacitySlider = document.createElement('input');
    opacitySlider.type = 'range';
    opacitySlider.min = 0; opacitySlider.max = 90; opacitySlider.step = 5;
    opacitySlider.value = _previewState.overlayOpacity;
    opacitySlider.disabled = true;
    opacitySlider.style.flex = '1';
    const opacityVal = document.createElement('span');
    opacityVal.style.cssText = 'font-size:12px;color:rgba(0,0,0,0.55);min-width:32px;text-align:right;';
    opacityVal.textContent = _previewState.overlayOpacity + '%';
    opacitySlider.addEventListener('input', () => {
        _previewState.overlayOpacity = parseInt(opacitySlider.value, 10);
        opacityVal.textContent = opacitySlider.value + '%';
        doPreview();
    });
    opacityWrap.appendChild(opacitySlider);
    opacityWrap.appendChild(opacityVal);
    const opacityRow = ctrlRow('오버레이', opacityWrap);
    opacityRow.style.opacity = '0.4';
    body.appendChild(opacityRow);

    // 수정 모드로 들어온 경우, 저장돼 있던 배경 사진/오버레이 상태 복원
    if (_previewState.bgImage) {
        bgPhotoThumb.src = _previewState.bgImage.src;
        bgPhotoThumb.style.display = 'block';
        bgPhotoClear.style.display = 'inline';
        opacitySlider.disabled = false;
        opacitySlider.value = _previewState.overlayOpacity;
        opacityVal.textContent = _previewState.overlayOpacity + '%';
        opacityRow.style.opacity = '1';
    }

    // 2) 카드 비율
    const ratioWrap = document.createElement('div');
    ratioWrap.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;flex:1;';
    RATIOS.forEach(r => {
        const btn = document.createElement('button');
        btn.className = 'ncard-type-btn' + (r.value === _previewState.ratio ? ' active' : '');
        btn.textContent = r.label;
        btn.style.fontSize = '11px';
        btn.addEventListener('click', () => {
            _previewState.ratio = r.value;
            ratioWrap.querySelectorAll('.ncard-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            doPreview();
        });
        ratioWrap.appendChild(btn);
    });
    body.appendChild(ctrlRow('카드 크기', ratioWrap));

    const roundCornersLabel = document.createElement('label');
    roundCornersLabel.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:12px;color:#1c1a17;';
    const roundCornersInput = document.createElement('input');
    roundCornersInput.type = 'checkbox';
    roundCornersInput.checked = _previewState.roundCorners;
    roundCornersInput.addEventListener('change', () => {
        _previewState.roundCorners = roundCornersInput.checked;
        doPreview();
    });
    roundCornersLabel.append(roundCornersInput, document.createTextNode('둥근 모서리'));
    body.appendChild(ctrlRow('모서리', roundCornersLabel));


    // 3) 글씨 크기
    const fsWrap = document.createElement('div');
    fsWrap.style.cssText = 'display:flex;align-items:center;gap:8px;flex:1;';
    const fsSlider = document.createElement('input');
    fsSlider.type = 'range'; fsSlider.min = 60; fsSlider.max = 300; fsSlider.step = 5;
    fsSlider.value = _previewState.fontSize;
    fsSlider.style.flex = '1';
    const fsVal = document.createElement('span');
    fsVal.style.cssText = 'font-size:12px;color:rgba(0,0,0,0.55);min-width:36px;text-align:right;';
    fsVal.textContent = _previewState.fontSize + '%';
    fsSlider.addEventListener('input', () => {
        _previewState.fontSize = parseInt(fsSlider.value);
        fsVal.textContent = fsSlider.value + '%';
        doPreview();
    });
    fsWrap.appendChild(fsSlider);
    fsWrap.appendChild(fsVal);
    body.appendChild(ctrlRow('글씨 크기', fsWrap));

    // 4) 글자색
    const colorWrap = document.createElement('div');
    colorWrap.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;';
    let _customColorVal = '#ffffff';
    function selectSwatch(targetSw, colorVal) {
        colorWrap.querySelectorAll('.ncard-sw').forEach(s => {
            s.style.borderColor = 'transparent';
            s.style.transform = '';
        });
        targetSw.style.borderColor = '#1c1a17';
        targetSw.style.transform = 'scale(1.2)';
        _previewState.textColor = colorVal;
        doPreview();
    }
    TEXT_COLORS.forEach(col => {
        if (col.value === 'custom') {
            // 커스텀: 진짜 컬러피커 (전체 색상 선택 가능)
            const cpWrap = document.createElement('div');
            cpWrap.className = 'ncard-sw';
            cpWrap.title = '커스텀 색상';
            cpWrap.style.cssText = 'width:24px;height:24px;border-radius:50%;cursor:pointer;border:2px solid transparent;flex-shrink:0;position:relative;overflow:hidden;transition:transform .12s;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);';
            // input을 완전히 덮어서 클릭 시 OS 네이티브 컬러피커가 열리게
            const cpInput = document.createElement('input');
            cpInput.type = 'color';
            cpInput.value = _customColorVal;
            cpInput.style.cssText = 'position:absolute;inset:-4px;opacity:0.001;width:calc(100%+8px);height:calc(100%+8px);cursor:pointer;border:none;padding:0;margin:0;';
            cpInput.addEventListener('change', () => {
                _customColorVal = cpInput.value;
                cpWrap.style.background = cpInput.value;
                selectSwatch(cpWrap, cpInput.value);
            });
            cpInput.addEventListener('input', () => {
                _customColorVal = cpInput.value;
                cpWrap.style.background = cpInput.value;
                selectSwatch(cpWrap, cpInput.value);
            });
            cpWrap.appendChild(cpInput);
            colorWrap.appendChild(cpWrap);
        } else {
            const sw = document.createElement('div');
            sw.className = 'ncard-sw';
            sw.title = col.label;
            const isDefault = col.value === null;
            sw.style.cssText = 'width:22px;height:22px;border-radius:50%;cursor:pointer;border:2px solid transparent;flex-shrink:0;transition:transform .12s;';
            sw.style.background = isDefault
                ? 'linear-gradient(135deg,#d4a017 50%,#1c1a17 50%)'
                : col.value;
            if (_previewState.textColor === col.value) {
                sw.style.borderColor = '#1c1a17';
                sw.style.transform = 'scale(1.2)';
            }
            sw.addEventListener('click', () => selectSwatch(sw, col.value));
            colorWrap.appendChild(sw);
        }
    });
    body.appendChild(ctrlRow('글자색', colorWrap));

    // 4.5) 형광펜 색
    const markWrap = document.createElement('div');
    markWrap.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;';
    let _customMarkColorVal = '#ffe150';
    function selectMarkSwatch(targetSw, colorVal) {
        markWrap.querySelectorAll('.ncard-marksw').forEach(s => {
            s.style.borderColor = 'transparent';
            s.style.transform = '';
        });
        targetSw.style.borderColor = '#1c1a17';
        targetSw.style.transform = 'scale(1.2)';
        _previewState.markColor = colorVal;
        doPreview();
    }
    MARK_COLORS.forEach(col => {
        if (col.value === 'custom') {
            const cpWrap = document.createElement('div');
            cpWrap.className = 'ncard-marksw';
            cpWrap.title = '커스텀 형광펜 색';
            cpWrap.style.cssText = 'width:24px;height:24px;border-radius:50%;cursor:pointer;border:2px solid transparent;flex-shrink:0;position:relative;overflow:hidden;transition:transform .12s;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);';
            const cpInput = document.createElement('input');
            cpInput.type = 'color';
            cpInput.value = _customMarkColorVal;
            cpInput.style.cssText = 'position:absolute;inset:-4px;opacity:0.001;width:calc(100%+8px);height:calc(100%+8px);cursor:pointer;border:none;padding:0;margin:0;';
            cpInput.addEventListener('change', () => {
                _customMarkColorVal = cpInput.value;
                cpWrap.style.background = cpInput.value;
                selectMarkSwatch(cpWrap, cpInput.value);
            });
            cpInput.addEventListener('input', () => {
                _customMarkColorVal = cpInput.value;
                cpWrap.style.background = cpInput.value;
                selectMarkSwatch(cpWrap, cpInput.value);
            });
            cpWrap.appendChild(cpInput);
            markWrap.appendChild(cpWrap);
        } else {
            const sw = document.createElement('div');
            sw.className = 'ncard-marksw';
            sw.title = col.label;
            sw.style.cssText = 'width:22px;height:22px;border-radius:50%;cursor:pointer;border:2px solid transparent;flex-shrink:0;transition:transform .12s;';
            sw.style.background = col.value;
            if (_previewState.markColor === col.value) {
                sw.style.borderColor = '#1c1a17';
                sw.style.transform = 'scale(1.2)';
            }
            sw.addEventListener('click', () => selectMarkSwatch(sw, col.value));
            markWrap.appendChild(sw);
        }
    });
    body.appendChild(ctrlRow('형광펜', markWrap));

    // 푸터
    const foot = document.createElement('div');
    foot.className = 'ncard-popup-foot';
    const btnCancel = document.createElement('button');
    btnCancel.className = 'ncard-btn-clear';
    btnCancel.textContent = '취소';
    btnCancel.addEventListener('click', () => closePreviewPopup());
    const btnGen = document.createElement('button');
    btnGen.className = 'ncard-btn-gen';
    btnGen.textContent = '✅ 카드 생성';
    btnGen.addEventListener('click', async () => {
        closePreviewPopup();
        await runGenerate(mesEl);
    });
    foot.appendChild(btnCancel);
    foot.appendChild(btnGen);

    modal.appendChild(head);
    modal.appendChild(prevWrap);
    modal.appendChild(body);
    modal.appendChild(foot);
    overlay.appendChild(modal);
    popupHost().appendChild(overlay);
    overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) closePreviewPopup(); });

    async function doPreview() {
        const charName = _previewState.charName;
        const fullText = excerptList.map(item => item.text).join(' ') + ' ' + (charName || '');
        await ensureFontReady(_previewState.fontFamily, fullText);
        const mesId = mesEl?.getAttribute('mesid');
        const cardData = {
            speaker: charName, location: '',
            lines: excerptList.map(item => ({ text: item.text })),
        };
        const url = renderCardWarm(cardData, _previewState.theme, charName, mesId,
            _previewState.fontSize, _previewState.ratio, _previewState.textColor, _previewState.bgColor,
            _previewState.bgImage, _previewState.overlayOpacity, _previewState.markColor, _previewState.fontFamily, _previewState.roundCorners);
        document.getElementById('ncard-prev-img').src = url;
    }
    doPreview();
}

// 현재 미리보기/생성 옵션 상태
let _previewState = null;
// 갤러리에서 "수정"으로 들어온 경우, 새로 저장하지 않고 이 id의 카드를 덮어씀
let _editingCardId = null;

async function runGenerate(mesEl) {
    try {
        const c = cfg();
        const state = _previewState || {};
        // 빈 문자열(이름 없음)도 유효한 값으로 취급 — state 자체가 없을 때만 기본 이름 사용
        const charName = (state.charName !== undefined && state.charName !== null)
            ? state.charName
            : getCharacterName();
        const fullText = excerptList.map(item => item.text).join(' ') + ' ' + (charName || '');
        await ensureFontReady(state.fontFamily || 'noto_serif', fullText);
        const mesId = mesEl?.getAttribute('mesid');

        const cardData = {
            speaker: charName,
            location: '',
            lines: excerptList.map(item => ({ text: item.text })),
        };

        const dataUrl = renderCardWarm(
            cardData,
            state.theme || c.theme,
            charName,
            mesId,
            state.fontSize || c.font_size,
            state.ratio || c.ratio || 'landscape',
            state.textColor || null,
            state.bgColor || null,
            state.bgImage || null,
            state.overlayOpacity ?? 50,
            state.markColor || null,
            state.fontFamily || 'noto_serif',
            state.roundCorners ?? c.round_corners
        );

        // 갤러리 저장/수정용 meta (스타일 옵션 전체 포함 — 나중에 수정 시 복원용)
        const metaToSave = {
            timestamp: new Date().toISOString(),
            cardData,
            style: {
                theme: state.theme || c.theme,
                fontSize: state.fontSize || c.font_size,
                markColor: state.markColor || null,
                fontFamily: state.fontFamily || 'noto_serif',
                roundCorners: (state.roundCorners ?? c.round_corners) === true,
                ratio: state.ratio || c.ratio || 'landscape',
                textColor: state.textColor || null,
                bgColor: state.bgColor || null,
                overlayOpacity: state.overlayOpacity ?? 50,
                bgImageDataUrl: state.bgImage ? state.bgImage.src : null,
            },
        };

        let savedId;
        if (_editingCardId) {
            await updateGalleryItem(_editingCardId, dataUrl, metaToSave, charName);
            savedId = _editingCardId;
            _editingCardId = null;
        } else {
            savedId = await saveToGallery(charName, dataUrl, metaToSave);
        }

        // 초기화
        excerptList = [];
        _lastMesEl = null;
        _previewState = null;

        // 생성 완료 팝업
        openResultPopup(dataUrl, savedId);

        toastr.success('📜 카드 생성 완료!', '', { timeOut: 1500 });
    } catch (e) {
        console.error('[NarrativeCard] 오류:', e);
        toastr.error(e.message || '카드 생성 실패', '', { timeOut: 5000 });
    }
}

function openResultPopup(dataUrl, savedId) {
    const overlay = document.createElement('div');
    overlay.className = 'ncard-popup-overlay';
    overlay.style.cssText = 'position:fixed!important;inset:0!important;background:transparent!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;transform:none!important;';

    const modal = document.createElement('div');
    modal.className = 'ncard-popup';
    modal.style.cssText = 'position:relative!important;margin:auto!important;width:min(92vw,460px)!important;';

    const head = document.createElement('div');
    head.className = 'ncard-popup-head';
    head.innerHTML = '<div class="ncard-popup-title">📜 카드 생성 완료</div>';
    const hClose = document.createElement('span');
    hClose.className = 'ncard-popup-close';
    hClose.innerHTML = '&times;';
    hClose.addEventListener('click', () => overlay.remove());
    head.appendChild(hClose);

    const imgWrap = document.createElement('div');
    imgWrap.style.cssText = 'display:flex;justify-content:center;padding:14px;background:#f2f2f2;';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.style.cssText = 'max-width:100%;max-height:300px;border-radius:0;object-fit:contain;';
    imgWrap.appendChild(img);

    const foot = document.createElement('div');
    foot.className = 'ncard-popup-foot';

    const btnDel = document.createElement('button');
    btnDel.className = 'ncard-btn-clear';
    btnDel.style.color = '#d34848';
    btnDel.textContent = '🗑️ 삭제';
    btnDel.addEventListener('click', async () => {
        // 확인창 없이 바로 삭제
        await deleteCard(savedId);
        overlay.remove();
    });

    const btnDl = document.createElement('button');
    btnDl.className = 'ncard-btn-gen';
    btnDl.textContent = '💾 이미지 저장';
    btnDl.addEventListener('click', () => {
        downloadCardImage(dataUrl, 'narrative_card_' + Date.now() + '.png');
    });

    foot.appendChild(btnDel);
    foot.appendChild(btnDl);
    modal.appendChild(head);
    modal.appendChild(imgWrap);
    modal.appendChild(foot);
    overlay.appendChild(modal);
    popupHost().appendChild(overlay);
    overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) overlay.remove(); });
}

// ── 캐릭터 이름 ──────────────────────────────────────────
function getCharacterName() {
    try {
        const ctx = getContext();
        if (ctx.characters && ctx.characterId !== undefined) {
            return ctx.characters[ctx.characterId]?.name || '';
        }
    } catch (_) {}
    return '';
}

// ── 계절/테마 장식 그리기 ───────────────────────────────
function seededRandom(seed) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

function drawDecoration(ctx, W, H, theme) {
    if (drawGlassCherryDecoration(ctx, W, H, theme)) return;
    if (!theme.deco || theme.deco === 'none') return;
    if (drawMoonlightButterfly(ctx, W, H, theme)) return;
    if (drawStorybookDecoration(ctx, W, H, theme)) return;
    const rand = seededRandom(42);
    ctx.save();

    if (theme.deco === 'petals') {
        for (let i = 0; i < 14; i++) {
            const x = rand() * W;
            const y = rand() * H * 0.35 + (rand() > 0.5 ? H * 0.65 : 0);
            const r = 4 + rand() * 5;
            const rot = rand() * Math.PI * 2;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.fillStyle = theme.accent;
            ctx.globalAlpha = 0.18 + rand() * 0.15;
            ctx.beginPath();
            ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    } else if (theme.deco === 'waves') {
        ctx.globalAlpha = 0.15;
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.5;
        for (let row = 0; row < 3; row++) {
            const baseY = H - 40 - row * 14;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 8) {
                const y = baseY + Math.sin((x / 40) + row) * 4;
                if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.globalAlpha = 0.08;
        for (let row = 0; row < 2; row++) {
            const baseY = 30 + row * 12;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 8) {
                const y = baseY + Math.sin((x / 35) + row + 1) * 3;
                if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    } else if (theme.deco === 'leaves') {
        for (let i = 0; i < 10; i++) {
            const x = rand() * W;
            const y = rand() * H * 0.3 + (rand() > 0.5 ? H * 0.7 : 0);
            const r = 5 + rand() * 6;
            const rot = rand() * Math.PI * 2;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.fillStyle = theme.accent;
            ctx.globalAlpha = 0.16 + rand() * 0.14;
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(r * 0.8, 0, 0, r);
            ctx.quadraticCurveTo(-r * 0.8, 0, 0, -r);
            ctx.fill();
            ctx.restore();
        }
    } else if (theme.deco === 'snow') {
        for (let i = 0; i < 26; i++) {
            const x = rand() * W;
            const y = rand() * H;
            const r = 1 + rand() * 2.2;
            ctx.fillStyle = theme.accent;
            ctx.globalAlpha = 0.2 + rand() * 0.25;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (theme.deco === 'stars') {
        // 별: 미드나잇 퍼플 테마
        for (let i = 0; i < 30; i++) {
            const x = rand() * W;
            const y = rand() * H;
            const r = 0.8 + rand() * 1.8;
            ctx.fillStyle = theme.accent || '#fff';
            ctx.globalAlpha = 0.15 + rand() * 0.3;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

    } else if (theme.deco === 'classic_literature') {
        // ── 고전 문학: 장식을 걷어낸 따뜻한 아이보리 책장 ──
        const paper = ctx.createLinearGradient(0, 0, W, H);
        paper.addColorStop(0, '#faf7f1');
        paper.addColorStop(1, '#f1eadf');
        ctx.globalAlpha = 1;
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, W, H);

        for (let i = 0; i < 48; i++) {
            ctx.globalAlpha = 0.018 + rand() * 0.018;
            ctx.fillStyle = '#635543';
            ctx.beginPath();
            ctx.arc(rand() * W, rand() * H, 0.35 + rand() * 0.55, 0, Math.PI * 2);
            ctx.fill();
        }

        const outer = Math.round(Math.min(W, H) * 0.038);
        ctx.globalAlpha = 0.48;
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(outer, outer, W - outer * 2, H - outer * 2);

    } else if (theme.deco === 'youth_diary') {
        // ── 청춘 다이어리: 여백 많은 하늘색 모눈 메모 ──
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#f5f9fc';
        ctx.fillRect(0, 0, W, H);
        const grid = Math.max(18, Math.round(Math.min(W, H) * 0.038));
        ctx.strokeStyle = theme.line;
        ctx.lineWidth = 0.65;
        ctx.globalAlpha = 0.46;
        for (let x = grid; x < W; x += grid) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = grid; y < H; y += grid) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(32, H); ctx.stroke();

        for (let y = 44; y < H - 28; y += Math.max(52, Math.round(H * 0.105))) {
            ctx.globalAlpha = 0.42;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(15, y, 4.8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(91,126,153,0.22)';
            ctx.stroke();
        }

        ctx.save();
        ctx.translate(W * 0.82, 22);
        ctx.rotate(0.10);
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = '#a9c6dc';
        ctx.fillRect(-31, -7, 62, 14);
        ctx.restore();

    } else if (theme.deco === 'kitsch_romance') {
        // ── 키치 로맨스: 연분홍 엽서 + 아주 작은 포인트 ──
        const pink = ctx.createLinearGradient(0, 0, W, H);
        pink.addColorStop(0, '#fff4f7');
        pink.addColorStop(1, '#f8e1e9');
        ctx.globalAlpha = 1;
        ctx.fillStyle = pink;
        ctx.fillRect(0, 0, W, H);

        const drawRoundedFrame = (x, y, w, h, r) => {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h - r);
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            ctx.lineTo(x + r, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.closePath();
        };
        const margin = Math.round(Math.min(W, H) * 0.034);
        ctx.globalAlpha = 0.58;
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.25;
        drawRoundedFrame(margin, margin, W - margin * 2, H - margin * 2, 15);
        ctx.stroke();

        ctx.globalAlpha = 0.52;
        ctx.fillStyle = theme.accent2;
        ctx.font = `${Math.max(15, Math.round(W * 0.026))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', W - margin - 17, margin + 20);
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = theme.accent;
        ctx.font = `${Math.max(12, Math.round(W * 0.020))}px sans-serif`;
        ctx.fillText('✦', margin + 18, H - margin - 17);

    } else if (theme.deco === 'bubblegum') {
        // ── 버블검: 부드러운 파스텔 핑크 그라디언트 + 물방울 + 별 반짝이 ──
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#fae5ed');
        grd.addColorStop(0.5, '#f3cfdd');
        grd.addColorStop(1, '#fbeaf1');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // 물방울 도트
        const dots = [
            { c: '#fff', r: 14, x: 0.08, y: 0.10, a: 0.18 }, { c: '#fff', r: 8,  x: 0.18, y: 0.22, a: 0.13 },
            { c: '#f4e4bd', r: 10, x: 0.88, y: 0.08, a: 0.17 }, { c: '#fff', r: 6,  x: 0.95, y: 0.20, a: 0.13 },
            { c: '#f4e4bd', r: 18, x: 0.04, y: 0.85, a: 0.11 }, { c: '#fff', r: 9,  x: 0.15, y: 0.92, a: 0.16 },
            { c: '#f4e4bd', r: 12, x: 0.90, y: 0.88, a: 0.14 }, { c: '#fff', r: 7,  x: 0.78, y: 0.95, a: 0.12 },
            { c: '#fff', r: 5,  x: 0.50, y: 0.06, a: 0.12 }, { c: '#f4e4bd', r: 7,  x: 0.60, y: 0.94, a: 0.14 },
            { c: '#fff', r: 11, x: 0.35, y: 0.05, a: 0.10 }, { c: '#f4e4bd', r: 5,  x: 0.72, y: 0.07, a: 0.15 },
        ];
        dots.forEach(d => {
            ctx.globalAlpha = d.a;
            ctx.fillStyle = d.c;
            ctx.beginPath();
            ctx.arc(d.x * W, d.y * H, d.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 별 반짝이
        const sparkles = [[0.12,0.18],[0.85,0.14],[0.05,0.75],[0.92,0.82],[0.45,0.08],[0.58,0.92]];
        sparkles.forEach(([sx, sy]) => {
            ctx.globalAlpha = 0.34;
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${Math.round(W * 0.025)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✦', sx * W, sy * H);
        });

        // 상단 흰 물결 장식
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        for (let x = 0; x <= W; x += 4) {
            const wy = 18 + Math.sin(x / 18) * 6;
            if (x === 0) ctx.moveTo(x, 0); else ctx.lineTo(x, wy);
        }
        ctx.lineTo(W, 0);
        ctx.closePath();
        ctx.fill();

    } else if (theme.deco === 'galaxy') {
        // ── 갤럭시: 딥 스페이스 방사형 그라디언트 + 성운 + 별 ──
        const grd = ctx.createRadialGradient(W * 0.35, H * 0.35, 0, W * 0.5, H * 0.5, W * 0.75);
        grd.addColorStop(0, '#2d005a');
        grd.addColorStop(0.4, '#14003a');
        grd.addColorStop(0.8, '#0a0015');
        grd.addColorStop(1, '#030008');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // 작은 별
        for (let i = 0; i < 70; i++) {
            const x = rand() * W, y = rand() * H, r = 0.5 + rand() * 1.5;
            ctx.globalAlpha = 0.2 + rand() * 0.6;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // 성운 광채
        [
            { x: 0.25, y: 0.30, c: '#c78fff', r: W * 0.22, a: 0.12 },
            { x: 0.75, y: 0.65, c: '#7fffd4', r: W * 0.18, a: 0.09 },
            { x: 0.50, y: 0.50, c: '#ff88cc', r: W * 0.14, a: 0.07 },
        ].forEach(n => {
            const ng = ctx.createRadialGradient(n.x * W, n.y * H, 0, n.x * W, n.y * H, n.r);
            ng.addColorStop(0, n.c);
            ng.addColorStop(1, 'transparent');
            ctx.globalAlpha = n.a;
            ctx.fillStyle = ng;
            ctx.beginPath();
            ctx.arc(n.x * W, n.y * H, n.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 큰 별 반짝이
        [[0.10,0.10],[0.90,0.15],[0.05,0.88],[0.88,0.85],[0.50,0.05]].forEach(([sx, sy]) => {
            ctx.globalAlpha = 0.7;
            ctx.fillStyle = '#fff';
            ctx.font = `${Math.round(W * 0.028)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✦', sx * W, sy * H);
        });

    } else if (theme.deco === 'cottagecore') {
        // ── 코티지코어: 크림 그라디언트 + 작은 꽃 + 잎사귀 + 테두리 ──
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#f7f0e3');
        grd.addColorStop(1, '#ede0c8');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // 꽃 그리기 헬퍼
        const drawFlower = (fx, fy, r, petC, cenC, alpha) => {
            ctx.globalAlpha = alpha;
            for (let p = 0; p < 5; p++) {
                const a = (p / 5) * Math.PI * 2;
                ctx.fillStyle = petC;
                ctx.beginPath();
                ctx.ellipse(fx + Math.cos(a) * r * 0.85, fy + Math.sin(a) * r * 0.85, r * 0.55, r * 0.35, a, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = cenC;
            ctx.beginPath();
            ctx.arc(fx, fy, r * 0.38, 0, Math.PI * 2);
            ctx.fill();
        };

        const flowers = [
            { x: 0.06, y: 0.08, r: 9,  p: '#e8a0b8', c: '#f5d070' },
            { x: 0.15, y: 0.05, r: 6,  p: '#b8d8a0', c: '#f5d070' },
            { x: 0.90, y: 0.07, r: 8,  p: '#f0c0a0', c: '#f5d070' },
            { x: 0.82, y: 0.12, r: 5,  p: '#e8a0b8', c: '#fff'    },
            { x: 0.05, y: 0.88, r: 7,  p: '#b8d8a0', c: '#f5d070' },
            { x: 0.14, y: 0.94, r: 5,  p: '#f0c0a0', c: '#fff'    },
            { x: 0.88, y: 0.90, r: 9,  p: '#e8a0b8', c: '#f5d070' },
            { x: 0.78, y: 0.95, r: 5,  p: '#b8d8a0', c: '#f5d070' },
            { x: 0.50, y: 0.04, r: 6,  p: '#f0c0a0', c: '#f5d070' },
            { x: 0.42, y: 0.96, r: 7,  p: '#e8a0b8', c: '#fff'    },
        ];
        flowers.forEach(f => drawFlower(f.x * W, f.y * H, f.r, f.p, f.c, 0.55 + rand() * 0.2));

        // 잎사귀
        [[0.10,0.07],[0.87,0.10],[0.08,0.91],[0.85,0.93]].forEach(([lx, ly]) => {
            ctx.globalAlpha = 0.25;
            ctx.fillStyle = '#7ab87a';
            ctx.save();
            ctx.translate(lx * W, ly * H);
            ctx.rotate(rand() * Math.PI);
            ctx.beginPath();
            ctx.moveTo(0, -8);
            ctx.quadraticCurveTo(6, 0, 0, 8);
            ctx.quadraticCurveTo(-6, 0, 0, -8);
            ctx.fill();
            ctx.restore();
        });

        // 얇은 테두리 장식선
        ctx.globalAlpha = 0.12;
        ctx.strokeStyle = '#c9935a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(12, 12, W - 24, H - 24);

    } else if (theme.deco === 'meadow') {
        // ── 풀밭: 연초록 그라디언트 + 하단 풀잎 실루엣 ──
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#e8f5d0');
        grd.addColorStop(1, '#c0e890');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
        // 풀잎 레이어 1
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#4a9a20';
        ctx.beginPath();
        for (let x = 0; x <= W; x += 4) {
            const gy = H - 48 + Math.sin(x / 22) * 14 + Math.sin(x / 9) * 6;
            if (x === 0) ctx.moveTo(x, gy); else ctx.lineTo(x, gy);
        }
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        // 풀잎 레이어 2
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = '#6abf30';
        ctx.beginPath();
        for (let x = 0; x <= W; x += 4) {
            const gy = H - 30 + Math.sin(x / 18 + 1) * 10 + Math.sin(x / 7 + 2) * 5;
            if (x === 0) ctx.moveTo(x, gy); else ctx.lineTo(x, gy);
        }
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        // 작은 꽃 점
        [[0.12,0.88],[0.28,0.92],[0.55,0.87],[0.72,0.91],[0.88,0.89],[0.42,0.94]].forEach(([fx, fy]) => {
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = '#ffe0f0';
            ctx.beginPath();
            ctx.arc(fx * W, fy * H, 3 + rand() * 2, 0, Math.PI * 2);
            ctx.fill();
        });

    } else if (theme.deco === 'ocean') {
        // ── 파도: 딥 네이비 그라디언트 + 파도 레이어 ──
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#081828');
        grd.addColorStop(1, '#0d3050');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
        // 파도 레이어
        [
            { yBase: H * 0.78, amp: 10, freq: 55, color: '#1a5a90', alpha: 0.45 },
            { yBase: H * 0.84, amp:  7, freq: 42, color: '#2278b8', alpha: 0.40 },
            { yBase: H * 0.90, amp:  5, freq: 30, color: '#3090d0', alpha: 0.35 },
        ].forEach(wl => {
            ctx.globalAlpha = wl.alpha;
            ctx.fillStyle = wl.color;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 4) {
                const wy = wl.yBase + Math.sin(x / wl.freq) * wl.amp + Math.sin(x / (wl.freq * 0.6) + 1) * (wl.amp * 0.4);
                if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
            }
            ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        });
        // 상단 잔물결
        ctx.globalAlpha = 0.1;
        ctx.strokeStyle = '#80d0f0';
        ctx.lineWidth = 1;
        for (let row = 0; row < 3; row++) {
            const baseY = 28 + row * 14;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 6) {
                const wy = baseY + Math.sin(x / 38 + row) * 3;
                if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
            }
            ctx.stroke();
        }

    } else if (theme.deco === 'aurora') {
        // ── 오로라: 딥 다크 + 녹/보라 글로우 + 별 ──
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#040a10');
        grd.addColorStop(1, '#08141c');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
        // 오로라 글로우
        [
            { x: 0.25, y: 0.28, rx: W * 0.45, ry: H * 0.18, c: '#00ff88', a: 0.07 },
            { x: 0.65, y: 0.22, rx: W * 0.40, ry: H * 0.15, c: '#8844ff', a: 0.08 },
            { x: 0.45, y: 0.35, rx: W * 0.35, ry: H * 0.12, c: '#00ddff', a: 0.06 },
            { x: 0.15, y: 0.40, rx: W * 0.30, ry: H * 0.10, c: '#44ff88', a: 0.05 },
            { x: 0.80, y: 0.38, rx: W * 0.28, ry: H * 0.10, c: '#aa66ff', a: 0.06 },
        ].forEach(g => {
            const maxR = Math.max(g.rx, g.ry);
            const ng = ctx.createRadialGradient(g.x * W, g.y * H, 0, g.x * W, g.y * H, maxR);
            ng.addColorStop(0, g.c);
            ng.addColorStop(1, 'transparent');
            ctx.globalAlpha = g.a;
            ctx.fillStyle = ng;
            ctx.save();
            ctx.translate(g.x * W, g.y * H);
            ctx.scale(g.rx / maxR, g.ry / maxR);
            ctx.beginPath();
            ctx.arc(0, 0, maxR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        // 별
        for (let i = 0; i < 50; i++) {
            const x = rand() * W, y = rand() * H * 0.7, r = 0.5 + rand() * 1.5;
            ctx.globalAlpha = 0.15 + rand() * 0.45;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

    } else if (theme.deco === 'polaroid') {
        // ── 폴라로이드: 크림 외부 + 흰 사진 영역 ──
        ctx.fillStyle = '#ede8df';
        ctx.fillRect(0, 0, W, H);
        const padH = Math.round(W * 0.045);
        const captionH = Math.round(H * 0.14);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(padH, padH, W - padH * 2, H - padH * 2 - captionH);
        // 사진 영역 상단/좌측 미세 그림자
        ctx.globalAlpha = 0.06;
        ctx.fillStyle = '#000000';
        ctx.fillRect(padH, padH, W - padH * 2, 3);
        ctx.fillRect(padH, padH, 3, H - padH * 2 - captionH);

    } else if (theme.deco === 'newspaper') {
        // ── 신문: 크림 배경 + 마스트헤드 ──
        ctx.fillStyle = '#f5f2e8';
        ctx.fillRect(0, 0, W, H);
        const mastH = Math.round(H * 0.18);
        const padX = Math.round(W * 0.07);
        // 마스트헤드 배경
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = '#c8c0a0';
        ctx.fillRect(0, 0, W, mastH);
        // 상단 굵은 선
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, W, Math.round(H * 0.012));
        // 마스트헤드 하단 이중선
        const lineY = mastH - Math.round(H * 0.012);
        ctx.fillRect(0, lineY, W, Math.round(H * 0.006));
        ctx.globalAlpha = 0.4;
        ctx.fillRect(0, lineY + Math.round(H * 0.009), W, Math.round(H * 0.003));
        // 제목 텍스트
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#111111';
        ctx.font = `bold ${Math.round(H * 0.065)}px "Times New Roman", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('THE NARRATIVE', W / 2, mastH * 0.52);
        ctx.font = `${Math.round(H * 0.022)}px "Times New Roman", serif`;
        ctx.globalAlpha = 0.6;
        ctx.fillText('SPECIAL EDITION', W / 2, mastH * 0.82);
        // 본문 위 구분선
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#111111';
        ctx.fillRect(padX, mastH + Math.round(H * 0.04), W - padX * 2, 1);
        // 하단 구분선
        ctx.globalAlpha = 0.2;
        ctx.fillRect(padX, H - Math.round(H * 0.1), W - padX * 2, 1);

    } else if (theme.deco === 'hairline') {
        // ── 아이보리 세리프 / 딥 네이비: 상단 좌측 얇은 헤어라인 ──
        ctx.strokeStyle = theme.line;
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
        const m = Math.round(W * 0.085);
        ctx.beginPath();
        ctx.moveTo(m, 44);
        ctx.lineTo(m + 36, 44);
        ctx.stroke();

    } else if (theme.deco === 'corner') {
        // ── 그라파이트: 미니멀 코너 브라켓 ──
        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.2;
        const m = 22, s = 18;
        ctx.beginPath(); ctx.moveTo(m, m + s); ctx.lineTo(m, m); ctx.lineTo(m + s, m); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W - m, H - m - s); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m - s, H - m); ctx.stroke();

    } else if (theme.deco === 'frame') {
        // ── 본 골드: 뮤지엄 라벨 스타일 얇은 프레임 ──
        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1;
        ctx.strokeRect(16, 16, W - 32, H - 32);

    } else if (theme.deco === 'clouds_pretty') {
        // ── 구름팝: 또렷한 흰 구름 (코너 배치) ──
        const drawCloud = (cx, cy, s, alpha) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = theme.accent2 || '#ffffff';
            [[-0.5, 0, 0.5], [0, -0.25, 0.6], [0.55, 0, 0.5], [0.15, 0.15, 0.55], [-0.15, 0.15, 0.5]].forEach(([dx, dy, r]) => {
                ctx.beginPath();
                ctx.arc(cx + dx * s, cy + dy * s, r * s * 0.5, 0, Math.PI * 2);
                ctx.fill();
            });
        };
        drawCloud(W * 0.14, H * 0.11, 40, 0.85);
        drawCloud(W * 0.85, H * 0.90, 46, 0.75);
        drawCloud(W * 0.90, H * 0.12, 26, 0.6);
        drawCloud(W * 0.08, H * 0.88, 22, 0.55);

    } else if (theme.deco === 'bubbles_big') {
        // ── 레몬소다: 크고 또렷한 탄산 기포 ──
        const sizes = [7, 10, 14, 6, 9, 12, 5, 8, 11, 6, 15, 7, 9, 13, 6, 10];
        for (let i = 0; i < sizes.length; i++) {
            const x = rand() * W, y = rand() * H, r = sizes[i];
            ctx.globalAlpha = 0.22 + rand() * 0.22;
            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = theme.accent;
            ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.18, 0, Math.PI * 2); ctx.fill();
        }

    } else if (theme.deco === 'house') {
        // ── 호그와트 기숙사: 이중 컬러 밴드 라인 + 코너 문장(紋章) 다이아몬드 ──
        ctx.save();
        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(W, 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, H - 8); ctx.lineTo(W, H - 8); ctx.stroke();

        ctx.strokeStyle = theme.accent2 || theme.accent;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(14, 16); ctx.lineTo(W - 14, 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14, H - 16); ctx.lineTo(W - 14, H - 16); ctx.stroke();

        const drawDiamond = (x, y, s) => {
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = theme.accent;
            ctx.beginPath();
            ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = theme.accent2 || theme.accent;
            ctx.beginPath();
            ctx.arc(x, y, s * 0.35, 0, Math.PI * 2);
            ctx.fill();
        };
        drawDiamond(30, 30, 7);
        drawDiamond(W - 30, 30, 7);
        drawDiamond(30, H - 30, 7);
        drawDiamond(W - 30, H - 30, 7);
        ctx.restore();

    } else if (theme.deco === 'ironman_lab') {
        // ── 아이언맨: 화이트 티타늄 연구실 + 가장자리 회로 + 아크 리액터 ──
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#f8fafb');
        grd.addColorStop(0.52, '#edf2f4');
        grd.addColorStop(1, '#d9e0e4');
        ctx.globalAlpha = 1;
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // 티타늄 패널 — 본문을 침범하지 않도록 모서리에만 배치
        ctx.fillStyle = '#eef2f4';
        ctx.strokeStyle = theme.accent2;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(W * 0.39, 0); ctx.lineTo(W * 0.31, H * 0.11); ctx.lineTo(0, H * 0.18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#cbd3d8';
        ctx.beginPath();
        ctx.moveTo(W, H); ctx.lineTo(W * 0.72, H); ctx.lineTo(W * 0.79, H * 0.88); ctx.lineTo(W, H * 0.81);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // 골드 헤어라인
        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = theme.accent2;
        ctx.lineWidth = 1;
        [
            [[W * 0.045, H * 0.25], [W * 0.28, H * 0.25], [W * 0.34, H * 0.18]],
            [[W * 0.65, H * 0.06], [W * 0.74, H * 0.18], [W * 0.95, H * 0.18]],
            [[W * 0.05, H * 0.82], [W * 0.22, H * 0.82], [W * 0.28, H * 0.90]],
        ].forEach(points => {
            ctx.beginPath();
            points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
            ctx.stroke();
        });

        // 가장자리 회로 패턴
        ctx.strokeStyle = theme.accent;
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            const yy = H * (0.06 + i * 0.03);
            ctx.beginPath();
            ctx.moveTo(W * 0.58, yy);
            ctx.lineTo(W * 0.64, yy);
            ctx.lineTo(W * 0.67, yy + H * 0.03);
            ctx.lineTo(W * (0.73 + i * 0.035), yy + H * 0.03);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(W * (0.73 + i * 0.035), yy + H * 0.03, 2, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = 0; i < 3; i++) {
            const yy = H * (0.82 + i * 0.035);
            ctx.beginPath();
            ctx.moveTo(W * 0.05, yy);
            ctx.lineTo(W * 0.13, yy);
            ctx.lineTo(W * 0.16, yy - H * 0.025);
            ctx.lineTo(W * (0.21 + i * 0.025), yy - H * 0.025);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(W * (0.21 + i * 0.025), yy - H * 0.025, 2, 0, Math.PI * 2); ctx.fill();
        }

        // 아크 리액터 — 우측 하단 워터마크
        const rcx = W * 0.875, rcy = H * 0.79, rr = Math.min(W, H) * 0.085;
        const rg = ctx.createRadialGradient(rcx, rcy, 0, rcx, rcy, rr * 1.55);
        rg.addColorStop(0, 'rgba(80,220,236,0.20)');
        rg.addColorStop(0.45, 'rgba(80,220,236,0.08)');
        rg.addColorStop(1, 'rgba(80,220,236,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(rcx, rcy, rr * 1.55, 0, Math.PI * 2); ctx.fill();
        [1, 0.72, 0.43].forEach((m, i) => {
            ctx.globalAlpha = i === 2 ? 0.72 : 0.46;
            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = i === 2 ? 1.6 : 1;
            ctx.beginPath(); ctx.arc(rcx, rcy, rr * m, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.globalAlpha = 0.5;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
            ctx.beginPath();
            ctx.moveTo(rcx + Math.cos(a) * rr * 0.48, rcy + Math.sin(a) * rr * 0.48);
            ctx.lineTo(rcx + Math.cos(a) * rr * 0.88, rcy + Math.sin(a) * rr * 0.88);
            ctx.stroke();
        }
        ctx.globalAlpha = 0.62;
        ctx.beginPath();
        ctx.moveTo(rcx, rcy - rr * 0.32);
        ctx.lineTo(rcx + rr * 0.29, rcy + rr * 0.25);
        ctx.lineTo(rcx - rr * 0.29, rcy + rr * 0.25);
        ctx.closePath(); ctx.stroke();

        // 작은 시스템 라벨 — 중앙 장식/형광펜 없음
        const labelSize = Math.max(8, Math.round(Math.min(W, H) * 0.018));
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#283239';
        ctx.font = `700 ${labelSize}px Arial, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('STARK LAB / 07', W * 0.065, H * 0.10);
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.8;
        ctx.font = `700 ${Math.max(7, labelSize - 2)}px Arial, sans-serif`;
        ctx.fillText('CLEAN ENERGY SYSTEM · ONLINE', W * 0.065, H * 0.145);

    } else if (theme.deco === 'strange_manuscript') {
        // ── 닥터 스트레인지: 양피지 고문서 + 가죽 모서리 + 생텀 문양 ──
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#f1e8d4');
        grd.addColorStop(0.5, '#e8dcc2');
        grd.addColorStop(1, '#d8c7a7');
        ctx.globalAlpha = 1;
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // 종이 결 — 낮은 불투명도의 점만 사용해 가독성 유지
        ctx.fillStyle = '#5a4125';
        for (let i = 0; i < 180; i++) {
            ctx.globalAlpha = 0.025 + rand() * 0.04;
            const x = rand() * W, y = rand() * H;
            ctx.beginPath(); ctx.arc(x, y, 0.4 + rand() * 0.7, 0, Math.PI * 2); ctx.fill();
        }

        // 와인색 가죽 모서리
        ctx.globalAlpha = 1;
        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(W * 0.17, 0); ctx.lineTo(0, H * 0.22); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(W, H); ctx.lineTo(W * 0.83, H); ctx.lineTo(W, H * 0.78); ctx.closePath(); ctx.fill();

        // 고문서 이중 프레임
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = 0.58;
        ctx.lineWidth = 1;
        ctx.strokeRect(15, 15, W - 30, H - 30);
        ctx.globalAlpha = 0.30;
        ctx.strokeRect(21, 21, W - 42, H - 42);

        // 상단 문헌 표기
        const labelSize = Math.max(8, Math.round(Math.min(W, H) * 0.018));
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#4a2d1f';
        ctx.font = `700 ${labelSize}px Georgia, serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('THE SANCTUM MANUSCRIPT', W * 0.19, H * 0.105);
        ctx.fillStyle = '#8a4c39';
        ctx.globalAlpha = 0.76;
        ctx.font = `700 ${Math.max(7, labelSize - 2)}px Georgia, serif`;
        ctx.fillText('VOLUME III · MYSTIC RECORD', W * 0.19, H * 0.15);
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = 0.42;
        ctx.beginPath(); ctx.moveTo(W * 0.19, H * 0.17); ctx.lineTo(W * 0.48, H * 0.17); ctx.stroke();

        // 아가모토의 눈을 연상시키는 상단 우측 봉인
        const ex = W * 0.855, ey = H * 0.12, es = Math.min(W, H) * 0.05;
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ex - es, ey); ctx.lineTo(ex, ey - es * 0.52); ctx.lineTo(ex + es, ey); ctx.lineTo(ex, ey + es * 0.52); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex, ey, es * 0.42, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = theme.accent2;
        ctx.beginPath(); ctx.arc(ex, ey, es * 0.13, 0, Math.PI * 2); ctx.fill();

        // 우측 하단 작은 마법진 — 본문 중앙을 침범하지 않음
        const mcx = W * 0.875, mcy = H * 0.81, mr = Math.min(W, H) * 0.082;
        ctx.strokeStyle = theme.accent2;
        [1, 0.79, 0.53, 0.27].forEach((m, i) => {
            ctx.globalAlpha = i % 2 ? 0.28 : 0.48;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(mcx, mcy, mr * m, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.globalAlpha = 0.36;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
            ctx.beginPath();
            ctx.moveTo(mcx + Math.cos(a) * mr * 0.55, mcy + Math.sin(a) * mr * 0.55);
            ctx.lineTo(mcx + Math.cos(a) * mr, mcy + Math.sin(a) * mr);
            ctx.stroke();
        }
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#7c482f';
        ctx.font = `700 ${Math.max(8, labelSize)}px Georgia, serif`;
        ctx.fillText('III', W * 0.055, H * 0.92);

    } else if (theme.deco === 'spiderman_night') {
        // ── 스파이더맨: 퀸즈 심야 하늘 + 시티 실루엣 + 코너 거미줄 ──
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#061323');
        grd.addColorStop(0.55, '#0a2035');
        grd.addColorStop(1, '#153a5c');
        ctx.globalAlpha = 1;
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // 지평선의 은은한 붉은 야광
        const dusk = ctx.createRadialGradient(W * 0.48, H * 1.05, 0, W * 0.48, H * 1.05, W * 0.72);
        dusk.addColorStop(0, 'rgba(207,66,84,0.16)');
        dusk.addColorStop(0.55, 'rgba(207,66,84,0.05)');
        dusk.addColorStop(1, 'rgba(207,66,84,0)');
        ctx.fillStyle = dusk;
        ctx.fillRect(0, 0, W, H);

        // 초승달
        const moonX = W * 0.88, moonY = H * 0.12, moonR = Math.min(W, H) * 0.047;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#edf3f4';
        ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#071526';
        ctx.beginPath(); ctx.arc(moonX + moonR * 0.38, moonY - moonR * 0.12, moonR * 0.92, 0, Math.PI * 2); ctx.fill();

        // 별
        ctx.fillStyle = '#d7e7ef';
        for (let i = 0; i < 38; i++) {
            ctx.globalAlpha = 0.35 + rand() * 0.5;
            const x = W * 0.06 + rand() * W * 0.88;
            const y = H * 0.05 + rand() * H * 0.37;
            const r = 0.5 + rand() * 1.1;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }

        // 거미줄 — 좌상단/우하단 코너에만 제한
        const drawWeb = (ox, oy, sx, sy, radius) => {
            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.62;
            for (let deg = 0; deg <= 90; deg += 18) {
                const a = deg * Math.PI / 180;
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.lineTo(ox + sx * Math.cos(a) * radius, oy + sy * Math.sin(a) * radius);
                ctx.stroke();
            }
            [0.23, 0.45, 0.69, 0.94].forEach(m => {
                ctx.globalAlpha = 0.48;
                ctx.beginPath();
                for (let deg = 0; deg <= 90; deg += 5) {
                    const a = deg * Math.PI / 180;
                    const x = ox + sx * Math.cos(a) * radius * m;
                    const y = oy + sy * Math.sin(a) * radius * m;
                    deg === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                }
                ctx.stroke();
            });
        };
        drawWeb(0, 0, 1, 1, Math.min(W, H) * 0.24);
        drawWeb(W, H, -1, -1, Math.min(W, H) * 0.22);

        // 뉴욕 스카이라인 — 하단에만 배치
        const baseY = H * 0.79;
        const buildingCount = 12;
        let bx = 0;
        ctx.globalAlpha = 0.96;
        for (let i = 0; i < buildingCount; i++) {
            const bw = W / buildingCount + (rand() - 0.5) * W * 0.025;
            const bh = H * (0.10 + rand() * 0.15);
            const by = H - bh;
            ctx.fillStyle = i % 3 === 0 ? '#081220' : (i % 3 === 1 ? '#030b14' : '#101a2b');
            ctx.fillRect(bx, by, bw + 1, H - by);
            ctx.fillStyle = theme.accent2;
            for (let wy = by + 13; wy < H - 12; wy += 18) {
                for (let wx = bx + 10; wx < bx + bw - 6; wx += 16) {
                    if (rand() > 0.68) {
                        ctx.globalAlpha = 0.50;
                        ctx.fillRect(wx, wy, 3, 4);
                    }
                }
            }
            ctx.globalAlpha = 0.96;
            bx += bw;
        }

        // 작은 테마 라벨
        const labelSize = Math.max(8, Math.round(Math.min(W, H) * 0.018));
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = '#f3f5f4';
        ctx.font = `700 ${labelSize}px Arial, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('QUEENS / AFTER DARK', W * 0.08, H * 0.105);
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.8;
        ctx.font = `700 ${Math.max(7, labelSize - 2)}px Arial, sans-serif`;
        ctx.fillText('NEW YORK · 02:17 AM', W * 0.08, H * 0.15);
        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = 0.58;
        ctx.beginPath(); ctx.moveTo(W * 0.08, H * 0.17); ctx.lineTo(W * 0.31, H * 0.17); ctx.stroke();

    } else if (theme.deco === 'soap_bubble') {
        // ── 비눗방울: 흰+하늘색 그라디언트 + 반투명 버블 ──
        const grd = ctx.createLinearGradient(0, 0, W * 0.5, H);
        grd.addColorStop(0, '#f0f9ff');
        grd.addColorStop(0.5, '#e4f4ff');
        grd.addColorStop(1, '#f8fcff');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
        [
            { x: 0.88, y: 0.12, r: 0.10, c: '#a8d8f8', a: 0.18 },
            { x: 0.10, y: 0.82, r: 0.13, c: '#90ccf0', a: 0.16 },
            { x: 0.82, y: 0.85, r: 0.08, c: '#b8e0ff', a: 0.18 },
            { x: 0.42, y: 0.06, r: 0.06, c: '#c0e8ff', a: 0.16 },
            { x: 0.07, y: 0.18, r: 0.07, c: '#a0d0f0', a: 0.14 },
            { x: 0.92, y: 0.55, r: 0.05, c: '#b0dcff', a: 0.14 },
            { x: 0.55, y: 0.92, r: 0.07, c: '#c8ecff', a: 0.15 },
        ].forEach(b => {
            const br = b.r * Math.min(W, H);
            ctx.globalAlpha = b.a * 1.8;
            ctx.strokeStyle = b.c;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(b.x * W, b.y * H, br, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = b.a * 0.5;
            ctx.fillStyle = b.c;
            ctx.fill();
            // 하이라이트
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.x * W - br * 0.28, b.y * H - br * 0.28, br * 0.18, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    ctx.restore();
}

// ── Canvas 카드 렌더링 ────────────────────────────────────
// **볼드**, ==형광펜== 마커를 파싱해 문자 단위 토큰 배열로 변환
// (한 글자씩 {ch, bold, mark} 형태로 만들어 줄바꿈/렌더링에 사용)
function parseMarkerTokens(text) {
    const tokens = [];
    let i = 0;
    let bold = false, mark = false;
    while (i < text.length) {
        if (text.startsWith('**', i)) { bold = !bold; i += 2; continue; }
        if (text.startsWith('==', i)) { mark = !mark; i += 2; continue; }
        tokens.push({ ch: text[i], bold, mark });
        i++;
    }
    return tokens;
}

// 토큰 배열(문자+스타일)을 maxWidth 안에 들어가도록 줄바꿈.
// 볼드 글자는 폭이 달라질 수 있어 문자별로 알맞은 폰트를 적용해 측정함.
function wrapTokens(ctx, normalFont, boldFont, tokens, maxWidth) {
    const lines = [];
    let cur = [];
    let curWidth = 0;
    for (const t of tokens) {
        if (t.ch === '\n') { lines.push(cur); cur = []; curWidth = 0; continue; }
        ctx.font = t.bold ? boldFont : normalFont;
        const w = ctx.measureText(t.ch).width;
        if (curWidth + w > maxWidth && cur.length) {
            lines.push(cur);
            cur = [t];
            curWidth = w;
        } else {
            cur.push(t);
            curWidth += w;
        }
    }
    lines.push(cur);
    return lines;
}

// 토큰 한 줄을 캔버스에 그림 (볼드/형광펜 스타일 반영), 그린 폭을 반환
function drawTokenLine(ctx, tokens, x, y, normalFont, boldFont, markColor) {
    let cx = x;
    let i = 0;
    while (i < tokens.length) {
        const t = tokens[i];
        // 같은 스타일이 이어지는 구간을 묶어서 한 번에 측정/그리기 (성능 + 자간 정확도)
        let j = i + 1;
        while (j < tokens.length && tokens[j].bold === t.bold && tokens[j].mark === t.mark) j++;
        const run = tokens.slice(i, j).map(tk => tk.ch).join('');
        ctx.font = t.bold ? boldFont : normalFont;
        const runWidth = ctx.measureText(run).width;

        if (t.mark) {
            const metrics = ctx.measureText(run);
            const ascent = metrics.actualBoundingBoxAscent || parseInt(ctx.font, 10) * 0.8;
            const descent = metrics.actualBoundingBoxDescent || parseInt(ctx.font, 10) * 0.25;
            ctx.save();
            ctx.fillStyle = markColor;
            ctx.fillRect(cx - 1, y - ascent - 1, runWidth + 2, ascent + descent + 2);
            ctx.restore();
        }

        const prevFill = ctx.fillStyle;
        ctx.fillText(run, cx, y);
        ctx.fillStyle = prevFill;

        cx += runWidth;
        i = j;
    }
    return cx - x;
}

function wrapText(ctx, text, maxWidth) {
    const result = [];
    // 줄바꿈 문자 기준으로 먼저 분리 (드래그 발췌 시 엔터 보존)
    const paragraphs = text.split(/\r?\n/);
    for (const para of paragraphs) {
        if (para.trim() === '') {
            // 빈 줄은 빈 문자열로 추가해 간격 유지
            result.push('');
            continue;
        }
        const lines = [];
        let cur = '';
        for (const ch of para) {
            const test = cur + ch;
            if (ctx.measureText(test).width > maxWidth && cur) {
                lines.push(cur);
                cur = ch;
            } else {
                cur = test;
            }
        }
        if (cur) lines.push(cur);
        result.push(...lines);
    }
    return result;
}

// 사진을 카드 비율에 맞춰 크롭해서 꽉 채우기 (object-fit: cover와 동일한 동작)
function drawCoverImage(ctx, img, W, H) {
    const ir = img.width / img.height;
    const cr = W / H;
    let sx, sy, sw, sh;
    if (ir > cr) {
        sh = img.height;
        sw = sh * cr;
        sx = (img.width - sw) / 2;
        sy = 0;
    } else {
        sw = img.width;
        sh = sw / cr;
        sx = 0;
        sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
}

// 이미지(dataURL)를 파일로 저장. data: URL을 직접 href로 쓰는 방식은
// 삼성인터넷(특히 PWA 홈화면 모드)에서 간헐적으로 무시되는 경우가 있어서,
// Blob + ObjectURL 방식으로 바꾸고 DOM에 붙였다가 클릭 후 제거하도록 함.
function downloadCardImage(dataUrl, filename) {
    try {
        const parts = dataUrl.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/png';
        const binary = atob(parts[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: mime });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 1000);
    } catch (e) {
        console.warn('[NarrativeCard] Blob 다운로드 실패, data URL 방식으로 재시도:', e);
        // 폴백: 예전 방식
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

// 실제 카드를 그리는 캔버스/폰트크기 조합으로 특정 폰트를 이번 세션에서
// 처음 쓰는 경우, 한 번 그려서 버리고 바로 다시 한 번 더 그려서 그 결과를
// 씀 — 브라우저가 첫 페인트 때 일부 글자만 다른 폰트/굵기로 섞어 그리는
// 레이스 컨디션을 확실하게 피하기 위함 (같은 실제 렌더 파이프라인으로 워밍업).
const _fontWarmedInCanvas = new Set();
function renderCardWarm(...args) {
    const fontFamilyKey = args[11] || 'noto_serif';
    let url = renderCard(...args);
    if (!_fontWarmedInCanvas.has(fontFamilyKey)) {
        _fontWarmedInCanvas.add(fontFamilyKey);
        url = renderCard(...args); // 동일 인자로 한 번 더 그려서 그 결과를 사용
    }
    return url;
}

function renderCard(cardData, themeKey, charName, mesId, fontSizePct = 100, ratioKey = 'landscape', textColorOverride = null, bgColorOverride = null, bgImage = null, overlayOpacity = 50, markColorOverride = null, fontFamilyKey = 'noto_serif', roundCorners = false) {
    const theme = THEMES.find(t => t.value === themeKey) || THEMES[0];
    const ratioConf = RATIOS.find(r => r.value === ratioKey) || RATIOS[0];
    const W = ratioConf.w;
    const _baseH = ratioConf.h;
    const marginScale = Math.min(W, _baseH) / 570;
    const PAD_X = Math.round(W * (theme.readingMargins?.x || 0.085));
    const PAD_TOP = theme.readingMargins ? Math.round(theme.readingMargins.top * marginScale) : 60;
    const metaLeft = [charName, cardData.location]
        .map(value => String(value ?? '').trim())
        .filter(Boolean)
        .join(' · ');
    const hasMeta = metaLeft.length > 0;
    // 이름/위치가 비어 있으면 하단 메타 영역 자체를 없애 본문이 카드 정중앙에 오게 한다.
    const PAD_BOTTOM = theme.readingMargins ? Math.round(theme.readingMargins.bottom * marginScale) : (hasMeta ? 70 : PAD_TOP);

    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');
    const maxTextWidth = W - PAD_X * 2;

    let scale = (fontSizePct || 100) / 100;
    const fontDef = getFontDef(fontFamilyKey);
    const fontStack = `${fontDef.family}, Georgia, "Noto Serif KR", serif`;

    function computeBlocks(s) {
        const narrPx  = Math.round(13 * s);
        const font    = `${narrPx}px ${fontStack}`;
        const boldFont = `bold ${narrPx}px ${fontStack}`;
        return cardData.lines.map(line => {
            const tokens = parseMarkerTokens(line.text);
            const wrapped = wrapTokens(mctx, font, boldFont, tokens, maxTextWidth);
            return { wrapped, lineHeight: Math.round(26 * s), gap: Math.round(20 * s) };
        });
    }

    function totalHeight(blocks) {
        let h = 0;
        blocks.forEach((b, i) => {
            h += b.wrapped.length * b.lineHeight;
            if (i < blocks.length - 1) h += b.gap;
        });
        return h;
    }

    let blocks = computeBlocks(scale);
    let contentHeight = totalHeight(blocks);

    // 텍스트가 많으면 카드 높이를 동적으로 늘림 (글씨 크기는 유지)
    const neededH = contentHeight + PAD_TOP + PAD_BOTTOM + (hasMeta ? 20 : 0);
    const H = Math.max(_baseH, neededH);

    const baseNarr = Math.round(13 * scale);
    const baseQuote = Math.round(18 * scale);
    const baseMeta = Math.round(11 * scale);

    const FONT_NARR  = `${baseNarr}px ${fontStack}`;
    const FONT_NARR_BOLD = `bold ${baseNarr}px ${fontStack}`;
    const FONT_QUOTE = `bold ${baseQuote}px ${fontStack}`;
    const FONT_META  = `${baseMeta}px ${fontStack}`;
    const MARK_COLOR = hexToRgba(markColorOverride || '#ffe150', 0.55);

    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    if (roundCorners === true) {
        const r = 32 * marginScale;
        ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(W - r, 0);
        ctx.quadraticCurveTo(W, 0, W, r); ctx.lineTo(W, H - r);
        ctx.quadraticCurveTo(W, H, W - r, H); ctx.lineTo(r, H);
        ctx.quadraticCurveTo(0, H, 0, H - r); ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0); ctx.closePath(); ctx.clip();
    }

    if (bgImage) {
        // 사진을 카드 비율에 맞춰 꽉 채우기(cover) + 그 위에 톤 오버레이를 깔아 글씨 가독성 확보
        drawCoverImage(ctx, bgImage, W, H);
        ctx.fillStyle = bgColorOverride || theme.bg;
        ctx.globalAlpha = Math.min(Math.max((overlayOpacity ?? 50) / 100, 0), 1);
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
        // 사진 위에는 계절 장식을 그리지 않음 (사진과 겹쳐 지저분해 보이는 것 방지)
    } else {
        ctx.fillStyle = bgColorOverride || theme.bg;
        ctx.fillRect(0, 0, W, H);
        const decorationTheme = theme.value === 'moonlight_butterfly'
            ? { ...theme, decorationScale: marginScale, backgroundOverride: bgColorOverride || undefined }
            : (bgColorOverride && theme.readingMargins ? { ...theme, backgroundOverride: bgColorOverride } : theme);
        drawDecoration(ctx, W, H, decorationTheme);
    }

    let y = theme.readingMargins
        ? PAD_TOP + (H - PAD_TOP - PAD_BOTTOM - contentHeight) / 2
        : (H - contentHeight) / 2 - (hasMeta ? 20 : 0);
    ctx.textBaseline = 'alphabetic';

    blocks.forEach((b, i) => {
        ctx.fillStyle = textColorOverride || theme.text;
        b.wrapped.forEach(tokenLine => {
            drawTokenLine(ctx, tokenLine, PAD_X, y + b.lineHeight * 0.75, FONT_NARR, FONT_NARR_BOLD, MARK_COLOR);
            y += b.lineHeight;
        });
        if (i < blocks.length - 1) y += b.gap;
    });

    ctx.font = FONT_META;
    // 사용자가 글자색을 직접 골랐으면 이름/장소 텍스트도 같은 색으로 (테마 기본색보다 우선)
    ctx.fillStyle = textColorOverride || theme.meta;
    if (hasMeta) {
        ctx.textAlign = 'left';
        ctx.fillText(metaLeft, PAD_X, H - 32);
    }
    // 채팅 번호 표시 제거

    return canvas.toDataURL('image/png');
}

// ── 인라인 표시 (비활성화: 갤러리에서만 보기)
function showCardInline(mesEl, dataUrl) { /* 비활성화 */ }

// ── 갤러리/프리셋 DB 저장 ─────────────────────────────────
// PNG를 Base64 문자열로 extension_settings에 넣으면 원본보다 약 33% 커지고
// settings 백업에도 반복 포함된다. 카드와 배경 이미지는 IndexedDB Blob으로
// 저장하고, 작고 단순한 기능 토글만 extension_settings에 남긴다.
const NCARD_DB_NAME = 'NarrativeCardGallery';
const NCARD_DB_VERSION = 2;
const CARD_STORE = 'cards';
const PRESET_STORE = 'presets';
const SETTINGS_MIGRATION_FLAG = 'ncard_settings_gallery_to_idb_v1';
let _ncardDbPromise = null;

function openNarrativeDb() {
    if (_ncardDbPromise) return _ncardDbPromise;
    _ncardDbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(NCARD_DB_NAME, NCARD_DB_VERSION);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(CARD_STORE)) {
                const cards = db.createObjectStore(CARD_STORE, { keyPath: 'id' });
                cards.createIndex('createdAt', 'createdAt');
                cards.createIndex('charName', 'charName');
            }
            if (!db.objectStoreNames.contains(PRESET_STORE)) {
                const presets = db.createObjectStore(PRESET_STORE, { keyPath: 'id' });
                presets.createIndex('updatedAt', 'updatedAt');
                presets.createIndex('name', 'name');
            }
        };
        req.onsuccess = () => {
            const db = req.result;
            db.onversionchange = () => {
                db.close();
                _ncardDbPromise = null;
            };
            resolve(db);
        };
        req.onerror = () => {
            _ncardDbPromise = null;
            reject(req.error || new Error('Narrative Card DB를 열 수 없습니다.'));
        };
        req.onblocked = () => console.warn('[NarrativeCard] DB 업그레이드가 다른 탭에 의해 대기 중입니다.');
    });
    return _ncardDbPromise;
}

function idbRequest(req) {
    return new Promise((resolve, reject) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function idbPut(storeName, value) {
    const db = await openNarrativeDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value);
        tx.oncomplete = () => resolve(value);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('DB 저장이 중단되었습니다.'));
    });
}

async function idbDelete(storeName, id) {
    const db = await openNarrativeDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('DB 삭제가 중단되었습니다.'));
    });
}

async function idbGet(storeName, id) {
    const db = await openNarrativeDb();
    const tx = db.transaction(storeName, 'readonly');
    return idbRequest(tx.objectStore(storeName).get(id));
}

async function idbGetAll(storeName) {
    const db = await openNarrativeDb();
    const tx = db.transaction(storeName, 'readonly');
    return idbRequest(tx.objectStore(storeName).getAll());
}

function dataUrlToBlob(dataUrl) {
    if (dataUrl instanceof Blob) return dataUrl;
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
    const comma = dataUrl.indexOf(',');
    if (comma < 0) return null;
    const head = dataUrl.slice(0, comma);
    const mime = head.match(/^data:([^;,]+)/)?.[1] || 'application/octet-stream';
    const payload = dataUrl.slice(comma + 1);
    if (/;base64/i.test(head)) {
        const binary = atob(payload);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new Blob([bytes], { type: mime });
    }
    return new Blob([decodeURIComponent(payload)], { type: mime });
}

function blobToDataUrl(blob) {
    if (!blob) return Promise.resolve(null);
    if (typeof blob === 'string') return Promise.resolve(blob);
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

async function imageElementToBlob(img) {
    const src = img?.src;
    if (!src) return null;
    const direct = dataUrlToBlob(src);
    if (direct) return direct;
    try {
        const response = await fetch(src);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.blob();
    } catch (e) {
        console.warn('[NarrativeCard] 배경 이미지 Blob 변환 실패:', e);
        return null;
    }
}

function imageFromSource(src) {
    if (!src) return Promise.resolve(null);
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

async function prepareMetaForDb(meta) {
    const safeMeta = {
        ...(meta || {}),
        cardData: meta?.cardData ? { ...meta.cardData, lines: (meta.cardData.lines || []).map(line => ({ ...line })) } : { lines: [] },
        style: { ...(meta?.style || {}) },
    };
    const backgroundSource = safeMeta.style.bgImageDataUrl;
    delete safeMeta.style.bgImageDataUrl;
    safeMeta.style.backgroundBlob = backgroundSource
        ? await imageElementToBlob({ src: backgroundSource })
        : null;
    return safeMeta;
}

async function hydrateCardRecord(record) {
    const imageSource = record.imageBlob ? await blobToDataUrl(record.imageBlob) : record.dataUrl;
    const meta = {
        ...(record.meta || {}),
        cardData: record.meta?.cardData ? { ...record.meta.cardData, lines: (record.meta.cardData.lines || []).map(line => ({ ...line })) } : { lines: [] },
        style: { ...(record.meta?.style || {}) },
    };
    if (meta.style.backgroundBlob) {
        meta.style.bgImageDataUrl = await blobToDataUrl(meta.style.backgroundBlob);
        delete meta.style.backgroundBlob;
    }
    return { ...record, dataUrl: imageSource, meta };
}

async function saveToGallery(charName, dataUrl, meta) {
    try {
        const id = Date.now() + '_' + Math.floor(Math.random() * 1e6);
        const createdAt = Date.now();
        await idbPut(CARD_STORE, {
            id, charName, createdAt,
            imageBlob: dataUrlToBlob(dataUrl),
            meta: await prepareMetaForDb(meta),
        });
        return id;
    } catch (e) {
        console.warn('[NarrativeCard] 갤러리 DB 저장 실패:', e);
        throw e;
    }
}

async function updateGalleryItem(id, dataUrl, meta, charName) {
    try {
        const existing = await idbGet(CARD_STORE, id);
        await idbPut(CARD_STORE, {
            id, charName,
            createdAt: existing?.createdAt || Date.now(),
            imageBlob: dataUrlToBlob(dataUrl),
            meta: await prepareMetaForDb(meta),
        });
        return id;
    } catch (e) {
        console.warn('[NarrativeCard] 갤러리 DB 수정 실패:', e);
        throw e;
    }
}

async function deleteCard(id) {
    try {
        await idbDelete(CARD_STORE, id);
    } catch (e) {
        console.warn('[NarrativeCard] DB 카드 삭제 실패:', e);
        throw e;
    }
}

async function getAllCards() {
    try {
        return await cardHeaders(await openNarrativeDb(), CARD_STORE);
    } catch (e) {
        console.warn('[NarrativeCard] DB 갤러리 불러오기 실패:', e);
        return [];
    }
}

async function serializePresetState(state) {
    return {
        theme: state.theme,
        fontSize: state.fontSize,
        ratio: state.ratio,
        textColor: state.textColor ?? null,
        bgColor: state.bgColor ?? null,
        overlayOpacity: state.overlayOpacity ?? 50,
        charName: state.charName ?? '',
        markColor: state.markColor ?? null,
        fontFamily: state.fontFamily || 'noto_serif',
        roundCorners: state.roundCorners === true,
        backgroundBlob: await imageElementToBlob(state.bgImage),
    };
}

async function savePreset(name, state, existingId = null) {
    const now = Date.now();
    const old = existingId ? await idbGet(PRESET_STORE, existingId) : null;
    const id = old?.id || `preset_${now}_${Math.floor(Math.random() * 1e6)}`;
    await idbPut(PRESET_STORE, {
        id,
        name,
        createdAt: old?.createdAt || now,
        updatedAt: now,
        state: await serializePresetState(state),
    });
    return id;
}

async function getAllPresets() {
    const presets = await idbGetAll(PRESET_STORE);
    return presets.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

async function loadPresetState(id) {
    const preset = await idbGet(PRESET_STORE, id);
    if (!preset?.state) return null;
    const { backgroundBlob, ...state } = preset.state;
    state.roundCorners = state.roundCorners === true;
    if (backgroundBlob) {
        state.bgImage = await imageFromSource(await blobToDataUrl(backgroundBlob));
    } else {
        state.bgImage = null;
    }
    return state;
}

async function deletePreset(id) {
    await idbDelete(PRESET_STORE, id);
}

async function migrateLegacySettingsGallery(force = false) {
    if (!extension_settings[EXT]) extension_settings[EXT] = {};
    const settings = extension_settings[EXT];
    if (settings[SETTINGS_MIGRATION_FLAG] && !force) return 0;
    const legacy = settings.gallery;
    if (!legacy?.cards) {
        settings[SETTINGS_MIGRATION_FLAG] = true;
        saveSettingsDebounced();
        return 0;
    }

    const orderedIds = (legacy.index || []).map(entry => String(entry.id));
    Object.keys(legacy.cards).forEach(id => {
        if (!orderedIds.includes(String(id))) orderedIds.push(String(id));
    });
    let migrated = 0;
    for (const id of orderedIds) {
        const old = legacy.cards[id];
        if (!old) continue;
        const imageBlob = dataUrlToBlob(old.dataUrl);
        if (!imageBlob) throw new Error('이전 카드 사진을 읽지 못해 원본을 유지합니다.');
        const candidate = { id, charName: old.charName || '', createdAt: old.createdAt || 0,
            imageBlob, meta: await prepareMetaForDb(old.meta || {}) };
        if (old.meta?.style?.bgImageDataUrl && !candidate.meta.style.backgroundBlob)
            throw new Error('이전 카드 배경을 읽지 못해 원본을 유지합니다.');
        let existing = await idbGet(CARD_STORE, id);
        const same = async record => !!record && record.charName === candidate.charName
            && (record.createdAt || 0) === candidate.createdAt
            && await equalStoredValue(record.imageBlob || dataUrlToBlob(record.dataUrl), imageBlob)
            && await equalStoredValue(record.meta, candidate.meta);
        if (await same(existing)) continue;
        // An edited card using this ID is not proof that the old image is backed up.
        // Keep both; compare actual bytes, never just equal dimensions/file sizes.
        if (existing) {
            let suffix = 0;
            do {
                candidate.id = `legacy-settings:${id}:${suffix++}`;
                existing = await idbGet(CARD_STORE, candidate.id);
            } while (existing && !await same(existing));
            if (existing) continue;
        }
        await idbPut(CARD_STORE, candidate);
        if (!await same(await idbGet(CARD_STORE, candidate.id)))
            throw new Error('이전 카드 저장 검증에 실패해 원본을 유지합니다.');
        migrated++;
    }
    settings[SETTINGS_MIGRATION_FLAG] = true;
    saveSettingsDebounced();
    if (migrated > 0) console.log(`[NarrativeCard] 기존 설정 저장 카드 ${migrated}개를 DB로 복사했습니다.`);
    return migrated;
}

function legacyGalleryStats() {
    const gallery = extension_settings[EXT]?.gallery;
    const cards = gallery?.cards ? Object.values(gallery.cards) : [];
    const bytes = cards.reduce((sum, card) => sum + (typeof card?.dataUrl === 'string' ? card.dataUrl.length : 0), 0);
    return { count: cards.length, bytes };
}

async function clearLegacyGalleryStorage() {
    // 정리 직전에는 플래그와 관계없이 한 번 더 대조해 누락 카드 삭제를 막는다.
    await migrateLegacySettingsGallery(true);
    const stats = legacyGalleryStats();
    if (extension_settings[EXT]?.gallery) {
        delete extension_settings[EXT].gallery;
        saveSettingsDebounced();
    }
    return stats;
}

// ── 갤러리 모달 ──────────────────────────────────────────

// ── 카드 크게 보기 팝업 ──────────────────────────────────
function openCardViewer(dataUrl) {
    const overlay = document.createElement('div');
    // 강력한 정중앙 고정: fixed + inset:0 + flex centering, transform 차단
    overlay.setAttribute('style',
        'position:fixed!important;' +
        'top:0!important;left:0!important;right:0!important;bottom:0!important;' +
        'inset:0!important;' +
        'width:100vw!important;height:100vh!important;height:100dvh!important;' +
        'margin:0!important;padding:0!important;' +
        'background:transparent!important;' +
        'z-index:2147483647!important;' +
        'display:flex!important;' +
        'flex-direction:column!important;' +
        'align-items:center!important;' +
        'justify-content:center!important;' +
        'transform:none!important;-webkit-transform:none!important;' +
        'cursor:zoom-out;' +
        'box-sizing:border-box!important;'
    );

    const inner = document.createElement('div');
    inner.setAttribute('style',
        'position:relative!important;' +
        'margin:auto!important;' +
        'display:flex;flex-direction:column;align-items:center;gap:16px;' +
        'transform:none!important;' +
        'max-width:92vw;max-height:92vh;max-height:92dvh;'
    );

    const closeBtn = document.createElement('div');
    closeBtn.className = 'ncard-viewer-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = '닫기';
    const doClose = (e) => { e.stopPropagation(); overlay.remove(); };
    closeBtn.addEventListener('click', doClose);
    closeBtn.addEventListener('touchend', doClose);

    const img = document.createElement('img');
    img.src = dataUrl;
    img.style.cssText = 'max-width:90vw;max-height:80vh;max-height:80dvh;border-radius:0;box-shadow:0 8px 40px rgba(0,0,0,0.4);cursor:default;object-fit:contain;display:block;';
    img.addEventListener('click', (e) => e.stopPropagation());

    const dlBtn = document.createElement('button');
    dlBtn.textContent = '💾 이미지 저장';
    dlBtn.style.cssText = 'padding:10px 32px;border:none;border-radius:20px;background:#d4a017;color:#1c1a17;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.5);flex-shrink:0;';
    dlBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadCardImage(dataUrl, 'narrative_card_' + Date.now() + '.png');
    });

    inner.appendChild(closeBtn);
    inner.appendChild(img);
    inner.appendChild(dlBtn);
    overlay.appendChild(inner);
    popupHost().appendChild(overlay);
    overlay.addEventListener('click', () => overlay.remove());
    inner.addEventListener('click', (e) => e.stopPropagation());

    const onKey = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onKey); } };
    document.addEventListener('keydown', onKey);
}

// 갤러리에서 "✏️ 수정"을 눌렀을 때: 저장된 텍스트/스타일을 복원해서
// 카드 만들기 과정을 처음부터(발췌 편집 → 옵션) 다시 밟도록 함
async function startEditCard(c) {
    const meta = c.meta || {};
    const cardData = meta.cardData || { lines: [] };
    const style = meta.style || {};

    // 1) 발췌 텍스트 복원
    excerptList = (cardData.lines || []).map(l => ({ text: l.text }));
    _lastMesEl = null;

    // 2) 스타일 복원 준비 (배경 사진은 비동기 로드 필요)
    let bgImage = null;
    if (style.bgImageDataUrl) {
        bgImage = await new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = style.bgImageDataUrl;
        });
    }
    _pendingEditMeta = {
        theme: style.theme,
        fontSize: style.fontSize,
        ratio: style.ratio,
        textColor: style.textColor ?? null,
        bgColor: style.bgColor ?? null,
        overlayOpacity: style.overlayOpacity ?? 50,
        bgImage,
        charName: cardData.speaker || c.charName || '',
        markColor: style.markColor ?? null,
        fontFamily: style.fontFamily,
        roundCorners: style.roundCorners === true,
    };

    // 3) 이 카드를 새로 저장하지 않고 덮어쓰도록 표시
    _editingCardId = c.id;

    // 4) 발췌 편집 화면부터 다시 시작
    openExcerptPopup(null);
}

async function openGallery() {
    // 다른 ST 창 안에 붙은 채 그 부모만 숨겨진 이전 갤러리가 있으면 제거한다.
    // 기존 코드는 isConnected만 확인해서, 숨은 창 안에 새 갤러리를 계속 붙이는 문제가 있었다.
    const stale = document.getElementById('ncard-gallery-modal');
    if (stale) {
        if (isActuallyVisible(stale)) return;
        stale.remove();
    }

    await migrateLegacySettingsGallery();
    const cards = await getAllCards();
    // await 중 중복 호출이 있었을 수도 있으니 한 번 더 확인
    const concurrent = document.getElementById('ncard-gallery-modal');
    if (concurrent) {
        if (isActuallyVisible(concurrent)) return;
        concurrent.remove();
    }

    const overlay = document.createElement('div');
    overlay.id = 'ncard-gallery-modal';
    overlay.className = 'ncard-modal-overlay';
    overlay.setAttribute('style',
        'position:fixed!important;inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;' +
        'width:100vw!important;height:100vh!important;margin:0!important;' +
        'background:transparent!important;z-index:2147483647!important;' +
        'display:flex!important;align-items:center!important;justify-content:center!important;transform:none!important;'
    );
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    const modal = document.createElement('div');
    modal.className = 'ncard-modal';

    const head = document.createElement('div');
    head.className = 'ncard-modal-head';
    head.innerHTML = `<span>Narrative Card Gallery (${cards.length})</span>`;
    const closeBtn = document.createElement('span');
    closeBtn.className = 'ncard-modal-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = '닫기';
    closeBtn.addEventListener('click', () => overlay.remove());
    closeBtn.addEventListener('touchend', (e) => { e.preventDefault(); overlay.remove(); });
    head.appendChild(closeBtn);

    // ── 캐릭터 필터 드롭다운 ──────────────────────
    const filterRow = document.createElement('div');
    filterRow.className = 'ncard-char-filter-row';
    const filterLabel = document.createElement('label');
    filterLabel.textContent = '캐릭터';
    const charSelect = document.createElement('select');
    const charNames = Array.from(new Set(cards.map(c => c.charName).filter(Boolean))).sort();
    const allOpt = document.createElement('option');
    allOpt.value = '__all__';
    allOpt.textContent = `전체 (${cards.length})`;
    charSelect.appendChild(allOpt);
    charNames.forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        const cnt = cards.filter(c => c.charName === name).length;
        opt.textContent = `${name} (${cnt})`;
        charSelect.appendChild(opt);
    });
    charSelect.addEventListener('change', () => {
        const sel = charSelect.value;
        const filtered = sel === '__all__' ? cards : cards.filter(c => c.charName === sel);
        renderGrid(filtered);
    });
    filterRow.appendChild(filterLabel);
    filterRow.appendChild(charSelect);

    const grid = document.createElement('div');
    grid.className = 'ncard-grid';
    const countSpan = head.querySelector('span');
    const images = lazyCardImages(id => idbGet(CARD_STORE, id), overlay);
    const readCard = async c => { const record = await idbGet(CARD_STORE, c.id); if (!record) throw new Error('카드를 찾을 수 없어요.'); return hydrateCardRecord(record); };
    function renderGrid(cardList) {
        images.clear();
        grid.innerHTML = '';
        if (cardList.length === 0) {
            grid.innerHTML = '<p style="color:#666;font-size:13px;grid-column:1/-1;text-align:center;padding:40px 0;">아직 생성된 카드가 없습니다.</p>';
            return;
        }
        cardList.forEach(c => {
            const item = document.createElement('div');
            item.style.cssText = 'position:relative;border-radius:8px;overflow:hidden;background:#f5f5f5;box-shadow:0 2px 8px rgba(0,0,0,0.1);display:flex;flex-direction:column;';

            const img = document.createElement('img');
            img.loading = 'lazy';
            images.add(img, c.id);
            img.style.cssText = 'width:100%;flex:1;min-height:0;object-fit:cover;display:block;cursor:pointer;transition:transform .15s;border-radius:8px 8px 0 0;';
            img.style.minHeight = '100px';
            img.addEventListener('load', () => { if(img.naturalWidth && img.naturalHeight){img.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;img.style.minHeight='0';} });
            img.addEventListener('mouseover', () => { img.style.transform = 'scale(1.03)'; });
            img.addEventListener('mouseout', () => { img.style.transform = ''; });
            img.addEventListener('click', async () => { try { const card = await readCard(c); if(overlay.isConnected)openCardViewer(card.dataUrl); } catch(e) { toastr.error(e.message); } });

            const btnRow = document.createElement('div');
            btnRow.style.cssText = 'display:flex;gap:4px;padding:6px;background:rgba(0,0,0,0.6);flex-shrink:0;';

            const btnEdit = document.createElement('button');
            btnEdit.textContent = '✏️ 수정';
            btnEdit.style.cssText = 'flex:1;padding:4px 0;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;background:rgba(255,255,255,0.18);color:#fff;';
            btnEdit.addEventListener('click', async () => {
                try { const card = await readCard(c); if(!overlay.isConnected)return; overlay.remove(); startEditCard(card); }
                catch(e) { toastr.error(e.message); }
            });

            const btnDl = document.createElement('button');
            btnDl.textContent = '💾 저장';
            btnDl.style.cssText = 'flex:1;padding:4px 0;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;background:#d4a017;color:#1c1a17;';
            btnDl.addEventListener('click', async () => {
                try { const card = await readCard(c); downloadCardImage(card.dataUrl, 'narrative_card_' + (c.createdAt || Date.now()) + '.png'); }
                catch(e) { toastr.error(e.message); }
            });

            const btnDel = document.createElement('button');
            btnDel.textContent = '🗑️ 삭제';
            btnDel.style.cssText = 'flex:1;padding:4px 0;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;background:rgba(255,80,80,0.2);color:#ff8080;';
            btnDel.addEventListener('click', async () => {
                await deleteCard(c.id);
                images.remove(img);
                item.remove();
                // 전체 목록 및 캐릭터 드롭다운 카운트 갱신
                const cardIdx = cards.findIndex(x => x.id === c.id);
                if (cardIdx !== -1) cards.splice(cardIdx, 1);
                if (countSpan) countSpan.textContent = 'Narrative Card Gallery (' + cards.length + ')';
                if (charSelect.options[0]) charSelect.options[0].textContent = `전체 (${cards.length})`;
                const optForChar = Array.from(charSelect.options).find(o => o.value === c.charName);
                if (optForChar) {
                    const remCnt = cards.filter(x => x.charName === c.charName).length;
                    optForChar.textContent = `${c.charName} (${remCnt})`;
                }
                if (grid.children.length === 0) grid.innerHTML = '<p style="color:#666;font-size:13px;grid-column:1/-1;text-align:center;padding:40px 0;">아직 생성된 카드가 없습니다.</p>';
            });

            btnRow.appendChild(btnEdit);
            btnRow.appendChild(btnDl);
            btnRow.appendChild(btnDel);
            item.appendChild(img);
            item.appendChild(btnRow);
            grid.appendChild(item);
        });
    }
    renderGrid(cards);

    modal.appendChild(head);
    if (charNames.length > 0) modal.appendChild(filterRow);
    modal.appendChild(grid);
    overlay.appendChild(modal);
    // 마법봉/설정에서 여는 갤러리는 다른 팝업의 수명주기에 종속되면 안 된다.
    document.body.appendChild(overlay);
}

// ── 설정 패널 ─────────────────────────────────────────────
function buildSettingsHtml() {
    const c = cfg();
    const themeOpts = THEMES.map(t =>
        `<option value="${t.value}" ${c.theme === t.value ? 'selected' : ''}>${t.label}</option>`
    ).join('');
    const ratioOpts = RATIOS.map(r =>
        `<option value="${r.value}" ${(c.ratio||'landscape') === r.value ? 'selected' : ''}>${r.label}</option>`
    ).join('');
    const fs = c.font_size || 100;

    return `
<div class="ncard-settings">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>📜 Narrative Card</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">

      <div class="ncard-field">
        <label>기본 배경 / 톤</label>
        <select id="ncard-theme" class="text_pole">${themeOpts}</select>
      </div>

      <div class="ncard-field">
        <label>기본 카드 비율</label>
        <select id="ncard-ratio" class="text_pole">${ratioOpts}</select>
      </div>

      <div class="ncard-field">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="ncard-round-corners" ${c.round_corners === true ? 'checked' : ''} />
          <span>기본 모서리를 둥글게</span>
        </label>
      </div>

      <div class="ncard-field">
        <label>기본 글씨 크기 (카드 생성 시 매번 조절 가능)</label>
        <div class="ncard-font-size-row">
          <input type="range" id="ncard-font-size" min="60" max="300" step="5" value="${fs}" />
          <span class="ncard-font-size-val" id="ncard-font-size-val">${fs}%</span>
        </div>
      </div>

      <div class="ncard-field">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="ncard-preset-enabled" ${c.preset_enabled ? 'checked' : ''} />
          <span>프리셋 저장 기능 사용</span>
        </label>
        <small style="display:block;margin-top:4px;opacity:.7;line-height:1.4;">켜면 카드 옵션창에서 모든 옵션을 저장하고 불러올 수 있습니다.</small>
      </div>

      <div class="ncard-field">
        <button id="ncard-clean-legacy" class="menu_button" style="width:100%;white-space:normal;">🧹 기존 이미지 저장 데이터 정리</button>
        <small id="ncard-clean-legacy-info" style="display:block;margin-top:4px;opacity:.7;line-height:1.4;"></small>
      </div>

      <div class="ncard-field" style="display:flex; gap:8px; width:100%;">
        <button id="ncard-save-settings" class="menu_button" style="flex:1 1 0; min-width:0; white-space:nowrap;">저장</button>
        <button id="ncard-open-gallery" class="menu_button" style="flex:1 1 0; min-width:0; white-space:nowrap;">갤러리 열기</button>
      </div>

    </div>
  </div>
</div>`;
}

function bindSettingsEvents() {
    // 슬라이더 실시간 표시
    $('#ncard-font-size').on('input', function () {
        $('#ncard-font-size-val').text($(this).val() + '%');
    });

    const save = () => {
        const s = getExtSettings();
        if (!s) return;
        s.theme = $('#ncard-theme').val();
        s.ratio = $('#ncard-ratio').val();
        s.font_size = parseInt($('#ncard-font-size').val(), 10) || 100;
        s.preset_enabled = $('#ncard-preset-enabled').prop('checked');
        s.round_corners = $('#ncard-round-corners').prop('checked') === true;
        saveSettingsDebounced();
        toastr.success('설정 저장됨', '', { timeOut: 1500 });
    };

    $('#ncard-save-settings').on('click', save);
    $('#ncard-open-gallery').on('click', openGallery);
    $('#ncard-preset-enabled').on('change', function () {
        const s = getExtSettings();
        s.preset_enabled = Boolean($(this).prop('checked'));
        saveSettingsDebounced();
        toastr.success(s.preset_enabled ? '프리셋 기능을 켰어요.' : '프리셋 기능을 껐어요.', '', { timeOut: 1400 });
    });

    const updateLegacyInfo = () => {
        const stats = legacyGalleryStats();
        const mb = stats.bytes ? ` · 약 ${(stats.bytes / 1024 / 1024).toFixed(1)}MB` : '';
        $('#ncard-clean-legacy-info').text(stats.count
            ? `기존 설정 저장 이미지 ${stats.count}개${mb} (DB 카드에는 영향 없음)`
            : '정리할 기존 이미지 저장 데이터가 없습니다.');
        $('#ncard-clean-legacy').prop('disabled', stats.count === 0);
    };
    updateLegacyInfo();

    $('#ncard-clean-legacy').on('click', async () => {
        const stats = legacyGalleryStats();
        if (!stats.count) { updateLegacyInfo(); return; }
        if (!window.confirm(`기존 방식으로 저장된 이미지 ${stats.count}개를 정리할까요?\n먼저 DB에 복사한 뒤 기존 데이터만 삭제합니다.`)) return;
        try {
            const removed = await clearLegacyGalleryStorage();
            updateLegacyInfo();
            toastr.success(`기존 이미지 저장 데이터 ${removed.count}개를 정리했어요.`, '', { timeOut: 2500 });
        } catch (e) {
            console.error('[NarrativeCard] 기존 이미지 정리 실패:', e);
            toastr.error('기존 이미지 정리에 실패했습니다. 콘솔을 확인해주세요.');
        }
    });
}

// ── Wand 메뉴 주입 ────────────────────────────────────────
function injectWandMenu() {
    const injectItem = () => {
        const menu = document.getElementById('extensionsMenu');
        if (!menu) return false;
        if (menu.querySelector('#ncard-wand-item')) return true;

        // SillyTavern 확장들이 공통으로 쓰는 표준 마법봉 메뉴 마크업
        // (list-group-item 클래스로 테마의 폰트/색/간격을 그대로 상속받음)
        const li = document.createElement('div');
        li.id = 'ncard-wand-item';
        li.className = 'list-group-item flex-container flexGap5 interactable';
        li.tabIndex = 0;
        li.innerHTML = `<i class="fa-solid fa-quote-right extensionsMenuExtensionButton"></i><span>Narrative Card</span>`;

        const openG = (e) => {
            e.preventDefault();
            e.stopPropagation();
            document.getElementById('extensionsMenu')?.classList.remove('open');
            _lastOverlayHost = null;
            openGallery();
        };
        li.addEventListener('click', openG);
        li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') openG(e);
        });

        const firstItem = menu.firstElementChild;
        if (firstItem) menu.insertBefore(li, firstItem);
        else menu.appendChild(li);
        return true;
    };

    injectItem();
    const bodyObserver = new MutationObserver(() => injectItem());
    bodyObserver.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', (e) => {
        if (e.target?.closest?.('#extensionsMenuButton')) setTimeout(injectItem, 50);
    });

    let tries = 0;
    const pollId = setInterval(() => {
        tries++;
        if (injectItem() || tries > 20) clearInterval(pollId);
    }, 500);
}

// ── 초기화 ───────────────────────────────────────────────
jQuery(async () => {
    injectStyles();
    ensureFallbackStyles();
    ensureFontReady(); // 미리 로딩 시작 (완료 대기는 실제 렌더링 시점에)

    $('#extensions_settings2').append(buildSettingsHtml());
    bindSettingsEvents();

    injectWandMenu();
    try {
        const migrated = await migrateLegacySettingsGallery();
        if (migrated > 0) {
            toastr.success(`기존 카드 ${migrated}개를 DB로 복사했어요.`, 'Narrative Card', { timeOut: 3000 });
        }
    } catch (e) {
        console.warn('[NarrativeCard] 기존 카드 DB 이전 실패:', e);
    }

    console.log('[NarrativeCard] 확장 로드 완료 (IndexedDB 갤러리 + 프리셋)');
});
