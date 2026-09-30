function showTab(id) {
  document.querySelectorAll("section").forEach((tab) => {
    tab.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");
}

showTab("text");