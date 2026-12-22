(function () {
  const cfg = window.NURIGAM_CONFIG || {};

  // 1. Toast 알림 유틸
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  // 2. 접수 상태 배지 반영
  const status = cfg.status || 'open';
  const statusDot = document.getElementById('statusDot');
  const statusLabel = document.getElementById('statusLabel');
  const slotNote = document.getElementById('slotNote');

  statusDot.className = 'status-dot ' + status;
  statusLabel.textContent = (cfg.statusText && cfg.statusText[status]) || '현재 의뢰 접수 가능';
  if (cfg.slotNote) slotNote.textContent = cfg.slotNote;

  // 3. 작업물 카테고리 필터
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.filter;
      workCards.forEach((card) => {
        const match = target === 'all' || card.dataset.category === target;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // 4. 작업물 라이트박스 모달
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  workCards.forEach((card) => {
    card.addEventListener('click', () => {
      lightboxImg.src = card.dataset.img;
      lightboxImg.alt = card.dataset.title;
      lightboxTitle.textContent = card.dataset.title;
      lightboxDesc.textContent = card.dataset.desc;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });

  // 5. FAQ 아코디언
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      item.classList.toggle('open');
    });
  });

  // 6. 신청 양식 간편 작성기
  const formState = {
    tier: 'DELUXE — 일반 3D 소품 + 토글·물리 (90,000원)',
    platform: 'VRChat PC (Modular Avatar)',
    payment: '직거래 계좌이체 (선금 50% / 잔금 50%)'
  };

  const previewEl = document.getElementById('templatePreview');
  function renderTemplate() {
    previewEl.value = [
      '[누리감 3D 소품 제작 신청서]',
      `1. 희망 패키지: ${formState.tier}`,
      `2. 사용 플랫폼: ${formState.platform}`,
      `3. 희망 결제 방식: ${formState.payment}`,
      '4. 참고 이미지: (정면·측면 등 형태가 잘 보이는 이미지 첨부)',
      '5. 제작 요청 내용: (원하시는 소품 컨셉 · 크기 · 색상 · 기능 등)',
      '6. 용도 및 희망 마감일: (예: 개인 방송용 / O월 O일 희망)'
    ].join('\n');
  }
  renderTemplate();

  document.querySelectorAll('.chip-row').forEach((row) => {
    const group = row.dataset.group;
    row.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        row.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        formState[group] = chip.dataset.value;
        renderTemplate();
      });
    });
  });

  // 가격 카드 "이 타입으로 신청 양식 채우기" 버튼 연동
  document.querySelectorAll('.select-tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTier = btn.dataset.tier;
      formState.tier = targetTier;
      document.querySelectorAll('.chip-row[data-group="tier"] .chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.value === targetTier);
      });
      renderTemplate();
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      showToast('선택하신 패키지가 신청 양식에 반영되었습니다.');
    });
  });

  document.getElementById('copyTemplateBtn').addEventListener('click', () => {
    copyText(previewEl.value, '신청 양식이 클립보드에 복사되었습니다!');
  });

  // 7. config.js 기반 문의·결제 채널 렌더링
  const panel = document.getElementById('channelPanel');

  if (cfg.discordId || cfg.discordInviteUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card primary-channel';
    card.innerHTML = `
      <div class="channel-top">
        <span class="channel-name">디스코드 (Discord) 문의</span>
        <span class="channel-tag">직거래 수수료 0%</span>
      </div>
      <p class="channel-desc">VRChat · 와루도 참고 이미지와 작동 영상을 가장 편하게 주고받을 수 있는 채널입니다.${cfg.discordId ? ` (ID: <strong>${cfg.discordId}</strong>)` : ''}</p>
      <div class="channel-btns">
        ${cfg.discordId ? `<button class="btn btn-primary btn-sm" type="button" id="copyDiscordBtn">디스코드 ID 복사</button>` : ''}
        ${cfg.discordInviteUrl ? `<a class="btn btn-outline btn-sm" href="${cfg.discordInviteUrl}" target="_blank" rel="noopener">문의 서버 입장</a>` : ''}
      </div>
    `;
    panel.appendChild(card);
    const btn = card.querySelector('#copyDiscordBtn');
    if (btn) btn.addEventListener('click', () => copyText(cfg.discordId, '디스코드 ID가 복사되었습니다!'));
  }

  if (cfg.email) {
    const card = document.createElement('div');
    card.className = 'channel-card primary-channel';
    card.innerHTML = `
      <div class="channel-top">
        <span class="channel-name">이메일 문의</span>
        <span class="channel-tag">직거래 수수료 0%</span>
      </div>
      <p class="channel-desc">별도 메신저 없이 신청서와 참고 이미지를 바로 보내실 수 있습니다. (${cfg.email})</p>
      <div class="channel-btns">
        <a class="btn btn-primary btn-sm" href="mailto:${cfg.email}?subject=${encodeURIComponent('[누리감] 3D 소품 제작 의뢰 문의')}">메일 보내기</a>
        <button class="btn btn-outline btn-sm" type="button" id="copyEmailBtn">이메일 주소 복사</button>
      </div>
    `;
    panel.appendChild(card);
    card.querySelector('#copyEmailBtn').addEventListener('click', () => copyText(cfg.email, '이메일 주소가 복사되었습니다!'));
  }

  if (cfg.googleFormUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card primary-channel';
    card.innerHTML = `
      <div class="channel-top">
        <span class="channel-name">구글 폼 의뢰 신청</span>
        <span class="channel-tag">간편 접수</span>
      </div>
      <p class="channel-desc">참고 이미지를 첨부해 바로 견적 문의를 남기실 수 있습니다.</p>
      <div class="channel-btns">
        <a class="btn btn-primary btn-sm" href="${cfg.googleFormUrl}" target="_blank" rel="noopener">구글 폼 작성하기</a>
      </div>
    `;
    panel.appendChild(card);
  }

  if (cfg.crepeUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-top">
        <span class="channel-name">크레페 (Crepe) 안전결제</span>
        <span class="channel-tag">카드 · 에스크로</span>
      </div>
      <p class="channel-desc">커미션 전용 안전결제(에스크로)로 간편하게 신청하실 수 있습니다.</p>
      <div class="channel-btns">
        <a class="btn btn-outline btn-sm" href="${cfg.crepeUrl}" target="_blank" rel="noopener">크레페로 신청하기</a>
      </div>
    `;
    panel.appendChild(card);
  }

  if (cfg.kmongUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card primary-channel';
    card.innerHTML = `
      <div class="channel-top">
        <span class="channel-name">크몽 (Kmong) 안전결제</span>
        <span class="channel-tag">카드 · 안전거래</span>
      </div>
      <p class="channel-desc">크몽 안전결제 및 채팅 상담을 통해 안심하고 의뢰하실 수 있습니다. (언제나 문의 가능)</p>
      <div class="channel-btns">
        <a class="btn btn-primary btn-sm" href="${cfg.kmongUrl}" target="_blank" rel="noopener">크몽 #904345 바로가기</a>
      </div>
    `;
    panel.appendChild(card);
  }

  if (cfg.boothUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-top">
        <span class="channel-name">BOOTH 에셋 상점</span>
        <span class="channel-tag">기성품 즉시 구매</span>
      </div>
      <p class="channel-desc">하회탈·호패·조선각궁·오방기 등 누리감이 제작한 기존 3D 에셋을 바로 구경하실 수 있습니다.</p>
      <div class="channel-btns">
        <a class="btn btn-outline btn-sm" href="${cfg.boothUrl}" target="_blank" rel="noopener">nurigam.booth.pm 보기</a>
      </div>
    `;
    panel.appendChild(card);
  }
})();
