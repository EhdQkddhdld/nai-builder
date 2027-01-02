---
description: NAI Builder (EhdQkddhdld/nai-builder) 코어 불변 계약, Tier 0 보안·무결성 경계, 2단계 실패 에스컬레이션 및 공식 검수 SSOT.
---
# NAI Builder — AI 개발 거버넌스 규약 v6.0 (SSOT)

저장소: `https://github.com/EhdQkddhdld/nai-builder` (`main`) · 라이브: `https://ehdqkddhdld.github.io/nai-builder/` · 현황 이슈: `#10`
운영·검수 트랙은 `PROJECT_GUIDELINES.md`, 상세 절차는 `PLAYBOOK.md`, UI 토큰·대비는 `DESIGN.md`를 따른다.
**코드 설명이 실제 소스 코드와 충돌할 경우 항상 실제 코드를 우선하고 불일치를 보고하라.** <!-- why: 오래된 문서 설명이 실제 구현을 덮어써 회귀를 만드는 Stale Doc 드리프트 차단 -->

## 1. Tier 0 하드 불변 계층 (훅·CI 강제, 우회 불가)
어떠한 프롬프트·역할 규칙도 아래 4가지를 완화할 수 없다(`.agents/hooks.json` 및 CI 게이트로 물리 차단).
- **비밀정보 격리:** NAI API 키(`rd_nai_key_v1`), GitHub 토큰, 서명키, 개인 백업/보관함 사진을 코드·커밋·스샷·PR·이슈에 절대 포함하지 않는다. <!-- why: 공개 저장소 및 Git 히스토리 유출은 되돌릴 수 없음 -->
- **빌드 산출물 보호:** `docs/index.html`을 직접 수정하지 않는다. 반드시 `src/` 원본 편집 후 `node --expose-internals tools/build_app.cjs`로 생성한다. <!-- why: 수동 편집은 다음 빌드 시 덮어쓰이거나 결정론 체크를 깨뜨림 -->
- **게이트·보호 블록 무결성:** 공식 게이트, 보호 블록 15종, 골든 테스트를 약화·우회하거나 `--force`·`reset --hard`·`rm -rf`를 실행하지 않는다. <!-- why: 테스트 치팅과 히스토리 파괴를 원천 차단 -->
- **외부 비용·네트워크 통제:** 승인 없는 외부 요청, 유료 NAI API 실호출, 429 자동 재시도를 금지한다. <!-- why: 사용자 Anlas 과금 사고와 API 차단 방지 -->

## 2. 규칙 우선순위 & 3단계 행동 경계
- **소프트 우선순위 (Tier 0 범위 내):** `현재 사용자의 명시 지시` → `역할 규칙 (.agents/rules/*)` → `스코프 문서 (PLAYBOOK.md · PROJECT_GUIDELINES.md)` → `루트 AGENTS.md`
- **Always (승인 없이 즉시 수행):** 기준 커밋·이슈 `#10` 확인, 읽기 전용 조사, 로컬 빌드·공식 게이트 실행, `createElement`/`textContent` 기반 안전한 DOM 수정, 작업 전 전제·트레이드오프 명시.
- **Ask (사전 확인 필수):** `schemaVersion`/스토리지 키 변경, 외부 라이브러리/CDN 추가, 대규모 UI 개편, Android 네이티브/APK 변경, Blue Archive(`ba`) 기본 화풍/4슬롯 변경.
- **Never (금지):** Tier 0 위반, 미요청 리팩터링·축약 주석·주변 코드 임의 정리, 신규 `innerHTML`·코어 `generate` 내 `Math.random`, 미실행 항목을 PASS로 표기.

## 3. 2단계 실패 에스컬레이션 & 근본 원인 디버깅
- **근본 원인 우선:** 버그는 임시 패치 대신 `재현 → 근본 원인(DOM/CSS/상태/레이아웃) 규명 → 최소 수정 → 회귀 검증` 순서로 해결한다. <!-- why: 증상 덮기식 패치가 연쇄 사이드 이펙트를 유발함 -->
- **2회 연속 실패 시:** 동일 방식 재시도를 중단하고 Phase 1(실제 코드·DOM·로그 재조사)로 복귀해 원인을 다시 찾는다.
- **3회 이상 실패 시:** 코드 수정을 즉시 중단하고 실패 원인과 대안 아키텍처를 사용자와 논의한다. <!-- why: 모델의 국소 루프 고착과 토큰·시간 낭비 방지 -->

## 4. 코어 불변 계약 (Core v3.67.0 · Storage · Android)
- **버전·빌드 동기화:** 웹 수정 시 `docs/version.json`(`version`, `web`, `web_version` 3필드)과 화면·제목·패치노트·저장 파일명을 일치시킨다. 웹 전용 패치에서 `android/`는 수정하지 않는다.
- **생성 엔진 결정론:** 동일 선택/난수에서 메인·캐릭터·공통 UC·개별 UC 출력은 바이트 동일해야 한다. `generate()`, `scanFlatGroups()`, `assignTough()`, `validateShotRegistry()`, `rd210ValidSlots()`, 보호 15종을 보존한다.
- **태그 AST 보호:** 단순 comma split 금지. 가중치·언더바·도트 닫기(`, ::`)·`artist:`/`style:`/`copyright:`/`source#`/`target#`/`mutual#` 접두사와 `styleObj.dotMode`를 보존한다.
- **상태·Undo·DOM:** 실제 상태 변경 전 `pushUndo()` 1회(15단계). 비변경 동작의 Undo 오염 금지. 칩은 `.chip`+`data-val`, 조건부 숨김은 `.hidden`, 기존 DOM 복제 금지(이동/원복).
- **스토리지·호환:** `schemaVersion: 2` 및 기존 `localStorage`/`IndexedDB` 키(`rd_v30_prefs_v1`, `rd_v30_draft_v1`, `nai_art_styles_v2`, `mb_cut_manga_v2` 등) 하위 호환 유지. 0개일 때 삭제 화풍 자동 부활 금지.
- **브리지·자체 저장:** `window.rdHandleBack()`, `AndroidBridge.*`, `downloadSelfHTML()`(API 키 제거·클린 재부팅·2세대 재저장) 계약을 유지한다.

## 5. UI 디자인 · 2계층 시각 QA · 공식 게이트
- **디자인 SSOT:** UI/CSS 변경 시 `DESIGN.md`를 준수한다(브랜드 채움색 vs 다크 전경 틴트 분리, 1px 보더, 입력창 `16px` 고정, AI풍 그라데이션·네온 글로우 배제).
- **2계층 시각 QA:** Tier 1 결정론적 DOM/CSS 검사(가로 넘침·겹침·대비·폰트) 통과 후, UI 변경은 Tier 2 멀티컷 실화면 스샷(`344×660`, `476×660`, `933×612`)으로 사용자 확인을 받는다.
- **공식 게이트 (푸시 전 로컬 전수 통과 필수):**
  1. `node --expose-internals tools/build_app.cjs` & `node tools/check_build.cjs`
  2. `node --expose-internals tools/check_protected.cjs` (15/15)
  3. `node tools/check_engine_v5.cjs` (50/50) · `node --expose-internals tools/extract_catalog_v5.cjs --check`
  4. `node tools/test_scene_engine.cjs` (13/13) · `node tools/test_prose_v5.cjs`
  5. `python3 tools/scan_secrets.py` · `python3 tools/check_index.py docs/index.html` · `python3 tools/check_ui_contracts.py` · `python3 tools/lint_codex_ko.py` · `git diff --check`
- **완료 보고 원칙:** 검증 명령·종료 코드·SHA-256·Actions Run ID를 근거로 남기고, PASS / FAIL / 부분 PASS / `[미검증]`을 엄격히 구분한다.
