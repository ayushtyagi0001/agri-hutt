(function(){
  const STORAGE_KEY = 'agriHuttRegister';
  const SEED_DATA = [
    { id:'seed1', name:"Ram Bahadur", village:"Rampur", skill:"Harvesting", exp:8, contact:"9876500001", verified:true, code:null },
    { id:'seed2', name:"Sita Devi", village:"Rampur", skill:"Sowing / Transplanting", exp:5, contact:"9876500002", verified:true, code:null },
    { id:'seed3', name:"Mohan Lal", village:"Sonipat Kalan", skill:"Ploughing", exp:12, contact:"9876500003", verified:true, code:null },
    { id:'seed4', name:"Geeta Kumari", village:"Rampur", skill:"General Labour", exp:2, contact:"9876500004", verified:true, code:null },
    { id:'seed5', name:"Suresh Yadav", village:"Bilaspur", skill:"Irrigation", exp:6, contact:"9876500005", verified:true, code:null },
    { id:'seed6', name:"Kamla Bai", village:"Bilaspur", skill:"Livestock Care", exp:9, contact:"9876500006", verified:true, code:null },
    { id:'seed7', name:"Anil Kumar", village:"Sonipat Kalan", skill:"Spraying", exp:4, contact:"9876500007", verified:true, code:null },
    { id:'seed8', name:"Radha Rani", village:"Rampur", skill:"Harvesting", exp:3, contact:"9876500008", verified:true, code:null }
  ];

  const SKILL_ICONS = {
    "Harvesting":"🌾", "Ploughing":"🚜", "Sowing / Transplanting":"🌱",
    "Irrigation":"💧", "Spraying":"🧴", "Livestock Care":"🐄", "General Labour":"🧑‍🌾"
  };

  const TRANSLATIONS = {
    en:{
      nav_find:"Find Labour", nav_register:"Register Labour", nav_helpline:"Helpline",
      storage_notice:"📱 This demo saves entries in this browser only, so they won't appear on other people's phones yet. A shared online register is the next step."
    },
    hi:{
      nav_find:"मज़दूर खोजें", nav_register:"मज़दूर पंजीकरण", nav_helpline:"हेल्पलाइन",
      storage_notice:"📱 यह डेमो केवल इस ब्राउज़र में एंट्री सेव करता है, इसलिए यह अभी दूसरे फोन पर नहीं दिखेगा। एक साझा ऑनलाइन रजिस्टर अगला कदम है।"
    }
  };

  function loadData(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw){ return JSON.parse(raw); }
    }catch(e){ console.warn('Could not read saved register:', e); }
    return SEED_DATA.slice();
  }

  function saveData(){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(labourData)); }
    catch(e){ console.warn('Could not save register:', e); }
  }

  let labourData = loadData();
  let revealedIds = new Set();

  const listEl = document.getElementById('labourList');
  const filterSkill = document.getElementById('filterSkill');
  const filterVillage = document.getElementById('filterVillage');
  const filterMinExp = document.getElementById('filterMinExp');

  function formatTel(num){ return num.replace(/\D/g,''); }
  function maskNumber(num){ return num.slice(0,5) + ' ×××' + num.slice(-2); }
  function escapeHtml(str){
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderList(){
    const skill = filterSkill.value.trim().toLowerCase();
    const village = filterVillage.value.trim().toLowerCase();
    const minExp = parseFloat(filterMinExp.value) || 0;

    const rows = labourData.filter(w => {
      const matchesSkill = !skill || w.skill.toLowerCase() === skill;
      const matchesVillage = !village || w.village.toLowerCase().includes(village);
      const matchesExp = w.exp >= minExp;
      return matchesSkill && matchesVillage && matchesExp;
    });

    if(rows.length === 0){
      listEl.innerHTML = '<div class="empty-state">No workers match these filters yet. Try widening the search, or add an entry from the register form below.</div>';
      return;
    }

    listEl.innerHTML = rows.map((w, i) => {
      const icon = SKILL_ICONS[w.skill] || '🧑‍🌾';
      const badge = w.verified
        ? '<span class="badge badge-verified">✔ Verified</span>'
        : '<span class="badge badge-pending">Pending</span>';
      const isRevealed = revealedIds.has(w.id);
      const callBtn = isRevealed
        ? `<a class="row-call" href="tel:${formatTel(w.contact)}">Call ${w.contact}</a>`
        : `<button class="row-call masked" type="button" data-reveal="${w.id}">Show number</button>`;
      return `
      <div class="ledger-row">
        <span class="row-index">${String(i+1).padStart(2,'0')}</span>
        <span class="row-name">${escapeHtml(w.name)}<small>${escapeHtml(w.village)}</small>${badge}</span>
        <span><span class="skill-tag"><span class="skill-icon">${icon}</span>${escapeHtml(w.skill)}</span></span>
        <span class="row-exp">${w.exp} yr${w.exp === 1 ? '' : 's'} exp.</span>
        <span></span>
        ${callBtn}
      </div>`;
    }).join('');

    listEl.querySelectorAll('[data-reveal]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        revealedIds.add(btn.getAttribute('data-reveal'));
        renderList();
      });
    });
  }

  filterSkill.addEventListener('change', renderList);
  filterVillage.addEventListener('input', renderList);
  filterMinExp.addEventListener('input', renderList);

  // Registration form
  const form = document.getElementById('registerForm');
  const confirmMsg = document.getElementById('confirmMsg');
  const codeBox = document.getElementById('codeBox');
  const removalCodeEl = document.getElementById('removalCode');
  const contactInput = document.getElementById('regContact');
  const dupWarning = document.getElementById('dupWarning');

  contactInput.addEventListener('input', ()=>{
    const val = contactInput.value.trim();
    const exists = labourData.some(w => w.contact === val);
    dupWarning.style.display = (val.length === 10 && exists) ? 'block' : 'none';
  });

  function generateCode(){
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'AH-';
    for(let i=0;i<4;i++){ code += chars[Math.floor(Math.random()*chars.length)]; }
    return code;
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const code = generateCode();
    const entry = {
      id: 'w' + Date.now(),
      name: document.getElementById('regName').value.trim(),
      village: document.getElementById('regVillage').value.trim(),
      skill: document.getElementById('regSkill').value,
      exp: parseFloat(document.getElementById('regExp').value) || 0,
      contact: contactInput.value.trim(),
      verified: false,
      code: code
    };
    if(!entry.name || !entry.village || !entry.skill || !entry.contact) return;

    labourData.unshift(entry);
    saveData();
    renderList();

    confirmMsg.classList.add('show');
    removalCodeEl.textContent = code;
    codeBox.style.display = 'block';
    form.reset();
    dupWarning.style.display = 'none';
    clearTimeout(window.__confirmTimeout);
    window.__confirmTimeout = setTimeout(()=> confirmMsg.classList.remove('show'), 5000);
  });

  // Self-service removal
  document.getElementById('removeBtn').addEventListener('click', function(){
    const input = document.getElementById('removeCodeInput');
    const val = input.value.trim().toUpperCase();
    const idx = labourData.findIndex(w => w.code === val);
    if(idx === -1){
      alert('No listing found with that code. Double-check it and try again.');
      return;
    }
    const removedName = labourData[idx].name;
    labourData.splice(idx, 1);
    saveData();
    renderList();
    input.value = '';
    alert(removedName + '\'s listing has been removed.');
  });

  // Language toggle
  let currentLang = 'en';
  document.getElementById('langToggle').addEventListener('click', function(){
    currentLang = currentLang === 'en' ? 'hi' : 'en';
    this.textContent = currentLang === 'en' ? 'हिंदी' : 'English';
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const key = el.getAttribute('data-i18n');
      if(TRANSLATIONS[currentLang][key]) el.textContent = TRANSLATIONS[currentLang][key];
    });
  });

  // Dismiss storage notice
  document.getElementById('dismissNotice').addEventListener('click', function(){
    document.getElementById('storageNotice').classList.add('hidden');
  });

  renderList();
})();
