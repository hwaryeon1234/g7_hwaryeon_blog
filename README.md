# 화련 매거진 (hwaryeon-magazine)

[blog.hwaryeon.net](https://blog.hwaryeon.net)을 위한 그누보드7 사용자 템플릿입니다.
사진이 먼저 보이고 글은 편하게 읽히는 **사진 매거진형 개인 블로그**를 목표로 만들었습니다.

- 그누보드7 `>= 7.1.1`
- 함께 쓰는 모듈: 게시판(`sirsoft-board`), 페이지(`sirsoft-page`) — 둘 다 선택
- 쇼핑몰 기능은 넣지 않았습니다(블로그 전용)

## 디자인

| 항목 | 내용 |
|---|---|
| 바탕 | 따뜻한 종이색 `#faf8f5` / 어두운 모드는 먹색 `#141210` |
| 글자 | IBM Plex Sans KR. 제목은 굵고 자간을 좁게, 본문은 17.5px · 행간 1.9 |
| 포인트 색 | 로즈 `#b8325f`(어두운 모드 `#f29ab5`) 한 가지 — 분류 머리말, 링크, 선택 상태에만 |
| 구분 | 그림자·이모지·그라데이션 없이 여백과 가는 선으로 |
| 사진 없는 글 | 빈 회색 칸 대신 분류 이름을 크게 얹은 종이 표지 |

### 화면 구성

- **머리글** — 로고, 주제(게시판) 메뉴, 검색, 밝게/어둡게, 알림, 계정. 휴대폰에서는 오른쪽 서랍 메뉴
- **홈** — 표지 이야기(매거진에서 사진이 있는 최신 글) + 새 글 5편 → 매거진 카드 → 포토로그 사진 모음 → 테크노트·일상기록 두 단 목록 → 주제 목록
- **게시판 목록** — 큰 제목·설명, 분류 칩, 검색. 게시판 유형별로
  - 일반형(basic): 날짜 · 제목 · 요약 · 작은 사진이 있는 목차형 줄
  - 카드형(card): 매거진 지면 같은 3단 카드
  - 갤러리형(gallery): 정사각 사진 격자
- **글 보기** — 720px 읽기 폭, 게시판·분류 머리말, 큰 제목, 글쓴이 줄, 본문 서식(인용·코드·사진)
- **많이 읽은 글**, **모든 주제**, **오류 화면(401·403·404·500·503·점검)**
- 로그인·회원가입·마이페이지 등 나머지 화면은 기본 템플릿의 동작을 그대로 쓰고, 색만 새 팔레트를 따릅니다

## 설치

운영 서버: aaPanel, 사이트 폴더 `/www/wwwroot/blog.hwaryeon.net`, 웹서버 계정 `www`.
아래 명령은 서버 SSH(또는 aaPanel 터미널)에서 실행합니다.

### 1. 템플릿 받기

이 저장소는 **비공개**라 `git clone` 이 GitHub 아이디와 비밀번호를 묻습니다. 비밀번호 자리에는 GitHub 비밀번호가 아니라 **토큰**을 넣습니다.

- GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens 에서 만듭니다.
- Repository access 는 이 저장소만, 권한은 Contents: Read-only 면 됩니다.

```bash
cd /www/wwwroot/blog.hwaryeon.net/templates
```

```bash
git clone https://github.com/hwaryeon1234/g7_hwaryeon_blog.git hwaryeon-magazine
```

git 을 쓰기 어려우면 GitHub 저장소 화면의 **Code → Download ZIP** 으로 받아 aaPanel 파일 관리자에서
`templates/` 안에 올리고 압축을 푼 뒤, 폴더 이름을 `hwaryeon-magazine` 으로 바꿉니다.

### 2. 파일 소유자를 웹서버 계정으로

root 소유로 두면 웹 요청이 파일을 못 읽어 화면이 깨질 수 있습니다.

```bash
chown -R www:www /www/wwwroot/blog.hwaryeon.net/templates/hwaryeon-magazine
```

### 3. 설치하고 켜기

```bash
cd /www/wwwroot/blog.hwaryeon.net
```

```bash
sudo -u www php artisan template:install hwaryeon-magazine
```

```bash
sudo -u www php artisan template:activate hwaryeon-magazine
```

```bash
sudo -u www php artisan cache:clear
```

`php` 를 찾지 못하면 aaPanel 의 PHP 경로를 직접 씁니다(PHP 8.3 이면 `/www/server/php/83/bin/php`).
관리자 화면 → 템플릿 관리에서 설치·활성화해도 됩니다.

빌드된 파일(`dist/`)이 저장소에 들어 있어서 서버에서 따로 빌드하지 않아도 됩니다.

### 업데이트

```bash
cd /www/wwwroot/blog.hwaryeon.net/templates/hwaryeon-magazine && sudo -u www git pull
```

```bash
cd /www/wwwroot/blog.hwaryeon.net && sudo -u www php artisan template:refresh-layout hwaryeon-magazine && sudo -u www php artisan cache:clear
```

### 되돌리기

관리자 화면 → 템플릿 관리에서 예전 템플릿(`hwaryeon-journal`)을 다시 켜면 바로 돌아갑니다.

## 홈에 보일 게시판 바꾸기

홈은 아래 게시판 슬러그를 씁니다. 다른 게시판을 보이려면 `layouts/home.g7.html` 위쪽 데이터소스 주소의 슬러그만 바꾸세요.

| 자리 | 데이터소스 | 슬러그 |
|---|---|---|
| 표지 + 매거진 카드 | `cover_posts` | `magazine` |
| 포토로그 사진 모음 | `photo_posts` | `photo` |
| 두 단 목록 왼쪽 | `left_posts` | `tech` |
| 두 단 목록 오른쪽 | `right_posts` | `daily` |

섹션 제목과 설명은 게시판 이름·설명을 그대로 읽으므로 관리자 화면에서 바꾸면 따라 바뀝니다.
그 게시판이 없으면 해당 섹션만 숨습니다.

사이트 이름·한 줄 소개·로고는 관리자 화면의 기본 설정(사이트 이름, 사이트 설명, 로고)에서 가져옵니다.
바닥글의 "소개", "개인정보처리방침" 링크는 페이지 모듈의 `about`, `privacy` 문서로 연결됩니다.

## 고치기

| 하고 싶은 것 | 고칠 곳 |
|---|---|
| 색·글자 크기·간격 | `src/styles/magazine.css` 맨 위 `:root`, `.dark` 토큰 |
| 기능 화면(로그인 등)의 색 | `src/styles/main.css` 의 `--color-gray-*`, `--color-blue-*` |
| 화면 구조 | `layouts/**/*.g7.html` |
| 문구 | `lang/partial/ko/magazine.json`, `lang/partial/en/magazine.json` |

CSS나 컴포넌트를 고친 뒤에는 다시 빌드합니다.

```bash
npm ci
```

```bash
npm run build
```

레이아웃(`.g7.html`)을 고친 뒤에는 그누보드7 폴더(`/www/wwwroot/blog.hwaryeon.net`)에서 검사하고 짝 `.json` 을 갱신한 다음 레이아웃을 다시 읽힙니다.

```bash
sudo -u www php artisan layout:decompile templates/hwaryeon-magazine/layouts/home.g7.html --sync
```

```bash
sudo -u www php artisan template:refresh-layout hwaryeon-magazine
```

## 라이선스

MIT. 그누보드7 기본 템플릿 `sirsoft-basic`(MIT)을 바탕으로 만들었으며 원본 고지는 [LICENSE](LICENSE)에 있습니다.
