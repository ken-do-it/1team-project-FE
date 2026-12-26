# ArtLion — team frontend project

[이기진 · Kijin Lee](https://github.com/ken-do-it) · [이력서](https://kenjustdoit.com/#/resume) · [Resume](https://kenjustdoit.com/en/#/resume) · [한국어 사례](https://kenjustdoit.com/#/project/artlion) · [Case study](https://kenjustdoit.com/en/#/project/artlion) · [코드 · Code](https://github.com/ken-do-it/1team-project-FE/blob/main/artlion/music_front_v3/src/pages/UploadPage.tsx#L88-L104) · [kenjustdoitkr@gmail.com](mailto:kenjustdoitkr@gmail.com)

**팀 프로젝트 · GitHub 소스 공개** · 2025년 팀 프로젝트 · 음악 플레이어와 업로드 화면 개발

**Team project · Source on GitHub** · Team project, 2025 · Worked on the music player and upload interface

<!-- career-links -->
## 내 커밋과 설계 이유 · My commits and rationale

### [공통 플레이어와 MP3 커버 / Shared player and MP3 artwork · a7a09fd](https://github.com/ken-do-it/1team-project-FE/commit/a7a09fd256f53b345698c8d1967eacafad96d8cb)

음악 화면을 통합할 때 페이지를 옮겨도 재생 상태를 유지하도록 PlayerProvider가 라우트를 감싸게 했습니다. 업로드 화면에는 MP3에 포함된 첫 커버 이미지로 미리보기를 표시하는 코드가 포함됩니다.

I integrated the music interface with PlayerProvider above the routes to preserve playback across pages. The upload form previews the first image embedded in an MP3.

<!-- career-links -->

## 음악이 끊기지 않는 페이지 이동 · Keeping playback across routes

AI 창작물 공유 플랫폼의 팀 프론트엔드입니다. 이기진은 AI 도구의 도움을 받아 음악 재생과 업로드 화면을 작업했습니다. 이 포크에는 다른 팀원의 구현도 포함됩니다.

This fork contains the team’s frontend for sharing AI-generated media. My AI-assisted work focused on the music player and upload flow.

- [App.tsx](artlion/src/App.tsx#L48) → [PlayerContext](artlion/music_front_v3/src/context/PlayerContext.tsx#L24) · 라우트 바깥에 플레이어 상태를 둡니다. The provider wraps the routes so navigating between pages doesn’t recreate the player.
- [UploadPage](artlion/music_front_v3/src/pages/UploadPage.tsx#L88-L104) · MP3에 포함된 첫 커버 이미지를 추출하고 검증해 미리보기에 표시합니다. The upload form reads the first embedded picture, validates it and replaces the previous preview URL.

## 로컬 실행 · Local development

기존 팀 안내는 `develop` 브랜치 기준이었습니다. 여기서는 현재 `main`의 [package.json](artlion/package.json)을 기준으로 실행합니다. From the root of this checkout, start the Vite frontend with the following commands.

```bash
cd artlion
npm install
npm run dev
```

음악 목록과 재생에는 백엔드가 필요합니다. The frontend alone does not provide the track API or audio files.
