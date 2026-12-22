(function () {
  const cfg = window.NURIGAM_CONFIG || {};

  // 1. Toast 알림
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

  // 2. 접수 상태 반영
  const status = cfg.status || 'open';
  const statusDot = document.getElementById('statusDot');
  const statusLabel = document.getElementById('statusLabel');
  const slotNote = document.getElementById('slotNote');

  statusDot.className = 'status-dot ' + status;
  statusLabel.textContent = (cfg.statusText && cfg.statusText[status]) || '현재 의뢰 접수 가능';
  if (cfg.slotNote) slotNote.textContent = cfg.slotNote;

  // 3. 스크롤 리빌 모션
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 4. 작업물 필터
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

  // 5. 라이트박스 모달
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTier = document.getElementById('lightboxTier');
  const lightboxScope = document.getElementById('lightboxScope');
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
      lightboxTier.textContent = card.dataset.tier || '';
      lightboxScope.textContent = card.dataset.scope ? `· ${card.dataset.scope}` : '';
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

  // 6. 아코디언
  document.querySelectorAll('.acc-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.acc-item').classList.toggle('open');
    });
  });

  // 7. 신청 양식 간편 작성기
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
      `3. 결제 방식: ${formState.payment}`,
      '4. 참고 이미지: (정면·측면 등 형태가 보이는 이미지 첨부)',
      '5. 제작 요청 내용: (컨셉 · 크기 · 색상 · 원하시는 기능)',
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
    copyText(previewEl.value, '신청 양식이 복사되었습니다!');
  });

  // 8. 문의 채널 렌더링 (내부 번호 노출 없이 깔끔하게 표기)
  const panel = document.getElementById('channelPanel');

  if (cfg.discordId || cfg.discordInviteUrl) {
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.innerHTML = `
      <div class="channel-info">
        <h3>디스코드 (Discord) <span class="channel-badge">수수료 0%</span></h3>
        <p>가장 빠른 상담 및 컨펌${cfg.discordId ? ` · ID: <strong>${cfg.discordId}</strong>` : ''}</p>
      </div>
      <div class="channel-actions">
        ${cfg.discordId ? `<button class="btn btn-gold btn-sm" type="button" id="copyDiscordBtn">ID 복사</button>` : ''}
        ${cfg.discordInviteUrl ? `<a class="btn btn-ghost btn-sm" href="${cfg.discordInviteUrl}" target="_blank" rel="noopener">서버 입장</a>` : ''}
      </div>
    `;
    panel.appendChild(row);
    const btn = row.querySelector('#copyDiscordBtn');
    if (btn) btn.addEventListener('click', () => copyText(cfg.discordId, '디스코드 ID(nurigam)가 복사되었습니다!'));
  }

  if (cfg.email) {
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.innerHTML = `
      <div class="channel-info">
        <h3>이메일 문의 <span class="channel-badge">수수료 0%</span></h3>
        <p>${cfg.email}</p>
      </div>
      <div class="channel-actions">
        <a class="btn btn-ghost btn-sm" href="mailto:${cfg.email}?subject=${encodeURIComponent('[누리감] 3D 소품 제작 의뢰 문의')}">메일 쓰기</a>
        <button class="btn btn-ghost btn-sm" type="button" id="copyEmailBtn">복사</button>
      </div>
    `;
    panel.appendChild(row);
    row.querySelector('#copyEmailBtn').addEventListener('click', () => copyText(cfg.email, '이메일 주소가 복사되었습니다!'));
  }

  if (cfg.crepeUrl) {
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.innerHTML = `
      <div class="channel-info">
        <h3>크레페 안전결제 <span class="channel-badge">카드 · 에스크로</span></h3>
        <p>커미션 전용 안전결제 창구로 신청</p>
      </div>
      <div class="channel-actions">
        <a class="btn btn-ghost btn-sm" href="${cfg.crepeUrl}" target="_blank" rel="noopener">크레페 바로가기</a>
      </div>
    `;
    panel.appendChild(row);
  }

  if (cfg.kmongUrl) {
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.innerHTML = `
      <div class="channel-info">
        <h3>크몽 안전결제 <span class="channel-badge">카드 · 안전거래</span></h3>
        <p>크몽 에스크로 안전결제로 안심하고 의뢰</p>
      </div>
      <div class="channel-actions">
        <a class="btn btn-ghost btn-sm" href="${cfg.kmongUrl}" target="_blank" rel="noopener">크몽에서 안전결제하기</a>
      </div>
    `;
    panel.appendChild(row);
  }

  if (cfg.boothUrl) {
    const row = document.createElement('div');
    row.className = 'channel-row';
    row.innerHTML = `
      <div class="channel-info">
        <h3>BOOTH 에셋 상점</h3>
        <p>기성품 3D 에셋 구경 및 즉시 구매</p>
      </div>
      <div class="channel-actions">
        <a class="btn btn-ghost btn-sm" href="${cfg.boothUrl}" target="_blank" rel="noopener">상점 보기</a>
      </div>
    `;
    panel.appendChild(row);
  }
})();
