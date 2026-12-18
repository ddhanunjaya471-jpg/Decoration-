const names = {
  marriage: "Marriage", birthday: "Birthday", mangala: "Mangala Snanam",
  engagement: "Engagement", entrance_gate: "Entrance Gate",
};
const message = document.querySelector("#message");
const manage = document.querySelector("#manage");
const remove = document.querySelector("#delete");
const fileInput = document.querySelector("#files");
const previews = document.querySelector("#previews");
const send = document.querySelector("#send");
const dialog = document.querySelector("#confirm");
const deleteSelected = document.querySelector("#deleteSelected");
let photos = [];
let tab = "upload";
let page = 1;
let totalPages = 1;

function say(text, isError) {
  message.textContent = text;
  message.className = isError ? "message error" : "message";
}

// fetch from the server; if the login has ended, go back to the login page
async function api(url, options) {
  const answer = await fetch(url, options);
  if (answer.status === 401) {
    location.replace("/admin");
    throw new Error("Please log in again.");
  }
  const data = await answer.json().catch(() => ({}));
  if (!answer.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
const asJson = (method, body) => ({
  method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});

function options(select, withAll) {
  if (withAll) select.add(new Option("All categories", "all"));
  for (const [value, label] of Object.entries(names)) select.add(new Option(label, value));
}
options(document.querySelector("#uploadCategory"));
document.querySelectorAll(".filter").forEach(select => {
  options(select, true);
  select.onchange = () => load(1).catch(error => say(error.message, true));
});

function addPagination(panel) {
  const controls = document.createElement("div");
  controls.style.cssText = "display:flex;justify-content:center;align-items:center;gap:10px;margin:16px 0";
  const previous = document.createElement("button");
  previous.className = "button light";
  previous.textContent = "Previous";
  previous.onclick = () => load(page - 1).catch(error => say(error.message, true));
  const status = document.createElement("span");
  const next = document.createElement("button");
  next.className = "button light";
  next.textContent = "Next";
  next.onclick = () => load(page + 1).catch(error => say(error.message, true));
  controls.append(previous, status, next);
  panel.append(controls);
  return { previous, status, next };
}
const pagination = { manage: addPagination(manage), delete: addPagination(remove) };

// ---------- tabs ----------
document.querySelectorAll("[data-tab]").forEach(button => {
  button.onclick = () => {
    tab = button.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-pressed", b === button));
    for (const id of ["upload", "manage", "delete"]) document.getElementById(id).hidden = id !== tab;
    say("");
    if (tab === "upload") draw();
    else load(1).catch(error => say(error.message, true));
  };
});

// ---------- show photos ----------
async function load(requestedPage) {
  const panel = tab === "manage" ? manage : remove;
  const category = panel.querySelector(".filter").value;
  const query = new URLSearchParams({ page: String(requestedPage || 1), limit: "60" });
  if (category !== "all") query.set("category", category);
  const result = await api("/api/photos?" + query);
  photos = result.photos;
  page = result.page;
  totalPages = result.totalPages;
  draw();
  for (const controls of Object.values(pagination)) {
    controls.previous.disabled = page <= 1;
    controls.next.disabled = page >= totalPages;
    controls.status.textContent = "Page " + page + " of " + totalPages;
  }
}

function visible(panel) {
  const category = panel.querySelector(".filter").value;
  return photos.filter(p => category === "all" || p.category === category);
}

function picture(photo) {
  const img = document.createElement("img");
  img.src = photo.small;
  img.alt = photo.title;
  img.loading = "lazy";
  return img;
}

function draw() {
  if (tab === "upload") return;
  const panel = tab === "manage" ? manage : remove;
  const grid = panel.querySelector(".grid");
  const list = visible(panel);
  grid.innerHTML = "";
  if (list.length === 0) grid.textContent = "No photos here yet.";

  for (const photo of list) {
    if (tab === "manage") {
      const item = document.createElement("div");
      item.className = "item";
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Category of this photo");
      options(select);
      select.value = photo.category;
      select.onchange = async () => {
        try {
          await api("/api/admin/photos/" + photo.id, asJson("PATCH", { category: select.value }));
          say("Moved to " + names[select.value] + ".");
        } catch (error) { say(error.message, true); }
        await load();
      };
      const button = document.createElement("button");
      button.className = "button danger";
      button.textContent = "Delete";
      button.onclick = () => askDelete([photo.id]);
      item.append(picture(photo), select, button);
      grid.append(item);
    } else {
      const item = document.createElement("label");
      item.className = "item pick";
      const box = document.createElement("input");
      box.type = "checkbox";
      box.value = photo.id;
      box.onchange = countSelected;
      item.append(box, picture(photo));
      grid.append(item);
    }
  }
  countSelected();
}

// ---------- delete (always asks first) ----------
const selected = () => [...remove.querySelectorAll("input:checked")].map(box => box.value);

function countSelected() {
  const n = selected().length;
  deleteSelected.disabled = n === 0;
  deleteSelected.textContent = n ? "Delete " + n + " selected" : "Delete";
}
document.querySelector("#selectAll").onclick = () => {
  const boxes = [...remove.querySelectorAll("input[type=checkbox]")];
  const all = boxes.every(box => box.checked);
  boxes.forEach(box => { box.checked = !all; });
  countSelected();
};
deleteSelected.onclick = () => askDelete(selected());

let waiting = [];
function askDelete(ids) {
  waiting = ids;
  dialog.querySelector("p").textContent =
    "Delete " + ids.length + (ids.length === 1 ? " photo" : " photos") + "? This cannot be undone.";
  dialog.showModal();
}
document.querySelector("#no").onclick = () => dialog.close();
document.querySelector("#yes").onclick = async () => {
  dialog.close();
  try {
    const data = await api("/api/admin/delete", asJson("POST", { ids: waiting }));
    say("Deleted " + data.deleted + (data.deleted === 1 ? " photo." : " photos."));
    await load();
  } catch (error) { say(error.message, true); }
};

// ---------- upload ----------
let chosenFiles = [];
fileInput.onchange = () => {
  chosenFiles = [...fileInput.files];
  showChosen();
};
function showChosen() {
  previews.querySelectorAll("img").forEach(img => URL.revokeObjectURL(img.src));
  previews.innerHTML = "";
  for (const file of chosenFiles) {
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = file.name;
    previews.append(img);
  }
  send.disabled = chosenFiles.length === 0;
  send.textContent = chosenFiles.length ? "Upload " + chosenFiles.length : "Upload";
}

send.onclick = async () => {
  const category = document.querySelector("#uploadCategory").value;
  const total = chosenFiles.length;
  const failed = [];
  let error = "";
  send.disabled = true;
  fileInput.disabled = true;
  // one photo at a time, so a slow phone network does not fail everything
  for (let i = 0; i < total; i++) {
    say("Uploading " + (i + 1) + " of " + total + "...");
    const form = new FormData();
    form.append("category", category);
    form.append("photo", chosenFiles[i]);
    try {
      await api("/api/admin/photos", { method: "POST", body: form });
    } catch (problem) {
      failed.push(chosenFiles[i]);
      error = problem.message;
    }
  }
  chosenFiles = failed; // keep only the ones to try again
  fileInput.value = "";
  fileInput.disabled = false;
  showChosen();
  if (failed.length) say((total - failed.length) + " uploaded, " + failed.length + " failed. " + error, true);
  else say(total + " uploaded to " + names[category] + ".");
  await load();
};

// ---------- logout ----------
document.querySelector("#logout").onclick = async () => {
  try {
    await api("/api/logout", { method: "POST" });
    location.replace("/admin");
  } catch (error) {
    say(error.message, true);
  }
};

api("/api/me").then(me => { document.querySelector("#who").textContent = me.username; });
load().catch(error => say(error.message, true));
