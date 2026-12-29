export function initGuide({ profile: p, section, h, link, $ }) {
  const a = p.first === 'Adrija';
  section(
    'guide',
    'Portfolio guide',
    `<div class="panel"><label for="language">Language</label><select id="language"><option value="en-IN">English</option><option value="bn-IN">বাংলা</option><option value="hi-IN">हिन्दी</option></select>
 <p id="summary"></p><div id="topics" class="rail"></div><div id="thread" role="log" aria-live="polite"></div>
 <form id="conversation"><label for="prompt">Ask about the portfolio</label><input id="prompt" maxlength="320" required autocomplete="off"><button class="chip-link" id="send">Ask</button></form>
 <details><summary>Voice navigation</summary><p>Voice input may use your browser’s speech service. Tap Listen and say “open projects”, “open contact” or “open skills”.</p><button class="chip-link" id="speak">Listen</button><button class="chip-link" id="read">Read answer</button><p id="voice" role="status"></p></details></div>`,
  );
  const translations = [
    [
      p.bio,
      a ? 'আমি ক্লাউড প্রযুক্তি এবং ডেটা নিয়ে কাজ করি।' : 'আমি ওয়েব অ্যাপ এবং ডেভেলপার টুল তৈরি করি।',
      a ? 'मैं क्लाउड तकनीक और डेटा पर काम करती हूँ।' : 'मैं वेब ऐप और डेवलपर टूल बनाता हूँ।',
    ],
    ['Projects', 'প্রকল্প', 'प्रोजेक्ट'],
    ['Skills', 'দক্ষতা', 'कौशल'],
    ['Education', 'শিক্ষা', 'शिक्षा'],
    ['Contact', 'যোগাযোগ', 'संपर्क'],
    ['Badges', 'ব্যাজ', 'बैज'],
    ['Ask', 'জিজ্ঞাসা করুন', 'पूछें'],
    [
      'Choose a topic or type a project name.',
      'বিষয় বেছে নিন বা প্রকল্পের নাম লিখুন।',
      'विषय चुनें या प्रोजेक्ट का नाम लिखें।',
    ],
    ['Internships', 'ইন্টার্নশিপ', 'इंटर्नशिप'],
  ];
  const links = [
    '/pages/about.html',
    '/pages/projects.html',
    '/pages/skills.html',
    '/pages/journey.html',
    '/pages/contact.html',
    '/pages/lab.html#credentials',
    null,
    null,
    '/pages/recruiter.html',
  ];
  const lang = () => $('language').selectedIndex;
  const txt = (n) => translations[n][lang()];
  const normalize = (s) => s.toLowerCase().match(/[\p{L}\p{M}0-9]+/gu) || [];
  let last,
    answer = '';
  function respond(question) {
    const words = normalize(question);
    const synonyms = {
      school: ['university', 'diploma', 'studies', 'পড়াশোনা', 'কলেজ', 'कॉलेज', 'पढ़ाई'],
      projects: ['portfolio', 'built', 'build', 'প্রজেক্ট', 'কাজ', 'काम', 'परियोजना'],
      skills: ['programming', 'technology', 'stack', 'প্রযুক্তি', 'तकनीक'],
      contact: ['reach', 'email', 'ইমেল', 'ईमेल'],
      internship: ['opportunities', 'available', 'हायर', 'চাকরি'],
      badges: ['credentials', 'training', 'certification', 'সার্টিফিকেট', 'प्रमाणपत्र'],
    };
    for (const [key, variants] of Object.entries(synonyms))
      if (variants.some((w) => words.includes(w))) words.push(key);
    const turn = h('div', '', 'turn');
    turn.append(h('b', question));
    const topics = [
      ['about', 'who', 'background'],
      ['project', 'projects', 'work', 'portfolio'],
      ['technology', 'skills', 'languages', 'stack', 'technologies'],
      ['degree', 'college', 'education', 'school', 'study'],
      ['mail', 'contact', 'email', 'linkedin', 'reach'],
      ['badge', 'badges', 'certificates', 'certifications'],
      ['cv', 'resume', 'résumé'],
      [],
      ['hire', 'internship', 'job', 'internships', 'availability'],
    ];
    const topic = topics.findIndex((args, i) =>
      [...args, ...translations[i]].some((t) => words.includes(t.toLowerCase())),
    );
    const ranked = p.projects
      .map(([name, url]) => {
        const tokens = normalize(name);
        const score =
          tokens.reduce((n, w) => n + (words.includes(w) ? 4 : 0), 0) +
          normalize(p.descriptions[name].split('·')[0]).filter((w) => words.includes(w)).length;
        return { score, name, url };
      })
      .sort((x, y) => y.score - x.score);
    const project =
      ranked[0].score >= 1
        ? ranked[0]
        : topic < 0 && words.some((w) => ['it', 'that', 'architecture', 'details', 'more'].includes(w))
          ? last
          : null;
    last = project;
    const replies = [
      txt(0),
      p.work.map((w) => w.title).join(' · '),
      p.skills,
      'JIS School of Polytechnic · ' + p.degree,
      p.mail,
      p.count + ' Google Skills',
      p.name + ' · PDF',
      txt(7),
      [p.goal, 'ইন্টার্নশিপের জন্য উপলব্ধ', 'इंटर्नशिप के लिए उपलब्ध'][lang()],
    ];
    const details = project && p.descriptions[project.name];
    const translatedProject = lang() === 1 ? 'প্রযুক্তি ও নকশা · ' : 'तकनीक और डिज़ाइन · ';
    answer = project
      ? lang()
        ? translatedProject + details.split(' · ').slice(0, 2).join(' · ')
        : details
      : replies[topic] || txt(7);
    if (!project && topic === 3 && lang())
      answer = (lang() === 1 ? 'ডিপ্লোমা চলছে · ' : 'डिप्लोमा जारी है · ') + answer;
    if (!project && topic === 5 && lang()) answer = p.count + ' Google Skills ' + txt(5);
    const url = project?.url || (topic === 6 ? p.resume : links[topic]);
    turn.append(h('p', answer));
    if (url) turn.append(link((project?.name || (topic === 6 ? 'Résumé' : txt(topic))) + ' ↗', url));
    if (topic === 1 && !project) for (const w of p.work) turn.append(link(w.title, w.url));
    const thread = $('thread');
    thread.append(turn);
    if (thread.children.length > 5) thread.firstChild.remove();
    thread.scrollTop = thread.scrollHeight;
  }
  function change() {
    $('summary').parentElement.lang = $('language').value;
    $('conversation').querySelector('label').textContent = [
      'Ask about the portfolio',
      'পোর্টফোলিও নিয়ে প্রশ্ন করুন',
      'पोर्टफोलियो के बारे में पूछें',
    ][lang()];
    $('summary').textContent = txt(0) + ' ' + txt(7);
    $('send').textContent = txt(6);
    $('prompt').placeholder = txt(7);
    $('topics').replaceChildren(
      ...[1, 2, 3, 4, 5, 8].map((i) => {
        const b = h('button', txt(i), 'chip-link');
        b.onclick = () => respond(txt(i));
        return b;
      }),
    );
  }
  $('language').onchange = change;
  change();
  $('conversation').onsubmit = (e) => {
    e.preventDefault();
    respond($('prompt').value);
    $('prompt').value = '';
  };
  const API = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!API) {
    $('speak').disabled = true;
    $('voice').textContent = 'Voice input is unavailable here. Type your question above.';
  }
  $('speak').onclick = () => {
    const recognizer = new API();
    recognizer.lang = $('language').value;
    recognizer.onstart = () => {
      $('voice').textContent = 'Listening…';
      $('speak').disabled = true;
    };
    recognizer.onend = () => {
      $('speak').disabled = false;
      if ($('voice').textContent === 'Listening…') $('voice').textContent = 'Try again.';
    };
    recognizer.onerror = () => {
      $('voice').textContent = 'Voice input unavailable. Type your question above.';
    };
    recognizer.onresult = (e) => {
      const text = e.results[0][0].transcript;
      $('voice').textContent = text;
      const nav = text.toLowerCase().match(/^open (projects|skills|contact|about|lab)[.]?$/);
      if (nav) location.assign('/pages/' + nav[1] + '.html');
      else respond(text);
    };
    recognizer.start();
  };
  $('read').disabled = !window.speechSynthesis;
  $('read').onclick = () => {
    const voice = new SpeechSynthesisUtterance(answer || txt(0));
    voice.lang = $('language').value;
    speechSynthesis.cancel();
    speechSynthesis.speak(voice);
  };
}
