(function () {
  const cfg = window.NURIGAM_CONFIG || {};

  // 1. Toast 알림 및 클립보드 복사
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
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

  // 2. 탭 전환 (포트폴리오 / 의뢰 안내)
  const tabBtns = document.querySelectorAll('.tab-btn');
  const panels = {
    portfolio: document.getElementById('panel-portfolio'),
    commission: document.getElementById('panel-commission')
  };

  function switchTab(tabName, scrollTop) {
    const target = panels[tabName] ? tabName : 'portfolio';
    tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    Object.keys(panels).forEach((key) => {
      panels[key].classList.toggle('active', key === target);
    });
    if (history.replaceState) {
      history.replaceState(null, '', target === 'commission' ? '#commission' : '#portfolio');
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab, false));
  });

  document.getElementById('goCommissionBtn').addEventListener('click', () => {
    switchTab('commission', false);
    const contactEl = document.getElementById('contact-section');
    if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
  });

  if (window.location.hash === '#commission') {
    switchTab('commission', false);
  }

  // 상단 BOOTH 링크 동기화
  const headerBooth = document.getElementById('headerBoothLink');
  if (cfg.boothUrl) {
    headerBooth.href = cfg.boothUrl;
  } else {
    headerBooth.style.display = 'none';
  }

  // 3. 포트폴리오 필터
  const pills = document.querySelectorAll('.pill');
  const cards = document.querySelectorAll('.shot-card');
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // 4. 라이트박스 모달 (실제 작동 영상 + 대표 이미지 전환 지원)
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxVideo = document.getElementById('lightboxVideo');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxScope = document.getElementById('lightboxScope');
  const lightboxFormat = document.getElementById('lightboxFormat');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxCommissionBtn = document.getElementById('lightboxCommissionBtn');
  const mediaToggle = document.getElementById('mediaToggle');
  const showVideoBtn = document.getElementById('showVideoBtn');
  const showImgBtn = document.getElementById('showImgBtn');

  function showVideoMode() {
    lightboxImg.style.display = 'none';
    lightboxVideo.style.display = 'block';
    showVideoBtn.classList.add('active');
    showImgBtn.classList.remove('active');
    lightboxVideo.volume = 0.4;
    lightboxVideo.muted = false;
    const playPromise = lightboxVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // 브라우저 정책으로 유음 자동재생이 차단되면 음소거 재생으로 자동 전환
        lightboxVideo.muted = true;
        lightboxVideo.play().catch(() => {});
      });
    }
  }

  function showImageMode() {
    lightboxVideo.pause();
    lightboxVideo.style.display = 'none';
    lightboxImg.style.display = 'block';
    showVideoBtn.classList.remove('active');
    showImgBtn.classList.add('active');
  }

  function closeLightbox() {
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxVideo.load();
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  showVideoBtn.addEventListener('click', showVideoMode);
  showImgBtn.addEventListener('click', showImageMode);

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const videoSrc = card.dataset.video || '';
      lightboxImg.src = card.dataset.img;
      lightboxImg.alt = card.dataset.title;
      lightboxTitle.textContent = card.dataset.title;
      lightboxScope.textContent = card.dataset.scope || '';
      lightboxFormat.textContent = card.dataset.format || '';
      lightboxDesc.textContent = card.dataset.desc || '';

      if (videoSrc) {
        lightboxVideo.src = videoSrc;
        lightboxVideo.volume = 0.4;
        lightboxVideo.muted = false;
        mediaToggle.style.display = 'flex';
        showVideoMode();
      } else {
        lightboxVideo.removeAttribute('src');
        mediaToggle.style.display = 'none';
        showImageMode();
      }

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

  lightboxCommissionBtn.addEventListener('click', () => {
    closeLightbox();
    switchTab('commission', true);
  });

  // 5. 규정 아코디언
  document.querySelectorAll('.policy-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.policy-item').classList.toggle('open');
    });
  });

  // 6. 문의 양식 복사 버튼 (화면 미리보기 텍스트와 100% 동일)
  const inquiryPreviewEl = document.getElementById('inquiryPreviewText');
  document.getElementById('copyGuideBtn').addEventListener('click', () => {
    const text = inquiryPreviewEl ? inquiryPreviewEl.textContent.trim() : '';
    copyText(text, '문의 양식이 클립보드에 복사되었습니다.');
  });

  // 7. 문의 및 연결 채널 렌더링 (단일 무채색 통일)
  const panel = document.getElementById('channelPanel');

  if (cfg.discordId || cfg.discordInviteUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-info">
        <h3>디스코드 직접 문의</h3>
        <p>${cfg.discordId ? `ID: ${cfg.discordId} · 친구 추가 후 1:1 메시지 문의` : '디스코드로 문의 및 컨펌 진행'}</p>
      </div>
      <div class="channel-btns">
        ${cfg.discordId ? `<button class="btn btn-outline btn-sm" type="button" id="copyDiscordBtn">ID 복사</button>` : ''}
        ${cfg.discordInviteUrl ? `<a class="btn btn-outline btn-sm" href="${cfg.discordInviteUrl}" target="_blank" rel="noopener">서버 입장</a>` : ''}
      </div>
    `;
    panel.appendChild(card);
    const btn = card.querySelector('#copyDiscordBtn');
    if (btn) btn.addEventListener('click', () => copyText(cfg.discordId, '디스코드 ID가 복사되었습니다.'));
  }

  if (cfg.email) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-info">
        <h3>이메일 직접 문의</h3>
        <p>${cfg.email}</p>
      </div>
      <div class="channel-btns">
        <button class="btn btn-outline btn-sm" type="button" id="copyEmailBtn">주소 복사</button>
      </div>
    `;
    panel.appendChild(card);
    card.querySelector('#copyEmailBtn').addEventListener('click', () => copyText(cfg.email, '이메일 주소가 복사되었습니다.'));
  }

  if (cfg.crepeUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-info">
        <h3>크레페 안전결제</h3>
        <p>커미션 전용 안전결제 창구</p>
      </div>
      <div class="channel-btns">
        <a class="btn btn-outline btn-sm" href="${cfg.crepeUrl}" target="_blank" rel="noopener">바로가기</a>
      </div>
    `;
    panel.appendChild(card);
  }

  if (cfg.kmongUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-info">
        <h3>크몽 안전결제</h3>
        <p>카드 결제 및 에스크로 안전거래</p>
      </div>
      <div class="channel-btns">
        <a class="btn btn-outline btn-sm" href="${cfg.kmongUrl}" target="_blank" rel="noopener">크몽 바로가기</a>
      </div>
    `;
    panel.appendChild(card);
  }

  if (cfg.boothUrl) {
    const card = document.createElement('div');
    card.className = 'channel-card';
    card.innerHTML = `
      <div class="channel-info">
        <h3>BOOTH 에셋 상점</h3>
        <p>기성품 3D 에셋 구경 및 구매</p>
      </div>
      <div class="channel-btns">
        <a class="btn btn-outline btn-sm" href="${cfg.boothUrl}" target="_blank" rel="noopener">상점 보기</a>
      </div>
    `;
    panel.appendChild(card);
  }
})();
