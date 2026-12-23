// Next Win & Solutions: small interactive parts of the website
const PHONE = "918817075615";

// 1. Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "Close" : "Menu";
});

// 2. Home page: 1,000 dots, one for each kiosk in the network
const canvas = document.querySelector("#kiosk-dots");
if (canvas) {
  const COLS = 40, ROWS = 25;
  const ctx = canvas.getContext("2d");
  let pointer = null;

  function draw() {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    const gap = width / COLS;
    for (let i = 0; i < COLS * ROWS; i++) {
      const x = (i % COLS + 0.5) * gap;
      const y = (Math.floor(i / COLS) + 0.5) * gap;
      const distance = pointer ? Math.hypot(pointer.x - x, pointer.y - y) : Infinity;
      const near = distance < gap * 4;
      ctx.fillStyle = near ? "#ff4b52" : "#a9aee0";
      ctx.beginPath();
      ctx.arc(x, y, gap * (near ? 0.36 : 0.22), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  canvas.addEventListener("pointermove", (e) => {
    pointer = { x: e.offsetX, y: e.offsetY };
    requestAnimationFrame(draw);
  });
  canvas.addEventListener("pointerleave", () => { pointer = null; draw(); });
  window.addEventListener("resize", draw);
  draw();
}

// 3. English / Hindi switch
const tabs = document.querySelectorAll(".tabs button");
tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute("aria-selected", active);
    document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
  });
}));

// 4. Enquiry form: checks the fields, then prepares a message to send
const form = document.querySelector("#enquiry");
if (form) {
  const ready = document.querySelector("#ready");

  // contact.html?topic=kiosk selects the matching option
  const topic = new URLSearchParams(location.search).get("topic");
  if (topic && form.topic.querySelector(`[value="${CSS.escape(topic)}"]`)) form.topic.value = topic;

  const rules = {
    name: (v) => v.length >= 2 || "Enter your name.",
    phone: (v) => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "").replace(/^\+91/, "")) || "Enter a 10-digit mobile number.",
    place: (v) => v.length >= 2 || "Enter your village, town or district.",
    topic: (v) => v !== "" || "Choose what you need.",
  };

  function check(field) {
    const result = rules[field](form[field].value.trim());
    const ok = result === true;
    form[field].setAttribute("aria-invalid", !ok);
    document.getElementById(`${field}-error`).textContent = ok ? "" : result;
    return ok;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const failed = Object.keys(rules).filter((field) => !check(field));
    if (failed.length) { form[failed[0]].focus(); return; }

    const lines = [
      "Enquiry from the Next Win website",
      `Name: ${form.name.value.trim()}`,
      `Phone: ${form.phone.value.trim()}`,
      `Place: ${form.place.value.trim()}`,
      `About: ${form.topic.selectedOptions[0].textContent}`,
    ];
    const extra = form.message.value.trim();
    if (extra) lines.push(`Message: ${extra}`);
    const text = lines.join("\n");

    document.querySelector("#preview").textContent = text;
    document.querySelector("#send-whatsapp").href = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
    document.querySelector("#send-sms").href = `sms:+${PHONE}?body=${encodeURIComponent(text)}`;
    form.hidden = true;
    ready.hidden = false;
    ready.focus({ preventScroll: true });
    ready.scrollIntoView();
  });

  document.querySelector("#edit").addEventListener("click", () => {
    ready.hidden = true;
    form.hidden = false;
    form.elements["name"].focus();
  });
}
