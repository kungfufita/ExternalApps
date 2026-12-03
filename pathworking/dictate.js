/* Pathworking — voice to text, with the browser's own speech recognition (Web Speech API).
   Works in Chrome, Edge and Safari (including iPhone and Android); Firefox has no engine.
   Nothing is sent anywhere by this app; the browser's own recogniser handles the audio. */

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const dictation = {
  supported: !!SR,
  active: null, // { rec, el, btn }
  stop() { if (this.active) { try { this.active.rec.stop(); } catch { /* already stopped */ } } },
  toggle(el, btn, onState) {
    if (!SR) return false;
    if (this.active && this.active.el === el) { this.stop(); return true; }
    this.stop();
    const rec = new SR();
    rec.lang = navigator.language || "en-US"; rec.continuous = true; rec.interimResults = true;
    const base = el.value ? el.value.replace(/\s+$/, "") + " " : "";
    let finalText = "";
    rec.onresult = ev => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) finalText += r[0].transcript.trim() + " "; else interim += r[0].transcript; }
      el.value = base + finalText + interim;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    rec.onend = () => { if (this.active && this.active.rec === rec) { this.active = null; onState?.(false); } };
    rec.onerror = e => { onState?.(false, e.error); this.active = null; };
    this.active = { rec, el, btn };
    try { rec.start(); onState?.(true); } catch (e) { this.active = null; onState?.(false, e.message); return false; }
    return true;
  },
};

/* Add a microphone button after a textarea or input. */
export function micFor(el, { label = "Dictate" } = {}) {
  if (!el || el.dataset.mic) return;
  el.dataset.mic = "1";
  const b = document.createElement("button");
  b.type = "button"; b.className = "mic"; b.title = dictation.supported ? `${label}: tap, speak, tap again to stop` : "Voice input is not available in this browser";
  b.setAttribute("aria-label", label); b.textContent = "🎙";
  if (!dictation.supported) b.classList.add("mic-off");
  b.addEventListener("click", e => {
    e.preventDefault();
    if (!dictation.supported) { b.dispatchEvent(new CustomEvent("mic-unsupported", { bubbles: true })); return; }
    dictation.toggle(el, b, (on, err) => { b.classList.toggle("on", !!on); b.textContent = on ? "⏺" : "🎙"; if (err) b.dispatchEvent(new CustomEvent("mic-error", { bubbles: true, detail: err })); });
  });
  const wrap = document.createElement("div"); wrap.className = "mic-wrap";
  el.parentElement.insertBefore(wrap, el); wrap.appendChild(el); wrap.appendChild(b);
}
