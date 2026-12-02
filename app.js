const find = selector => document.querySelector(selector);
let selected = programs[0];
function renderResult() {
  const p = selected;
  find('#result').innerHTML = p ? `<p class="eyebrow">선택한 제도</p><h3>${p.title}</h3><p>${p.purpose}</p>
    <dl><div><dt>신청·청구</dt><dd>${p.apply}</dd></div><div><dt>심사·판정</dt><dd>${p.review}</dd></div>
    <div><dt>병원 서류</dt><dd>${p.form}</dd></div><div><dt>진행 순서</dt><dd>${p.flow}</dd></div></dl>
    <p class="note">${p.note}</p>${p.source ? `<a class="official" href="${p.source}" target="_blank" rel="noopener">${p.link} (새 창)</a>` : ""}<div><button type="button" class="secondary result-check" data-id="${p.id}">준비 목록 보기</button> <button type="button" class="secondary result-detail" data-id="${p.id}">병원 서류·재평가·혜택</button></div><a class="official" href="guides/${p.id}.html">제도별 상세 페이지</a>` :
    '<h3>검색 결과 없음</h3><p>다른 검색어를 입력하거나 검색어를 지워 전체 제도를 보세요.</p>';
  for (const button of document.querySelectorAll('.choice')) {
    button.setAttribute('aria-pressed', button.dataset.id === p?.id);
  }
}

function renderChoices() {
  const normalize = value => value.toLowerCase().replace(/[\s·-]/g, '');
  const terms = find('#filter').value.trim().split(/\s+/).map(normalize).filter(Boolean);
  const matches = programs.filter(p => {
    const searchable = normalize([p.title, p.situation, p.purpose, p.apply, p.review, p.form, p.note].join(' '));
    return terms.every(term => searchable.includes(term));
  });
  if (!matches.includes(selected)) selected = matches[0];
  find('#choices').innerHTML = matches.map(p =>
    `<button class="choice" data-id="${p.id}">${p.title}<small>${p.situation}</small></button>`).join('');
  renderResult();
}

find('#rows').innerHTML = programs.map(p => `<tr><th scope="row"><button class="table-link" data-id="${p.id}">${p.title}</button></th><td>${p.apply}</td><td>${p.form}</td></tr>`).join('');
find('#agency-list').innerHTML = agencies.map(([name, summary, url, phone, label]) =>
  `<article class="source"><h3>${name}</h3><p>${summary}</p><a href="${url}" target="_blank" rel="noopener">${label || "공식 안내"} (새 창)</a>${phone ? `<p class="agency-phone"><a href="tel:${phone.replaceAll("-", "")}">상담전화 ${phone}</a></p>` : ""}</article>`).join('');

find('#filter').addEventListener('input', renderChoices);
find('#choices').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  selected = programs.find(p => p.id === button.dataset.id);
  renderResult();
});
function openProgram(id) {
  find('#filter').value = '';
  selected = programs.find(p => p.id === id);
  renderChoices();
  find(`.choice[data-id="${id}"]`).focus({preventScroll:true});
  find('#choices').scrollIntoView({block:'nearest'});
}

find('#rows').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) openProgram(button.dataset.id);
});

find('#guide-options').innerHTML = programs.map(p =>
  `<label><input type="checkbox" name="situation" value="${p.id}">${p.situation}</label>`).join('');
find('#guide-form').addEventListener('submit', event => {
  event.preventDefault();
  const ids = new FormData(event.currentTarget).getAll('situation');
  const related = programs.filter(p => ids.includes(p.id));
  find('#guide-results').innerHTML = related.length ?
    `<p>상황에 맞춰 먼저 확인할 제도입니다. 신청 요건은 각 제도 안내에서 확인하세요.</p><div class="actions">${related.map(p =>
      `<button type="button" class="secondary" data-id="${p.id}">${p.title}</button>`).join('')}</div>` :
    '<p>해당하는 상황을 한 가지 이상 선택하세요.</p>';
});
find('#guide-results').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) openProgram(button.dataset.id);
});

const outsideLink = ([type, label, url]) =>
  `<li><span class="resource-type">${type}</span><a href="${url}" target="_blank" rel="noopener">${label}<span class="sr-only"> (새 창)</span></a></li>`;

const formFilter = find('#form-filter');
formFilter.insertAdjacentHTML('beforeend', programs.map(p =>
  `<option value="${p.id}">${p.title}</option>`).join(''));

function renderForms() {
  const matching = programs.filter(p => formFilter.value === 'all' || formFilter.value === p.id);
  find('#form-count').textContent = `${matching.length}개 제도`;
  find('#form-list').innerHTML = matching.map(p => `<article class="source form-card">
    <h3>${p.title}</h3>
    <dl><div><dt>제출처</dt><dd>${p.apply}</dd></div><div><dt>병원 서류</dt><dd>${p.form}</dd></div></dl>
    ${p.id === 'private' ? '<p>가입한 보험사에 전용 청구서와 진단서 요건을 요청하세요.</p>' : ''}
    ${p.source ? `<ul class="resource-links">${[[resourceTypes[p.id], p.link, p.source], ...(formResources[p.id] || [])].map(outsideLink).join('')}</ul>` : ""}
    ${p.id === 'devices' ? '<a class="related-resource" href="#device-support">복지용구·지역 보조기기 상담 안내</a>' : ''}
    </article>`).join('');
}
formFilter.addEventListener('change', renderForms);
renderForms();

const detailSelector = find('#detail-program');
detailSelector.innerHTML = programs.map(p =>
  `<option value="${p.id}">${p.title}</option>`).join('');

function renderProgramDetails() {
  const program = programs.find(p => p.id === detailSelector.value);
  const detail = programDetails[program.id];
  const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
  find('#detail-content').innerHTML = `
    <div class="detail-heading"><h3>${program.title}</h3><p><strong>접수·청구처</strong> ${program.apply}</p></div>
    <div class="detail-grid">
      <section><h4>병원에서 준비할 서류</h4><dl>${detail.records.map(([name, summary]) =>
        `<dt>${name}</dt><dd>${summary}</dd>`).join('')}</dl></section>
      <section><h4>재평가·갱신·상태 변경</h4>${list(detail.review)}</section>
      <section><h4>인정 후 적용되는 지원</h4>${list(detail.benefits)}</section>
    </div>
    ${detail.refs.length ? `<div class="detail-references"><h4>관련 공식 자료</h4><ul>${detail.refs.map(([label,url]) =>
      `<li><a href="${url}" target="_blank" rel="noopener">${label}<span class="sr-only"> (새 창)</span></a></li>`).join('')}</ul></div>` : ''}
  `;
}

detailSelector.addEventListener('change', renderProgramDetails);
find('#result').addEventListener('click', event => {
  const button = event.target.closest('.result-detail');
  if (!button) return;
  detailSelector.value = button.dataset.id;
  renderProgramDetails();
  detailSelector.focus({preventScroll:true});
  find('#program-details').scrollIntoView();
});
renderProgramDetails();

const checklist = find('#check-program');
checklist.insertAdjacentHTML('beforeend', programs.map(p => `<option value="${p.id}">${p.title}</option>`).join(''));
const progressByProgram = new Map();
const checks = () => [...document.querySelectorAll('#check-items input')];
function updateProgress() {
  const state = checks().map(check => check.checked);
  progressByProgram.set(checklist.value, state);
  const count = state.filter(Boolean).length;
  find('#progress').textContent = `${count} / ${state.length} 완료`;
  find('#bar').max = state.length;
  find('#bar').value = count;
}

function renderChecklist() {
  const id = checklist.value;
  const program = programs.find(p => p.id === id);
  const items = program ? [
    `신청하거나 청구할 곳을 확인했습니다. (${program.apply})`,
    `병원에 요청할 서류를 확인했습니다. (${program.form})`,
    ...specificChecks[id],
    commonChecks[4]
  ] : commonChecks;
  const prior = progressByProgram.get(id) || [];
  find('#check-items').innerHTML = items.map((item, index) =>
    `<label><input type="checkbox"${prior[index] ? ' checked' : ''}> ${item}</label>`).join('');
  updateProgress();
}

checklist.addEventListener('change', renderChecklist);
find('#check-items').addEventListener('change', updateProgress);
find('#result').addEventListener('click', event => {
  const button = event.target.closest('.result-check');
  if (!button) return;
  checklist.value = button.dataset.id;
  renderChecklist();
  checklist.focus({preventScroll:true});
  find('#check').scrollIntoView();
});
find('#reset').addEventListener('click', () => {
  for (const check of checks()) check.checked = false;
  updateProgress();
});
find('#print').addEventListener('click', () => {
  document.body.classList.add('print-check');
  window.print();
});
window.addEventListener('afterprint', () => document.body.classList.remove('print-check'));

find('#contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const message = find('#message');
  if (!message.value.trim()) {
    message.setCustomValidity('문의 내용을 입력해 주세요.');
    message.reportValidity();
    return;
  }
  const recipient = find('.contact-address').href;
  const subject = encodeURIComponent(`[장애·장해 신청 가이드] ${find('#topic').value}`);
  const body = encodeURIComponent(message.value.trim().replace(/\r?\n/g, '\r\n'));
  window.location.href = `${recipient}?subject=${subject}&body=${body}`;
});
find('#message').addEventListener('input', event => event.target.setCustomValidity(''));

renderChoices();
renderChecklist();
