# mynode.co.kr

마이노드 회사 사이트와 하루첫말 소개 사이트입니다. 빌드 도구 없이 이 저장소의 파일을 그대로 GitHub Pages(`CNAME` = mynode.co.kr)로 내보냅니다.

## 페이지와 쓰는 파일

| 주소 | 파일 | 스타일 | 스크립트 |
|---|---|---|---|
| `/` | `index.html` | `mynode.css` | `copy.js` |
| `/daily/` | `daily/index.html` | `daily/landing.css` | `daily/landing.js` |
| `/daily/how/` | `daily/how/index.html` | `daily/landing.css` | 없음 |
| `/daily/faq/` | `daily/faq/index.html` | `daily/landing.css` | `copy.js` (쓰는 곳 없음) |
| `/daily/support/` | `daily/support/index.html` | `daily/landing.css` | `copy.js` |
| `/daily/terms/` | `daily/terms/index.html` | `style.css` + `daily/doc.css` | `copy.js` (쓰는 곳 없음) |
| `/daily/privacy/` | `daily/privacy/index.html` | `style.css` + `daily/doc.css` | `copy.js` |
| `/film/`, `/en/film/` | `film/index.html`, `en/film/index.html` | `film/film.css` | `film/count.js` |

모든 페이지는 `assets/fonts/pretendard/pretendard.css`도 불러옵니다.

- `copy.js`: `data-copy`가 달린 버튼을 누르면 메일 주소를 복사합니다.
- `daily/landing.js`: 랜딩의 휴대폰 그림 움직임, 미리 보기, 스크롤 등장 효과를 맡습니다.

그 밖의 파일:
- `sitemap.xml`, `robots.txt`, `llms.txt`: 검색엔진과 AI 검색용 안내입니다.
- `google*.html`, `naver*.html`: 검색엔진 소유 확인 파일입니다. 지우지 않습니다.

## 고칠 때 함께 고쳐야 하는 곳

같은 내용이 여러 파일에 복사돼 있습니다. 한 곳만 고치면 서로 어긋납니다.

- **상단 메뉴와 맨 아래(푸터):** 하루첫말 6개 페이지(`daily/`, `how/`, `faq/`, `support/`, `terms/`, `privacy/`)에 같은 마크업이 들어 있습니다. 회사 홈(`index.html`) 푸터에도 회사 정보 줄(전화 포함)과 이용약관·개인정보처리방침 링크가 있습니다.
- **푸터 스타일:** `daily/landing.css`와 `daily/doc.css`에 같은 규칙이 있습니다.
- **질문과 답:**
  - `daily/faq/index.html`은 화면 문구와 `<script type="application/ld+json">` 안의 FAQPage 정보가 같아야 합니다.
  - 랜딩(`daily/index.html`) 아래의 질문 3개도 화면 문구와 구조화 정보가 같아야 합니다. 이 3개는 랜딩용으로 짧게 쓴 것이라 질문 페이지와 문장이 다릅니다. 예를 들어 "유료인가요?"는 두 곳에 다 있으니, 내용이 바뀌면 둘 다 고칩니다.
- **휴대폰 그림:** 랜딩 첫 화면과 사용법 페이지(`daily/how/`)에 같은 마크업이 있습니다.
- **캐시 번호:** CSS·JS를 고치면 그 파일을 불러오는 모든 페이지에서 `?v=` 숫자를 올립니다.
- **검색에 노출하는 페이지:** 새로 만들거나 내용을 바꾸면 `sitemap.xml`의 `lastmod`를 고치고, 페이지를 더하거나 빼면 `llms.txt`도 고칩니다. 필름 페이지(`/film/`, `/en/film/`)는 검색 제외(`noindex`)라 sitemap에 넣지 않습니다.

## 지켜야 할 규칙

- **인라인 금지:** 각 페이지의 Content-Security-Policy가 인라인 스타일(`style="..."`)과 인라인 스크립트를 막습니다. 스타일은 CSS 파일 클래스로, 스크립트는 JS 파일로 넣습니다. 구조화 정보(`application/ld+json`)는 실행되지 않으므로 괜찮습니다.
- **외부 연결 금지:** 외부 스크립트·글꼴·통신은 쓰지 않습니다. 필름 페이지만 GoatCounter(방문 수 집계)를 허용합니다.
- **따옴표:** 문구에는 곧은따옴표(`"`, `'`)만 씁니다.
- **한글 치환:** 파일은 UTF-8입니다. macOS 기본 `sed`로 한글이 든 대괄호 패턴을 치환하면 파일이 깨지므로, 치환은 Python 등으로 합니다.

## 읽지 않아도 되는 파일

외부에서 가져왔거나 손댈 일이 없는 파일입니다. 작업할 때 열어 볼 필요가 없습니다.

- `assets/fonts/`: Pretendard·Outfit 글꼴과 라이선스. `pretendard.css`는 글꼴 조각 목록입니다.
- `film/count.js`: GoatCounter 공식 스크립트 사본입니다.
- 이미지 파일(`*.png`, `*.jpg`, `*.webp`, `*.svg`).
- 각 HTML 맨 아래의 긴 SVG 줄: SNS 아이콘입니다.

## 게시

`main` 브랜치에 올라가면 GitHub Pages가 반영합니다. 보통 몇 분 안에 되지만 GitHub 상태에 따라 늦어질 수 있습니다. 반영 뒤에는 실제 주소의 파일을 내려받아 저장소 파일과 같은지 확인합니다.
