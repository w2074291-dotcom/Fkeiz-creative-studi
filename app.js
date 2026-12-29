let kind = "app";
const idea = document.querySelector("#idea");
const result = document.querySelector("#result");
const generate = document.querySelector("#generate");
document.querySelectorAll(".kind").forEach(button => button.addEventListener("click", () => {
  kind = button.dataset.kind;
  document.querySelectorAll(".kind").forEach(b => b.classList.toggle("active", b === button));
  idea.placeholder = kind === "game" ? "Example: A racing game with three tracks, upgrades and a leaderboard..." : "Example: A personal budget app with expenses, savings goals and charts...";
}));
document.querySelectorAll("[data-example]").forEach(button => button.addEventListener("click", () => idea.value = button.dataset.example));
generate.addEventListener("click", async () => {
  if (idea.value.trim().length < 8) { alert("Please describe your idea in a little more detail."); return; }
  generate.disabled = true; generate.textContent = "Creating your project…";
  result.classList.remove("hidden"); result.innerHTML = "<p>✦ Thinking through your idea…</p>";
  try {
    const response = await fetch("/api/generate", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({kind, idea:idea.value}) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    render(data.result);
  } catch (error) {
    result.innerHTML = `<h2>Almost there</h2><p>${escapeHtml(error.message)}</p><p class="fine">The app interface is working. Connect the AI server key to enable generation.</p>`;
  } finally { generate.disabled = false; generate.innerHTML = "✦ &nbsp; Generate my project <span class='arrow'>→</span>"; }
});
function escapeHtml(s){return String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function list(items){return `<ul>${(items||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul>`;}
function render(r){
  result.innerHTML = `<h2>${escapeHtml(r.title || "Your project")}</h2><p>${escapeHtml(r.summary || "")}</p>
  <h3>Core features</h3>${list(r.core_features)}
  <h3>Screens</h3>${list(r.screens)}
  <h3>How it works</h3>${list(r.user_flow)}
  <h3>Next steps</h3>${list(r.next_steps)}
  <h3>Limitations to consider</h3>${list(r.limitations)}
  ${r.starter_code ? `<h3>Starter code</h3><pre>${escapeHtml(r.starter_code)}</pre>` : ""}
  <button class="save" id="save">Save project on this device</button>`;
  document.querySelector("#save").addEventListener("click",()=>{
    const saved=JSON.parse(localStorage.getItem("createai-projects")||"[]");
    saved.unshift({kind,idea:idea.value,result:r,created:new Date().toISOString()});
    localStorage.setItem("createai-projects",JSON.stringify(saved.slice(0,30)));
    document.querySelector("#save").textContent="✓ Saved on this device";
  });
}
