// Mobile navigation and footer year
document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Highlight the navigation link for the current page.
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(opened));
    });
    const closeMenu = () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); };
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".site-header")) closeMenu(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 1280) closeMenu(); });
  }

  // Quiz: 10 questions, answer review, and score calculation
  const quizForm = document.getElementById("quiz-form");
  const questionsContainer = document.getElementById("questions");
  const result = document.getElementById("quiz-result");
  if (quizForm && questionsContainer && result) {
    const questions = [
      {q:"What does HTML stand for?", a:["HyperText Markup Language","HighText Machine Language","HyperTool Multi Language"], c:0, e:"HTML signifie HyperText Markup Language."},
      {q:"Which tag creates a hyperlink?", a:["<link>","<a>","<href>"], c:1, e:"The <a> tag creates a link."},
      {q:"Which attribute provides alternative text for an image?", a:["title","src","alt"], c:2, e:"The alt attribute describes the image."},
      {q:"Which language is used to style a web page?", a:["CSS","SQL","Python"], c:0, e:"CSS controls the visual presentation."},
      {q:"Which CSS property changes text color?", a:["font-style","color","background"], c:1, e:"The color property sets the text color."},
      {q:"Which tag represents the main content?", a:["<main>","<footer>","<aside>"], c:0, e:"The <main> tag contains the main content."},
      {q:"Which keyword declares a reassignable variable in JavaScript?", a:["const","let","static"], c:1, e:"let declares a variable whose value can change."},
      {q:"Which method selects an element by its ID?", a:["getElementById()","queryClass()","selectId()"], c:0, e:"document.getElementById() selects an element by its ID."},
      {q:"Which event is triggered when an element is clicked?", a:["change","hover","click"], c:2, e:"The click event is triggered when an element is clicked."},
      {q:"What is GitHub used for?", a:["Host and share code","Replace HTML","Create databases"], c:0, e:"GitHub hosts Git repositories and supports collaboration."}
    ];

    questionsContainer.innerHTML = questions.map((item, i) => `
      <fieldset class="question">
        <legend><h3>${i + 1}. ${item.q}</h3></legend>
        ${item.a.map((answer, j) => `
          <label class="option"><input type="radio" name="q${i}" value="${j}" required> ${answer.replaceAll("<","&lt;").replaceAll(">","&gt;")}</label>
        `).join("")}
      </fieldset>
    `).join("");

    quizForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(quizForm);
      let score = 0;
      const corrections = questions.map((item, i) => {
        const chosen = Number(data.get(`q${i}`));
        const ok = chosen === item.c;
        if (ok) score++;
        return `<p class="${ok ? "correct" : "incorrect"}">${i + 1}. ${ok ? "Correct!" : "Incorrect."} ${item.e}</p>`;
      });
      result.innerHTML = `<h2>Your Score: ${score} / ${questions.length}</h2><p>${score >= 8 ? "Excellent work!" : score >= 5 ? "Good effort, keep practicing." : "Keep studying, you will improve!"}</p><h3>Answer Review</h3>${corrections.join("")}`;
      result.classList.add("show");
      result.scrollIntoView({behavior:"smooth", block:"start"});
    });

    quizForm.addEventListener("reset", () => {
      result.classList.remove("show");
      result.innerHTML = "";
    });
  }

  // Contact form: prepares an email in the visitor's email application.
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(contactForm);
      const subject = encodeURIComponent(form.get("subject"));
      const body = encodeURIComponent(`Name: ${form.get("name")}\\nEmail: ${form.get("email")}\\n\\n${form.get("message")}`);
      document.getElementById("contact-status").textContent = "Your email application will open.";
      window.location.href = `mailto:lajmiahmed175@gmail.com?subject=${subject}&body=${body}`;
    });
  }
});

// ==========================================================
// Minecraft liveliness: scroll reveal, floating XP orbs,
// and "block breaking" particles when you click with the pickaxe.
// ==========================================================
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  // 1) Scroll reveal
  const targets = document.querySelectorAll(
    ".info-card, .experience-card, .project-card, .timeline-item, .question, .testimonial, .callout, .media-card, .table-wrap, .section-heading"
  );
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.animationDelay = (i % 3) * 90 + "ms";
      io.observe(el);
    });
  }

  // 2) Floating XP orbs in the background
  const orbCount = window.innerWidth < 700 ? 6 : 9;
  for (let i = 0; i < orbCount; i++) {
    const orb = document.createElement("span");
    orb.className = "xp-orb" + (i % 4 === 0 ? " gold" : "");
    orb.style.left = Math.random() * 100 + "vw";
    orb.style.setProperty("--dur", 10 + Math.random() * 12 + "s");
    orb.style.setProperty("--delay", -Math.random() * 20 + "s");
    orb.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
    document.body.appendChild(orb);
  }

  // 3) Click = break a block: pixel particles + "+1 XP"
  const colors = ["#5fa334", "#8fdc58", "#5b3a21", "#3b2514", "#8b8b8b", "#4aedd9"];
  document.addEventListener("click", (e) => {
    if (document.querySelectorAll(".block-bit").length > 40) return;
    for (let i = 0; i < 8; i++) {
      const bit = document.createElement("span");
      bit.className = "block-bit";
      bit.style.background = colors[Math.floor(Math.random() * colors.length)];
      bit.style.left = e.clientX - 4 + "px";
      bit.style.top = e.clientY - 4 + "px";
      document.body.appendChild(bit);
      const angle = Math.random() * Math.PI * 2;
      const dist = 25 + Math.random() * 45;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 15;
      bit.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx * 1.1}px, ${dy + 45}px)`, opacity: 0 }
        ],
        { duration: 600 + Math.random() * 300, easing: "steps(8)" }
      ).onfinish = () => bit.remove();
    }
    const xp = document.createElement("span");
    xp.className = "xp-pop";
    xp.textContent = "+1 XP";
    xp.style.left = e.clientX + 8 + "px";
    xp.style.top = e.clientY - 18 + "px";
    document.body.appendChild(xp);
    setTimeout(() => xp.remove(), 900);
  });

  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("paused", document.hidden);
  });
})();


// Mischievous profile avatar: dodge the cursor and deliver polite roasts.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || document.querySelector('.escape-avatar')) return;
  const avatar = document.createElement('div');
  avatar.className = 'escape-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.innerHTML = '<div class="escape-bubble"></div><img src="assets/images/avatar.png" alt="">';
  document.body.appendChild(avatar);
  const bubble = avatar.querySelector('.escape-bubble');
  const taunts = [
    'Nice try. Your reflexes are still loading.',
    'Respectfully, that was a bold misclick.',
    'Almost got me! I admire the confidence.',
    'Good effort. The mouse deserves a break too.',
    'You are quick! I am simply quicker. No hard feelings.',
    'That cursor has big plans and questionable aim.',
    'I would stay still, but where is the fun in that?',
    'A valiant attempt. Truly. Unsuccessful, though.',
    'You are getting warmer. I am getting gone.',
    'Please accept this dodge as constructive feedback.'
  ];
  let x=Math.max(24,innerWidth-110), y=Math.max(100,innerHeight-120), tx=x, ty=y, lastTaunt=0, bubbleTimer;
  const place=()=>{avatar.style.transform=`translate3d(${x}px,${y}px,0)`;}; place();
  function showTaunt(){
    const now=Date.now(); if(now-lastTaunt<650)return; lastTaunt=now;
    bubble.textContent=taunts[Math.floor(Math.random()*taunts.length)];
    avatar.classList.add('talking'); clearTimeout(bubbleTimer);
    bubbleTimer=setTimeout(()=>avatar.classList.remove('talking'),2400);
  }
  function dodge(px,py){
    const dx=x+31-px, dy=y+31-py, d=Math.hypot(dx,dy); if(d>165)return;
    const angle=Math.atan2(dy||Math.random()-.5,dx||Math.random()-.5)+(Math.random()-.5)*.9;
    const jump=190+Math.random()*170;
    tx=Math.min(innerWidth-72,Math.max(8,x+Math.cos(angle)*jump));
    ty=Math.min(innerHeight-76,Math.max(80,y+Math.sin(angle)*jump));
    if(Math.hypot(tx-px,ty-py)<180){tx=Math.random()*Math.max(1,innerWidth-80);ty=90+Math.random()*Math.max(1,innerHeight-180);}
    avatar.classList.add('is-running'); showTaunt();
  }
  document.addEventListener('pointermove',e=>dodge(e.clientX,e.clientY),{passive:true});
  document.addEventListener('pointerdown',e=>dodge(e.clientX,e.clientY),{passive:true});
  function animate(){
    x+=(tx-x)*.075; y+=(ty-y)*.075;
    if(Math.abs(tx-x)<2&&Math.abs(ty-y)<2)avatar.classList.remove('is-running');
    place(); requestAnimationFrame(animate);
  }
  animate();
  addEventListener('resize',()=>{tx=Math.min(tx,innerWidth-76);ty=Math.min(ty,innerHeight-80);});
})();
