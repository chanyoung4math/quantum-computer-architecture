# 양자컴퓨터 구조

양자컴퓨터의 내부 구조를 직접 돌려 볼 수 있는 3D 모델과 참고문헌으로 정리하는 사이트입니다:
https://chanyoung4math.github.io/quantum-computer-architecture/

빌드 과정이 없는 정적 사이트라 GitHub Pages에 그대로 올라갑니다.

## 로컬에서 보기

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## 구성

| 위치 | 내용 |
| --- | --- |
| `index.html` | 메인: 3D 모델, 갤러리, 전체 참고문헌 |
| `superconducting/`, `photonic/` | 초전도체, 광학 페이지 |
| `data/references.js` | 참고문헌 목록 |
| `data/architectures.js` | 갤러리 항목 |
| `js/models/` | 3D 모델과 부품 설명 |
| `js/viewer.js` | 회전, 확대, 테두리 효과 |
| `js/stars.js` | 배경의 별 |
| `css/style.css` | 디자인. 색과 제목 폰트는 맨 위에 있음 |

## 참고문헌 추가

`data/references.js`에 한 줄을 더하면 해당 페이지와 메인에 날짜순으로 들어갑니다.
날짜는 `2025-01-22`, `2025-01`, `2025`처럼 아는 만큼만 적으면 됩니다.

## 새 구조 추가

1. `js/models/`에 모델을 만듭니다. `parts`의 `id`와 `build()`가 돌려주는 이름이 같으면 테두리와 설명이 자동으로 연결됩니다.
2. `photonic/index.html`을 복사해 새 폴더에 두고 `data-model`, `data-topic`과 본문을 바꿉니다.
3. `data/architectures.js`에서 그 항목의 `href`를 채웁니다.
4. 갤러리 그림은 `tools/render_thumbs.py`로 다시 만듭니다.

`vendor/three.bundle.min.js`는 three.js 0.188.0(MIT)과 필요한 애드온을 묶은 파일입니다.
