// ============================================================
// 누리감(Nurigam) 커미션 사이트 간편 설정 파일
// 슬롯 상태, 연락처(디스코드/이메일), 결제 링크만 여기서 수정하면
// index.html 전체에 자동으로 반영됩니다.
// ============================================================

window.NURIGAM_CONFIG = {
  // 1. 의뢰 접수 상태: 'open' (접수 가능) | 'limited' (마감 임박) | 'closed' (현재 마감)
  status: 'open',
  statusText: {
    open: '현재 의뢰 접수 가능',
    limited: '이번 달 슬롯 마감 임박',
    closed: '현재 의뢰 접수 마감'
  },
  slotNote: '작업 품질 유지를 위해 소수 인원으로 여유 있게 진행합니다.',

  // 2. 직거래 문의 채널 (수수료 0% 계좌이체)
  // 아래에 아이디·이메일을 입력하면 페이지에 버튼이 자동으로 나타납니다.
  // 비워두면 버튼이 자동으로 숨겨져 빈 링크가 노출되지 않습니다.
  discordId: 'nurigam',   // 입력 시 아이디 원클릭 복사 버튼 표시
  discordInviteUrl: '',   // 예: 'https://discord.gg/xxxxxxx' (문의 서버 링크가 있을 때)
  email: 'nur19am@gmail.com', // 입력 시 이메일 문의·복사 버튼 표시
  googleFormUrl: '',      // 예: 'https://forms.gle/xxxxxxx' (구글 폼 접수 링크가 있을 때)

  // 3. 안전결제 및 기존 에셋 스토어 링크
  kmongUrl: 'https://kmong.com/gig/904345',
  crepeUrl: '',           // 추후 크레페 개설 시 URL 입력 (예: 'https://crepe.cm/@nurigam')
  boothUrl: 'https://nurigam.booth.pm/',
  youtubeUrl: ''          // 유튜브 쇼츠 채널 링크가 있으면 입력
};
