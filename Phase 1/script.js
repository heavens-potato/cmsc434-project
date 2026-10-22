function showTab(id, element) {
  // Hide all sections
  var sections = document.querySelectorAll("section");

  for (var i = 0; i < sections.length; i++) {
    sections[i].classList.remove("active");
  }

  // Remove background color from all tab buttons
  var tablinks = document.getElementsByClassName("tablink");

  for (var i = 0; i < tablinks.length; i++) {
    tablinks[i].style.backgroundColor = "";
  }

  // Show selected section
  document.getElementById(id).classList.add("active");

  // Change selected tab color
  element.style.backgroundColor = "#72B5E8";
}

// Open Text tab by default
document.getElementById("defaultOpen").click();

function profileNotification() {
  document.getElementById("profile_pop_up").showModal()
}

function closePopUp() {
  document.getElementById("profile_pop_up").close()

}

function showPreferences() {
  const shoppingStyle = document.querySelector('input[name="shopping_style"]:checked').value;
  let diet = document.getElementById("dietary_restictions").value

  if (diet == "None") {
    diet = "no dietary restrictions."
  } else if (diet == "Gluten Free") {
    diet = "a gluten-free diet."
  } else if (diet == "Dairy Free") {
    diet = "a dairy-free diet."
  } else if (diet == "Vegetarian") {
    diet = "a vegetarian diet."
  } else if (diet == "Vegan") {
    diet = "a vegan diet."
  } else if (diet == "Other") {
    diet = "other dietary restrictions."
  }

  document.getElementById("showing_preference_result").textContent = 
  "Your Preferences: " + shoppingStyle + " shopping and " + diet;

}

// ----- TODO TAB STUFF ----- //

// make x button - https://www.w3schools.com/howto/howto_js_todolist.asp
var todoList = document.querySelectorAll("#todo-list li");
var i;
for (i = 0; i < todoList.length; i++) {
  var span = document.createElement("SPAN");
  var txt = document.createTextNode("\u00D7");
  span.className = "close";
  span.appendChild(txt);
  todoList[i].appendChild(span);
}

var x = document.getElementsByClassName("close");
var i;
for (i = 0; i < x.length; i++) {
  x[i].onclick = function() {
    var div = this.parentElement;
    div.style.display = "none";
  }
}

// show check mark when list item clicked
var list = document.getElementById("todo-list");
list.addEventListener('click', function(ev) {
  if (ev.target.tagName === 'LI') {
    ev.target.classList.toggle('checked');
  }
}, false);

// add new entry button
function newElement() {
  var inputValue = document.getElementById("todo-entry").value;

  if (inputValue === '') {
    alert("Entries cannot be blank.");
    return;
  }

  var li = document.createElement("li");
  li.appendChild(document.createTextNode(inputValue));

  var span = document.createElement("SPAN");
  span.className = "close";
  span.appendChild(document.createTextNode("\u00D7"));
  span.onclick = function () {
    this.parentElement.style.display = "none";
  };
  li.appendChild(span);

  document.getElementById("todo-list").appendChild(li);
  document.getElementById("todo-entry").value = "";
}

document.getElementById("todo-add").addEventListener("click", newElement);

// press "ENTER" to add
document.getElementById("todo-entry").addEventListener("keydown", function (e) {
  if (e.key === "Enter") newElement();
});
