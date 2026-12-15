/* Wanted: rotating taglines (letter decode), save contact, share,
   card spotlight, wall torch, call button copies number on desktop. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var body = document.body;

  // Men and kids lines take turns. Kids lines glow silver, men lines gold.
  var LINES = [
    ["Dressed to be wanted.", "men"],
    ["Little legends. Big style.", "kids"],
    ["Every eye. On you.", "men"],
    ["Tiny suits. Huge swagger.", "kids"],
    ["Sharp fits. Sharper men.", "men"],
    ["Born to be wanted.", "kids"],
    ["Father and son. Both wanted.", "men"],
    ["Luxury, in small sizes.", "kids"],
    ["Walk in. Walk out wanted.", "men"]
  ];
  var GLYPHS = "WANTED#$&*+=?";
  var el = document.querySelector(".tagline");
  var i = 0, raf = null;

  function show(line) {
    var text = line[0];
    el.dataset.tone = line[1];
    cancelAnimationFrame(raf);
    if (reduce) { el.textContent = text; return; }
    var start = performance.now(), dur = 900;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1), done = Math.floor(p * text.length), html = "";
      for (var k = 0; k < text.length; k++) {
        var c = text[k];
        html += (k < done || c === " ") ? c : '<span class="ch">' + GLYPHS[(Math.random() * GLYPHS.length) | 0] + "</span>";
      }
      el.innerHTML = html;
      if (p < 1) raf = requestAnimationFrame(tick); else el.textContent = text;
    })(start);
  }

  setTimeout(function () {
    show(LINES[0]);
    setInterval(function () { i = (i + 1) % LINES.length; show(LINES[i]); }, 3400);
  }, reduce ? 0 : 1800);

  var toastEl = document.querySelector(".toast"), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2000);
  }

  /* Save contact: builds a vCard so the store lands in their phonebook.
     Both store numbers are included. */
  document.getElementById("save").addEventListener("click", function () {
    var vcf = ["BEGIN:VCARD", "VERSION:3.0", "FN:Wanted - Mens & Kids Wear", "ORG:Wanted",
      "TEL;TYPE=WORK,VOICE:+919966306657", "TEL;TYPE=WORK,VOICE:+919347255049", "URL:" + location.href, "END:VCARD"].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([vcf], { type: "text/vcard" }));
    a.download = "Wanted.vcf";
    document.body.appendChild(a); a.click(); a.remove();
    toast("Contact saved");
  });

  /* Share: native share sheet on phones, copy link on desktop */
  document.getElementById("share").addEventListener("click", function () {
    var data = { title: "Wanted", text: "Mens wear & luxury kids wear. Check out Wanted:", url: location.href };
    if (navigator.share) navigator.share(data).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { toast("Link copied"); });
  });

  /* Card spotlight + wall torch (mouse only) */
  if (fine) {
    document.querySelectorAll(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
    var torch = document.querySelector(".torch");
    addEventListener("pointermove", function (e) {
      body.classList.add("torch-on");
      torch.style.setProperty("--tx", e.clientX + "px");
      torch.style.setProperty("--ty", e.clientY + "px");
    });
    document.addEventListener("pointerleave", function () { body.classList.remove("torch-on"); });
  }

  /* Call card: opens the 2 numbers. Phones dial, desktops copy the number. */
  var callBtn = document.getElementById("callBtn"), callList = document.getElementById("callList");
  callBtn.addEventListener("click", function () {
    var open = callList.classList.toggle("open");
    callBtn.setAttribute("aria-expanded", String(open));
  });
  if (fine && navigator.clipboard) {
    document.querySelectorAll(".num-row").forEach(function (a) {
      var orig = a.textContent;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        navigator.clipboard.writeText(a.dataset.call).then(function () {
          a.textContent = "Number copied";
          setTimeout(function () { a.textContent = orig; }, 1600);
        });
      });
    });
  }

  document.getElementById("yr").textContent = new Date().getFullYear();
})();
