// Function to make alert disappear when X is clicked

// Select all of the alerts on home (which is whatever has the x icon)
const alerts = document.querySelectorAll(".ti-x");

//iterate over the alerts
alerts.forEach((x) => {
  // Add a tracker for when X is clicked
  x.addEventListener("click", () => {
    // remove the alert box where the X is clicked, use .closest() ere to find the alert element so we don't remove all of the alerts
    x.closest(".home-alert").remove();
  });
});

// Dummy grocery list data
const groceryLists = {
  traderJoes: {
    name: "Trader Joe's Run",
    items: [
      { id: 1, name: "Milk", quantity: 1, unit: "gal", checked: false },
      { id: 2, name: "Eggs", quantity: 12, unit: "ct", checked: false },
      { id: 3, name: "Bananas", quantity: 6, unit: "ct", checked: false },
      { id: 5, name: "Bread", quantity: 1, unit: "loaf", checked: false },
    ],
  },

  costco: {
    name: "Costco",
    items: [
      { id: 1, name: "Rice", quantity: 5, unit: "lbs", checked: false },
      { id: 2, name: "Chicken", quantity: 4, unit: "lbs", checked: false },
      { id: 3, name: "Eggs", quantity: 24, unit: "ct", checked: false },
      { id: 4, name: "Water", quantity: 1, unit: "cs", checked: false },
    ],
  },
};

// dummy inventory data
const inventoryLists = {
  fridge: {
    name: "Fridge",
    // For the expirationDate part the data type will be type="date" but it can be stored as a string since date.value is "YYYY-MM-DD"
    items: [
      {
        id: 1,
        name: "Beef",
        quantity: 2,
        unit: "lbs",
        expirationDate: "2026-10-28",
      },
      {
        id: 2,
        name: "Eggs",
        quantity: 16,
        unit: "ct",
        expirationDate: "2026-11-12",
      },
      {
        id: 3,
        name: "Milk",
        quantity: 1,
        unit: "gal",
        expirationDate: "2026-10-29",
      },
    ],
  },

  pantry: {
    name: "Pantry",
    items: [
      {
        id: 1,
        name: "Spaghetti",
        quantity: 5,
        unit: "lbs",
        expirationDate: "2027-04-21",
      },
      {
        id: 2,
        name: "Cereal",
        quantity: 1,
        unit: "bx",
        expirationDate: "2027-09-30",
      },
      {
        id: 3,
        name: "Water",
        quantity: 1,
        unit: "cs",
        expirationDate: "2028-10-31",
      },
    ],
  },
};

// load saved inventory form local storage:
const savedInventoryLists = localStorage.getItem("inventoryLists");

if (savedInventoryLists) {
  const savedLists = JSON.parse(savedInventoryLists);

  Object.keys(inventoryLists).forEach((listId) => {
    delete inventoryLists[listId];
  });

  Object.assign(inventoryLists, savedLists);
}

// Load saved grocery lists from localStorage
const savedGroceryLists = localStorage.getItem("groceryLists");

if (savedGroceryLists) {
  const savedLists = JSON.parse(savedGroceryLists);

  Object.keys(groceryLists).forEach((listId) => {
    delete groceryLists[listId];
  });

  Object.assign(groceryLists, savedLists);
}

// Save grocery lists to localStorage
function saveGroceryLists() {
  localStorage.setItem("groceryLists", JSON.stringify(groceryLists));
}

// Display all grocery lists on the grocery lists page
function renderGroceryLists() {
  const container = document.getElementById("grocery-lists-container");

  if (!container) return;

  container.innerHTML = "";

  Object.entries(groceryLists).forEach(([listId, list]) => {
    const wrapper = document.createElement("div");
    wrapper.className = "home-buttons-container grocery-list-row";

    // Main button to open grocery list
    const link = document.createElement("a");
    link.href = `grocery-list.html?id=${encodeURIComponent(listId)}`;

    const button = document.createElement("div");
    button.className = "home-button home-button-yellow";

    const title = document.createElement("h3");
    title.textContent = list.name;

    const icon = document.createElement("i");
    icon.className = "ti ti-shopping-cart";

    button.appendChild(title);
    button.appendChild(icon);
    link.appendChild(button);

    // Three-dot menu button
    const menuButton = document.createElement("button");
    menuButton.type = "button";
    menuButton.className = "grocery-menu-button";
    menuButton.innerHTML = '<i class="ti ti-dots-vertical"></i>';
    menuButton.setAttribute("aria-label", `Options for ${list.name}`);
    menuButton.setAttribute("aria-expanded", "false");

    // Dropdown menu
    const menu = document.createElement("div");
    menu.className = "grocery-options-menu";
    menu.hidden = true;

    // Helper to create menu options
    function createMenuOption(text, iconClass, onClick) {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "grocery-menu-option";
      option.innerHTML = `<i class="ti ${iconClass}"></i>`;

      const label = document.createElement("span");
      label.textContent = text;
      option.appendChild(label);

      option.addEventListener("click", () => {
        menu.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
        onClick();
      });

      return option;
    }

    // Rename option
    menu.appendChild(
      createMenuOption("Rename", "ti-pencil", () => {
        openListForm(listId);
      }),
    );

    // Duplicate option
    menu.appendChild(
      createMenuOption("Duplicate", "ti-copy", () => {
        openListForm(listId, true);
      }),
    );

    // Delete option
    const deleteOption = createMenuOption("Delete", "ti-trash", () => {
      deleteGroceryList(listId);
    });
    deleteOption.classList.add("delete-option");
    menu.appendChild(deleteOption);

    // Open/close the menu
    menuButton.addEventListener("click", () => {
      const shouldOpen = menu.hidden;

      // Close any other open menus
      document
        .querySelectorAll(".grocery-options-menu")
        .forEach((otherMenu) => {
          otherMenu.hidden = true;
        });

      document
        .querySelectorAll(".grocery-menu-button")
        .forEach((otherButton) => {
          otherButton.setAttribute("aria-expanded", "false");
        });

      menu.hidden = !shouldOpen;
      menuButton.setAttribute("aria-expanded", String(shouldOpen));
    });

    const menuContainer = document.createElement("div");
    menuContainer.className = "grocery-menu-container";
    menuContainer.appendChild(menuButton);
    menuContainer.appendChild(menu);

    wrapper.appendChild(link);
    wrapper.appendChild(menuContainer);

    container.appendChild(wrapper);
  });
}

// Duplicate an existing grocery list
function duplicateGroceryList(listId, newName) {
  const originalList = groceryLists[listId];

  if (!originalList) return;

  const newListId = `list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  groceryLists[newListId] = {
    name: newName || `${originalList.name} (Copy)`,
    items: originalList.items.map((item) => ({
      ...item,
      id: Date.now() + Math.random(),
    })),
  };

  saveGroceryLists();
  renderGroceryLists();
}

function deleteGroceryList(listId) {
  if (!groceryLists[listId]) return;

  delete groceryLists[listId];

  saveGroceryLists();
  renderGroceryLists();
}

// Display lists when page loads
renderGroceryLists();

const newListButton = document.getElementById("new-list-button");
const newListForm = document.getElementById("new-list-form");

let editingListId = null;
let duplicatingListId = null;

if (newListButton && newListForm) {
  const cancelButton = document.getElementById("cancel-new-list");
  const listNameInput = document.getElementById("new-list-name");
  const formTitle = document.getElementById("list-form-title");
  const saveButton = document.getElementById("save-list-button");
  const listsContainer = document.getElementById("grocery-lists-container");
  // Popup keyboard for creating and editing grocery lists
  const listKeyboard = document.getElementById("keyboard-image");
  if (listKeyboard) {
    listNameInput.addEventListener("focus", () => {
      listKeyboard.hidden = false;
    });

    listNameInput.addEventListener("blur", () => {
      listKeyboard.hidden = true;
    });
  }

  // Open form for creating or renaming a list
  function openListForm(listId = null, isDuplicate = false) {
    editingListId = null;
    duplicatingListId = null;
    newListForm.reset();

    if (isDuplicate && groceryLists[listId]) {
      duplicatingListId = listId;
      formTitle.textContent = "Duplicate Grocery List";
      saveButton.textContent = "Create Duplicate";
      listNameInput.placeholder = `${groceryLists[listId].name} (Copy)`;
    } else if (listId && groceryLists[listId]) {
      editingListId = listId;

      formTitle.textContent = "Edit Grocery List";
      saveButton.textContent = "Save Changes";
      listNameInput.value = groceryLists[listId].name;
    } else {
      formTitle.textContent = "Create Grocery List";
      saveButton.textContent = "Create List";
      listNameInput.placeholder = "Enter list name";
    }

    listsContainer.hidden = true;
    newListButton.parentElement.hidden = true;
    newListForm.hidden = false;
  }

  // Close form and return to lists
  function closeListForm() {
    if (listKeyboard) {
      listKeyboard.hidden = true;
    }

    if (document.activeElement === listNameInput) {
      listNameInput.blur();
    }

    newListForm.reset();
    newListForm.hidden = true;
    editingListId = null;
    duplicatingListId = null;
    listNameInput.placeholder = "Enter list name";

    listsContainer.hidden = false;
    newListButton.parentElement.hidden = false;
  }

  // Create new list button
  newListButton.addEventListener("click", () => {
    openListForm();
  });

  // Cancel button
  cancelButton.addEventListener("click", closeListForm);

  // Save new or edited list
  newListForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = listNameInput.value.trim();

    if (duplicatingListId) {
      // Duplicate using entered name or default name
      duplicateGroceryList(duplicatingListId, name);
    } else if (editingListId) {
      // Rename existing list
      if (!name) return;

      groceryLists[editingListId].name = name;
      saveGroceryLists();
      renderGroceryLists();
    } else {
      // Create new list
      if (!name) return;
      const listId = `list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      groceryLists[listId] = {
        name: name,
        items: [],
      };

      saveGroceryLists();
      renderGroceryLists();
    }

    closeListForm();
  });

  // Make the form accessible to the edit buttons
  window.openListForm = openListForm;
}

// Find grocery list on current page
const groceryContainer = document.querySelector(".grocery-list");

// TODO:
// Add conditional here that renders, updates and stores items in inventoryList as well
// The best way seems to be adding if statements that can determine when we're using groceryList vs inventoryList
// this also future proofs for other features that also use lists (possibly profiles and recipes)
if (groceryContainer) {
  // Get the list ID from the URL or existing HTML
  const params = new URLSearchParams(window.location.search);
  const listId = params.get("id") || groceryContainer.dataset.list;
  const groceryList = groceryLists[listId];

  const sortSelect = document.getElementById("grocery-sort-select");
  let currentSort = "default";

  if (groceryList && document.getElementById("grocery-list-title")) {
    // Set the title for whichever grocery list is opened
    const title = document.getElementById("grocery-list-title");
    if (title) {
      title.textContent = groceryList.name;
    }

    const addButton = document.getElementById("add-item-button");
    const backButton = document.getElementById("back-button");
    const form = document.getElementById("add-item-form");
    const formTitle = document.getElementById("item-form-title");
    const saveButton = document.getElementById("save-item-button");
    const listHeader = groceryContainer.querySelector(".grocery-list-header");
    const listItems = groceryContainer.querySelector(".grocery-list-items");
    const homeBody = document.querySelector(".home-body");
    const groceryToolbar = document.querySelector(".grocery-toolbar");
    const moveButton = document.getElementById("move-to-inventory-button");
    const listActions = document.getElementById("grocery-list-actions");
    const transferForm = document.getElementById("transfer-form");
    const storageSelect = document.getElementById("transfer-storage");
    const transferStatus = document.getElementById("transfer-status");

    function updateMoveButton() {
      const count = groceryList.items.filter((item) => item.checked).length;
      moveButton.textContent = `Move to Inventory (${count})`;
      moveButton.disabled =
        count === 0 || Object.keys(inventoryLists).length === 0;
    }
    function showTransferForm(show) {
      transferForm.hidden = !show;
      listHeader.hidden = show;
      listItems.hidden = show;
      listActions.hidden = show;
      backButton.hidden = show;
      sortSelect.parentElement.hidden = show;
    }

    moveButton.onclick = () => {
      const count = groceryList.items.filter((item) => item.checked).length;
      document.getElementById("transfer-title").textContent =
        `Move ${count} ${count === 1 ? "item" : "items"} to Inventory`;

      storageSelect.replaceChildren(
        new Option("Select storage area", "", true, true),
      );

      storageSelect.options[0].disabled = true;
      Object.entries(inventoryLists).forEach(([id, area]) => {
        storageSelect.add(new Option(area.name, id));
      });

      transferStatus.hidden = true;
      showTransferForm(true);
    };

    document.getElementById("cancel-transfer").onclick = () => {
      showTransferForm(false);
    };

    transferForm.onsubmit = (event) => {
      event.preventDefault();

      const destination = inventoryLists[storageSelect.value];
      const checkedItems = groceryList.items.filter((item) => item.checked);

      if (!destination || !checkedItems.length) return;

      let nextId = Date.now();
      const usedIds = new Set(destination.items.map((item) => item.id));

      checkedItems.forEach((item) => {
        while (usedIds.has(nextId)) nextId++;

        destination.items.push({
          id: nextId,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          expirationDate: "",
        });
        usedIds.add(nextId++);
      });

      localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));

      // Remove transferred items from the grocery list
      groceryList.items = groceryList.items.filter((item) => !item.checked);

      saveGroceryLists();
      showTransferForm(false);
      renderGroceryList();
      transferStatus.textContent = `Moved ${checkedItems.length} ${checkedItems.length === 1 ? "item" : "items"} to ${destination.name}.`;
      transferStatus.hidden = false;
    };

    sortSelect.addEventListener("change", () => {
      currentSort = sortSelect.value;
      renderGroceryList();
    });

    // Show keyboard when grocery item inputs are focused
    const groceryKeyboard = document.getElementById("keyboard-image");
    if (groceryKeyboard) {
      form.querySelectorAll("input").forEach((input) => {
        input.addEventListener("focus", () => {
          groceryKeyboard.hidden = false;
        });
        input.addEventListener("blur", () => {
          groceryKeyboard.hidden = true;
        });
      });
    }

    // Track which item is being edited
    // null means adding a new item
    let editingItem = null;

    // Show the form for adding or editing
    function openItemForm(item = null) {
      editingItem = item;

      if (item) {
        formTitle.textContent = "Edit Grocery Item";
        saveButton.textContent = "Save Changes";

        document.getElementById("item-name").value = item.name;
        document.getElementById("item-quantity").value = item.quantity;
        document.getElementById("item-unit").value = item.unit;
      } else {
        form.reset();
        formTitle.textContent = "Add Grocery Item";
        saveButton.textContent = "Save Item";
      }

      listHeader.hidden = true;
      listItems.hidden = true;
      listActions.hidden = true;
      transferStatus.hidden = true;
      backButton.hidden = true;
      sortSelect.parentElement.hidden = true;
      form.hidden = false;
      // Shrink the top margin while the keyboard would be open
      // did this by adding a second CSS class with a small margin and adding it to the homeBody
      // css when the keyboard is out, doing this to two css classes that result in excess margins
      homeBody.classList.add("home-body-keyboard-active");
      groceryToolbar.classList.add("grocery-toolbar-keyboard-active");
    }

    // Close the form and return to grocery list
    function closeItemForm() {
      if (groceryKeyboard) groceryKeyboard.hidden = true;

      if (form.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      form.reset();
      form.hidden = true;
      editingItem = null;

      listHeader.hidden = false;
      sortSelect.parentElement.hidden = false;
      listItems.hidden = false;
      backButton.hidden = false;
      listActions.hidden = false;
      homeBody.classList.remove("home-body-keyboard-active");
      groceryToolbar.classList.remove("grocery-toolbar-keyboard-active");
    }

    // Add new item button
    addButton.onclick = () => openItemForm();

    // Cancel button
    document.getElementById("cancel-add-item").onclick = closeItemForm;

    // Save item (add or edit)
    form.onsubmit = (event) => {
      event.preventDefault();

      const name = document.getElementById("item-name").value.trim();
      const quantity = Number(document.getElementById("item-quantity").value);
      const unit = document.getElementById("item-unit").value.trim();

      if (editingItem) {
        // Update existing item
        editingItem.name = name;
        editingItem.quantity = quantity;
        editingItem.unit = unit;
      } else {
        // Add new item
        groceryList.items.push({
          id: Date.now(),
          name: name,
          quantity: quantity,
          unit: unit,
          checked: false,
        });
      }

      saveGroceryLists();
      renderGroceryList();
      closeItemForm();
    };

    // Display grocery items
    function renderGroceryList() {
      listItems.innerHTML = "";
      updateMoveButton();

      // Copy items so sorting doesn't change original order
      const sortedItems = [...groceryList.items];

      if (currentSort === "az") {
        sortedItems.sort((a, b) => a.name.localeCompare(b.name));
      } else if (currentSort === "za") {
        sortedItems.sort((a, b) => b.name.localeCompare(a.name));
      } else if (currentSort === "unchecked") {
        sortedItems.sort((a, b) => Number(a.checked) - Number(b.checked));
      }

      sortedItems.forEach((item) => {
        const row = document.createElement("div");
        row.className = "grocery-item yellow-box";

        const name = document.createElement("span");
        name.textContent = item.name;

        const quantity = document.createElement("span");
        quantity.textContent = `${item.quantity} ${item.unit}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = item.checked;

        checkbox.addEventListener("change", () => {
          item.checked = checkbox.checked;
          saveGroceryLists();

          updateMoveButton();
          transferStatus.hidden = true;

          if (currentSort === "unchecked") {
            renderGroceryList();
          }
        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.className = "grocery-edit-button";
        editButton.innerHTML = '<i class="ti ti-pencil"></i>';
        editButton.setAttribute("aria-label", `Edit ${item.name}`);

        editButton.onclick = () => openItemForm(item);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "grocery-delete-button";
        deleteButton.innerHTML = '<i class="ti ti-trash"></i>';
        deleteButton.setAttribute("aria-label", `Delete ${item.name}`);

        deleteButton.onclick = () => {
          groceryList.items = groceryList.items.filter(
            (groceryItem) => groceryItem.id !== item.id,
          );

          saveGroceryLists();
          renderGroceryList();
        };

        // Container for edit/delete buttons
        const actions = document.createElement("div");
        actions.className = "grocery-item-actions";
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        row.appendChild(name);
        row.appendChild(quantity);
        row.appendChild(checkbox);
        row.appendChild(actions);

        listItems.appendChild(row);
      });
    }

    // Initial display
    renderGroceryList();
  }
}

// Reset demo data to original values
const resetButton = document.getElementById("reset-demo-button");

if (resetButton) {
  resetButton.addEventListener("click", () => {
    if (confirm("Reset all demo data to its original state?")) {
      localStorage.removeItem("groceryLists");
      //resets storage areas added too
      localStorage.removeItem("inventoryLists");
      //reset added recipes:
      localStorage.removeItem("recipes");
      location.reload();
    }
  });
}

//INVENTORY
// add items to inventory:
const inventoryContainer = document.querySelector(".grocery-list");

if (inventoryContainer) {
  const storageParams = new URLSearchParams(window.location.search);
  const listId = storageParams.get("id") || inventoryContainer.dataset.list;
  const inventoryList = inventoryLists[listId];

  if (inventoryList && document.getElementById("storage-area-title")) {
    const storageAreaTitle = document.getElementById("storage-area-title");

    if (storageAreaTitle) {
      storageAreaTitle.textContent = inventoryList.name.toUpperCase();
    }

    const addButton = document.getElementById("add-item-button");
    const backButton = document.getElementById("back-button");
    const deleteStorageAreaButton = document.getElementById(
      "delete-storage-area-button",
    );
    const form = document.getElementById("add-item-form");
    const formTitle = document.getElementById("item-form-title");
    const saveButton = document.getElementById("save-item-button");
    let editingInventoryItem = null;
    const listHeader = inventoryContainer.querySelector(".grocery-list-header");
    const listItems = inventoryContainer.querySelector(".grocery-list-items");
    const homeBody = document.querySelector(".home-body");
    const groceryToolbar = document.querySelector(".grocery-toolbar");

    let currentSort = "default";
    const sortSelect = document.getElementById("grocery-sort-select");

    // Popup keyboard for adding/editing inventory items
    const inventoryKeyboard = document.getElementById("keyboard-image");

    if (inventoryKeyboard) {
      form.querySelectorAll('input:not([type="date"])').forEach((input) => {
        input.addEventListener("focus", () => {
          inventoryKeyboard.hidden = false;
        });

        input.addEventListener("blur", () => {
          inventoryKeyboard.hidden = true;
        });
      });
    }

    sortSelect.addEventListener("change", () => {
      currentSort = sortSelect.value;
      renderInventoryItems();
    });

    // sort and display inventory:
    function renderInventoryItems() {
      listItems.innerHTML = "";

      const sortedItems = [...inventoryList.items];

      if (currentSort === "az") {
        sortedItems.sort((a, b) => a.name.localeCompare(b.name));
      } else if (currentSort === "za") {
        sortedItems.sort((a, b) => b.name.localeCompare(a.name));
      }

      sortedItems.forEach((item) => {
        const row = document.createElement("div");
        row.className = "grocery-item green-box";

        const name = document.createElement("span");
        name.textContent = item.name;

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity + " " + item.unit;

        const expiration = document.createElement("span");

        // PHASE 4 epxiration date invenotry edits:
        expiration.className = "inventory-expiration";

        const [y, m, d] = (item.expirationDate || "").split("-");
        const expirationText = m && d ? `${m}/${d}` : "Not set";


        if (item.expirationDate) {

          //get today and expir date:
          const today = new Date();
          const todayDate = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
          const itemDate = Date.UTC(Number(y), Number(m) - 1, Number(d));
          
          //calc:
          const daysTillExpir = Math.round((itemDate - todayDate) / (1000 * 60 * 60 * 24));

          //warning:

          let status = "";

          if (daysTillExpir < 0 ) {
            status = "Expired";
            expiration.classList.add("expired");

          } else if (daysTillExpir === 0 ) {
            status = "Today";
            expiration.classList.add("expiring-soon");
          } else if (daysTillExpir === 1 ) {
            status = "Tomorrow";
            expiration.classList.add("expiring-soon");
          } else if (daysTillExpir <= 3 ) {
            status = `${daysTillExpir} days`;
            expiration.classList.add("expiring-soon");
          } 

          if (status) {
            const expBadge = document.createElement("span");
            expBadge.className = "expiration-badge";

            //icon:
            const expirIcon = document.createElement("i");
            if (daysTillExpir < 0) {
              expirIcon.className = "ti ti-alert-circle";
            } else {
              expirIcon.className = "ti ti-alert-triangle";
            }

            expBadge.appendChild(expirIcon);
            expBadge.append(" " + status);
            expiration.appendChild(expBadge);

          } else {
            expiration.classList.add("no-expiration-warning");
            
            expiration.textContent = expirationText;
          }

        } else {
          expiration.textContent = "Not set";
        }

       
        

        // edit button:
        const editButton = document.createElement("button");
        editButton.className = "grocery-edit-button";
        editButton.innerHTML = '<i class="ti ti-pencil"></i>';
        editButton.setAttribute("aria-label", `Edit ${item.name}`);
        editButton.onclick = () => openInventoryForm(item);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "grocery-delete-button";
        deleteButton.innerHTML = '<i class="ti ti-trash"></i>';
        deleteButton.setAttribute("aria-label", `Delete ${item.name}`);

        deleteButton.onclick = () => {
          inventoryList.items = inventoryList.items.filter(
            (inventoryItem) => inventoryItem.id !== item.id,
          );

          localStorage.setItem(
            "inventoryLists",
            JSON.stringify(inventoryLists),
          );
          renderInventoryItems();
        };

        // Container for edit/delete buttons
        const actions = document.createElement("div");
        actions.className = "grocery-item-actions";
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        row.appendChild(name);
        row.appendChild(quantity);
        row.appendChild(expiration);
        row.appendChild(actions);

        listItems.appendChild(row);
      });
    }
    renderInventoryItems();

    // func to edit inventory items:
    function openInventoryForm(item) {
      editingInventoryItem = item;

      document.getElementById("item-name").value = item.name;
      document.getElementById("item-quantity").value = item.quantity;
      document.getElementById("item-unit").value = item.unit;
      document.getElementById("item-expiration").value =
        item.expirationDate || "";

      formTitle.textContent = "Edit Inventory Item";
      saveButton.textContent = "Save Changes";

      listHeader.hidden = true;
      listItems.hidden = true;
      addButton.hidden = true;
      backButton.hidden = true;
      deleteStorageAreaButton.hidden = true;
      // we use parentElement here so the "Sort:" words are hidden too!
      sortSelect.parentElement.hidden = true;
      form.hidden = false;
      // Shrink the top margin while the keyboard would be open, same as for the grocery list!
      homeBody.classList.add("home-body-keyboard-active");
      groceryToolbar.classList.add("grocery-toolbar-keyboard-active");
    }

    // open the add item form:
    addButton.addEventListener("click", () => {
      editingInventoryItem = null;
      form.reset();
      formTitle.textContent = "Add Inventory Item";
      saveButton.textContent = "Save Item";

      listHeader.hidden = true;
      listItems.hidden = true;
      addButton.hidden = true;
      deleteStorageAreaButton.hidden = true;
      sortSelect.parentElement.hidden = true;
      backButton.hidden = true;
      form.hidden = false;
      homeBody.classList.add("home-body-keyboard-active");
      groceryToolbar.classList.add("grocery-toolbar-keyboard-active");
    });

    // save the item to the list:
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("item-name").value.trim();
      const quantity = Number(document.getElementById("item-quantity").value);
      const unit = document.getElementById("item-unit").value.trim();
      const expirationDate = document.getElementById("item-expiration").value;

      // make sure nothings blank:
      if (name === "" || quantity === 0 || unit === "") {
        alert("Please fill in all item fields.");
        return;
      }

      // create the new item: (or edit current one)
      if (editingInventoryItem) {
        editingInventoryItem.name = name;
        editingInventoryItem.quantity = quantity;
        editingInventoryItem.unit = unit;
        editingInventoryItem.expirationDate = expirationDate;
      } else {
        const newItem = {
          id: Date.now(),
          name: name,
          quantity: quantity,
          unit: unit,
          expirationDate: expirationDate,
        };

        // add new items to inventory
        inventoryList.items.push(newItem);
      }
      localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));
      renderInventoryItems();

      form.reset();
      if (inventoryKeyboard) {
        inventoryKeyboard.hidden = true;
      }
      form.hidden = true;

      listHeader.hidden = false;
      listItems.hidden = false;
      addButton.hidden = false;
      deleteStorageAreaButton.hidden = false;
      sortSelect.parentElement.hidden = false;
      backButton.hidden = false;
      homeBody.classList.remove("home-body-keyboard-active");
      groceryToolbar.classList.remove("grocery-toolbar-keyboard-active");
    });

    // make cancel button when adding an item:
    const cancelButton = document.getElementById("cancel-add-item");

    cancelButton.addEventListener("click", () => {
      editingInventoryItem = null;
      form.reset();
      if (inventoryKeyboard) {
        inventoryKeyboard.hidden = true;
      }
      form.hidden = true;

      listHeader.hidden = false;
      listItems.hidden = false;
      addButton.hidden = false;
      deleteStorageAreaButton.hidden = false;
      sortSelect.parentElement.hidden = false;
      backButton.hidden = false;
      homeBody.classList.remove("home-body-keyboard-active");
      groceryToolbar.classList.remove("grocery-toolbar-keyboard-active");
    });
  }
}

// adding a new storage area
const newStorageAreaButton = document.getElementById("new-storage-area-button");
const newStorageAreaForm = document.getElementById("new-storage-area-form");
const cancelStorageAreaButton = document.getElementById("cancel-storage-area");
const storageAreaNameInput = document.getElementById("storage-area-name");
const storageAreaContainer = document.getElementById("storage-areas-container");

// Popup keyboard for creating a storage area
const storageKeyboard = document.getElementById("keyboard-image");

if (storageKeyboard && storageAreaNameInput) {
  storageAreaNameInput.addEventListener("focus", () => {
    storageKeyboard.hidden = false;
  });

  storageAreaNameInput.addEventListener("blur", () => {
    storageKeyboard.hidden = true;
  });
}

// icons for the two hardcoded demo storage areas
const storageAreaIcons = {
  fridge: "ti-fridge",
  pantry: "ti-paper-bag",
};

    //adding phase4 inventory edits! (displaying preview item list on main screen)
    //making it a func so ic an call it again later and not duplicate code lol"
    function displayStorageAreaButtons(button, area, id) {

      //get title and cerate item preview:
      const areaTitle = document.createElement("h3");
      areaTitle.textContent = area.name;
      const preview = document.createElement("div");
      preview.className = "storage-area-preview"

      //show the first 10 items, get num of rest:
      const previewItems = area.items.slice(0, 7);
      const itemNames = previewItems.map((item) => item.name);

      const remainingItems = area.items.length - 7;

      const itemText = document.createElement("p");

      if (area.items.length == 0) {
        itemText.textContent = "Currently empty";
      } else {
        itemText.textContent = itemNames.join(" · ");
      }

      //show num left if there are any
      if (remainingItems > 0) {
        itemText.textContent += ` + ${remainingItems} more`;
      }

      preview.appendChild(itemText)

      //display if items are expired:
      const expiredItems = area.items.filter((item) => {
        if (!item.expirationDate) return false;

          const today = new Date();
          const [y, m, d] = (item.expirationDate || "").split("-");
          const todayDate = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
          const itemDate = Date.UTC(Number(y), Number(m) - 1, Number(d));
          
          //calc:
          const daysTillExpir = Math.round((itemDate - todayDate) / (1000 * 60 * 60 * 24));

          return daysTillExpir < 0;
      });

      const expiringSoonList = area.items.filter((item) => {
             if (!item.expirationDate) return false;


          const today = new Date();
          const [y, m, d] = (item.expirationDate || "").split("-");
          const todayDate = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
          const itemDate = Date.UTC(Number(y), Number(m) - 1, Number(d));
          
          //calc:
          const daysTillExpir = Math.round((itemDate - todayDate) / (1000 * 60 * 60 * 24));

          return daysTillExpir >= 0 && daysTillExpir <= 3;

      });

      //preview expiring items:
      const expirWarnings = document.createElement("p");
      expirWarnings.className = "storage-expiration-warnings";

      if (expiredItems.length > 0) {
        expirWarnings.textContent += `${expiredItems.length} expired`;
      }

      if (expiringSoonList.length > 0) {
        if (expirWarnings.textContent !== "") {
          expirWarnings.textContent += " · ";
        }

        expirWarnings.textContent += `${expiringSoonList.length} expiring soon`;
      }

     

      // title and icon in line together:
      const storageHeader = document.createElement("div");
      storageHeader.className = "storage-area-title";

      const areaIcon = document.createElement("i");
      // render different icon based on storage area
      // the little || condition is meant to make a generic box appear for new storage areas
      areaIcon.className = `ti ${storageAreaIcons[id] || "ti-box"}`;

      storageHeader.appendChild(areaIcon);
      storageHeader.appendChild(areaTitle);
      button.appendChild(storageHeader);
      button.appendChild(preview);

      //show expir warnigns if necessary:
       if (expirWarnings.textContent !== "") {
        button.appendChild(expirWarnings);
      }
  }


if (storageAreaContainer) {
  Object.entries(inventoryLists).forEach(([id, area]) => {
    // removed the if statement here so all lists get delete button
    // this is the only change needed because the two existing demo lists already have id's that the function can ingest!
    // they were just hardcoded as links but this function renders all lists together in a loop so use this to render them instead
    const button = document.createElement("a");
    button.href = `custom-storage-area.html?id=${id}`;
    button.className = "home-button home-button-green";
    storageAreaContainer.appendChild(button);
    displayStorageAreaButtons(button, area, id);


   
  });
}

if (newStorageAreaButton && newStorageAreaForm) {
  newStorageAreaButton.addEventListener("click", () => {
    storageAreaContainer.hidden = true;
    newStorageAreaButton.parentElement.hidden = true;
    newStorageAreaForm.hidden = false;
  });
}

if (cancelStorageAreaButton && newStorageAreaForm && newStorageAreaButton) {
  cancelStorageAreaButton.addEventListener("click", () => {
    newStorageAreaForm.reset();
    newStorageAreaForm.hidden = true;

    if (storageKeyboard) {
      storageKeyboard.hidden = true;
    }

    storageAreaContainer.hidden = false;
    newStorageAreaButton.parentElement.hidden = false;
  });
}

if (newStorageAreaForm && storageAreaNameInput) {
  newStorageAreaForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = storageAreaNameInput.value.trim();

    if (!name) {
      return;
    }

    const storageAreaId = `storage-${Date.now()}`;

    inventoryLists[storageAreaId] = {
      name: name,
      items: [],
    };

    localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));

    const storageAreaButton = document.createElement("a");
    storageAreaButton.href = `custom-storage-area.html?id=${storageAreaId}`;
    storageAreaButton.className = "home-button home-button-green";
    displayStorageAreaButtons(storageAreaButton, inventoryLists[storageAreaId], storageAreaId);
    storageAreaContainer.appendChild(storageAreaButton);

    newStorageAreaForm.reset();
    newStorageAreaForm.hidden = true;

    if (storageKeyboard) {
      storageKeyboard.hidden = true;
    }

    storageAreaContainer.hidden = false;
    newStorageAreaButton.parentElement.hidden = false;
  });
}

//delete a new storage area:
const deleteStorageAreaButton = document.getElementById(
  "delete-storage-area-button",
);

if (deleteStorageAreaButton) {
  deleteStorageAreaButton.addEventListener("click", () => {
    const storageParams = new URLSearchParams(window.location.search);
    const storageAreaId = storageParams.get("id");
    const storageArea = inventoryLists[storageAreaId];

    // removed the startsWith part (and an extra || !storage area) because
    // we want all areas to be able to be deleted, and startsWith makes it so that only custom areas can be deleted (since the two demo ones don't start with that)
    if (!storageArea) {
      return;
    }

    const confirmed = confirm(
      `Delete "${storageArea.name}" and all its items?`,
    );
    if (confirmed) {
      delete inventoryLists[storageAreaId];
      localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));
      window.location.href = "index.html";
    }
  });
}

// HOUSEHOLD PAGE STUFF
// Options for diet chips. type "allergy" is a safety issue (orange + warning icon), "diet" is a preference (green)
// "chips" are the little options you see when you open up a member profile btw
const dietOptions = [
  { id: "gluten-allergy", label: "Gluten allergy", type: "allergy" },
  { id: "nut-allergy", label: "Nut allergy", type: "allergy" },
  { id: "shellfish-allergy", label: "Shellfish allergy", type: "allergy" },
  { id: "dairy-free", label: "Dairy-free", type: "diet" },
  { id: "vegetarian", label: "Vegetarian", type: "diet" },
  { id: "vegan", label: "Vegan", type: "diet" },
  { id: "halal", label: "Halal", type: "diet" },
  { id: "kosher", label: "Kosher", type: "diet" },
  // added by someone in the household
  { id: "sesame-allergy", label: "Sesame allergy", type: "allergy", custom: true },
];

const storageOptions = [
  "Shared fridge",
  "Top shelf",
  "Mini-fridge",
  "Pantry",
  "Freezer",
];

const sharingOptions = [
  { id: "share", label: "Happy to share", icon: "ti-mood-smile" },
  { id: "ask", label: "Ask me first", icon: "ti-message-question" },
  { id: "private", label: "Don't use", icon: "ti-lock" },
];

// avatar colors
const avatarColors = [
  { id: "turquoise", hex: "#14BDC8", label: "Turquoise" },
  { id: "yellow", hex: "#FFD60A", label: "Yellow" },
  { id: "green", hex: "#00BF63", label: "Green" },
  { id: "white", hex: "#FFFFFF", label: "White" },
];

// Dummy household data (from our Phase 1 interviews, except for Tara)
const householdMembers = {
  elizabeth: {
    name: "Elizabeth",
    isYou: true,
    color: "turquoise",
    restrictions: ["vegetarian"],
    storage: ["Shared fridge", "Freezer"],
    sharing: "ask",
    note: "Text me before using my oat milk.",
  },
  talia: {
    name: "Talia",
    isYou: false,
    color: "yellow",
    restrictions: [],
    storage: ["Mini-fridge"],
    sharing: "share",
    note: "Happy to share my carrots and blueberries.",
  },
  reagan: {
    name: "Reagan",
    isYou: false,
    color: "green",
    restrictions: ["gluten-allergy", "dairy-free"],
    storage: ["Top shelf", "Pantry"],
    sharing: "private",
    note: "Celiac - please keep crumbs off my shelf!",
  },
  tara: {
    name: "Tara",
    isYou: false,
    color: "white",
    restrictions: ["nut-allergy", "sesame-allergy", "shellfish-allergy", "dairy-free", "halal"],
    storage: ["Shared fridge", "Pantry"],
    sharing: "ask",
    note: "EpiPen is in the drawer by the stove.",
  },
};

function getDietOption(id) {
  return dietOptions.find((option) => option.id === id);
}

function getAllergensFor(memberId) {
  const member = householdMembers[memberId];
  if (!member) return [];
  return member.restrictions.map(getDietOption).filter((option) => option && option.type === "allergy").map((option) => option.label);
}

function getStorageText(storage) {
  return storage && storage.length ? storage.join(", ") : "Not set";
}

function getSharingOption(id) {
  return sharingOptions.find((option) => option.id === id) || sharingOptions[1];
}

function getColorHex(colorId) {
  const color = avatarColors.find((c) => c.id === colorId);
  return color ? color.hex : avatarColors[0].hex;
}

// avatar with the person's first letter
function createAvatar(member, extraClass = "") {
  const avatar = document.createElement("div");
  avatar.className = `household-avatar ${extraClass}`;
  avatar.style.backgroundColor = getColorHex(member.color);
  avatar.textContent = (member.name || "?").charAt(0).toUpperCase();
  return avatar;
}

// Short message at the bottom of the screen
function showHouseholdMessage(message) {
  const box = document.getElementById("household-message");
  if (!box) return;
  box.innerHTML = `<i class="ti ti-circle-check"></i> ${escapeText(message)}`;
  box.hidden = false;
  clearTimeout(showHouseholdMessage.timer);
  showHouseholdMessage.timer = setTimeout(() => { box.hidden = true; }, 2600);
}

// Diet chips that turn on/off
/* ref: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice */
function renderDietChips(container, selectedIds) {
  container.innerHTML = "";

  dietOptions.forEach((option) => {
    const selected = selectedIds.includes(option.id);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `household-chip household-chip-${option.type}${option.custom ? " household-chip-custom" : ""}${selected ? " selected" : ""}`;
    chip.setAttribute("aria-pressed", String(selected));

    // check mark when selected
    const icon = selected
      ? "ti-check"
      : option.type === "allergy"
        ? "ti-alert-triangle"
        : "ti-leaf";
    chip.innerHTML = `<i class="ti ${icon}"></i>${option.label}`;

    chip.addEventListener("click", () => {
      const index = selectedIds.indexOf(option.id);
      if (index >= 0) selectedIds.splice(index, 1);
      else selectedIds.push(option.id);
      renderDietChips(container, selectedIds);
    });

    container.appendChild(chip);
  });
}

const householdPage = document.getElementById("household-list-view");

if (householdPage) {
  const pageTitle = document.getElementById("household-title");
  const listView = document.getElementById("household-list-view");
  const memberView = document.getElementById("member-view");
  const keyboard = document.getElementById("keyboard-image");
  const removeConfirm = document.getElementById("remove-confirm");
  const newMemberForm = document.getElementById("new-member-form");

  // Pic of the on-screen keyboard while typing (not a working keyboard)
  /* ref: https://developer.mozilla.org/en-US/docs/Web/API/Element/focus_event, https://developer.mozilla.org/en-US/docs/Web/API/Element/blur_event */
  document.querySelectorAll(".household-text-input").forEach((input) => {
    input.addEventListener("focus", () => {
      keyboard.hidden = false;
      newMemberForm.classList.add("form-keyboard-active");
    });
    input.addEventListener("blur", () => {
      keyboard.hidden = true;
      newMemberForm.classList.remove("form-keyboard-active");
    });
  });

  // --- LIST VIEW ---
  /* ref: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries */
  function renderHousehold(highlightId = null) {
    const container = document.getElementById("household-container");
    container.innerHTML = "";

    Object.entries(householdMembers).forEach(([memberId, member]) => {
      const wrapper = document.createElement("div");
      wrapper.className = "home-buttons-container household-row";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "home-button home-button-purple";
      if (memberId === highlightId) button.classList.add("household-new");

      const name = document.createElement("h3");
      name.className = "household-row-name";
      name.innerHTML = member.name + (member.isYou ? " <span class='household-you'>(you)</span>" : "");

      // warning icon if this person has an allergy (see key above the list)
      const allergens = getAllergensFor(memberId);
      const allergyIcon = document.createElement("i");
      allergyIcon.className = "ti ti-alert-triangle";
      allergyIcon.setAttribute("aria-label", `Allergies: ${allergens.join(", ")}`);
      allergyIcon.hidden = allergens.length === 0;

      const arrow = document.createElement("i");
      arrow.className = "ti ti-chevron-right";

      button.appendChild(createAvatar(member));
      button.appendChild(name);
      button.appendChild(allergyIcon);
      button.appendChild(arrow);
      button.addEventListener("click", () => openMember(memberId));

      wrapper.appendChild(button);
      container.appendChild(wrapper);
    });
  }

  function showList(highlightId = null) {
    memberView.hidden = true;
    newMemberForm.hidden = true;
    removeConfirm.hidden = true;
    listView.hidden = false;
    pageTitle.textContent = "MY HOUSEHOLD";
    renderHousehold(highlightId);
  }

  // --- ADD / EDIT MEMBER FORM, ref: https://www.w3schools.com/howto/howto_js_form_steps.asp ---
  const newMemberButton = document.getElementById("new-member-button");
  const nameInput = document.getElementById("member-name");
  const noteInput = document.getElementById("member-note");
  const nameError = document.getElementById("member-name-error");
  const stepLabel = document.getElementById("member-step-label");
  const stepBackButton = document.getElementById("member-back-button");
  const nextButton = document.getElementById("member-next-button");
  const steps = newMemberForm.querySelectorAll(".member-step");
  const reviewWrap = document.getElementById("member-review-wrap");
  const customInput = document.getElementById("custom-allergy-input");
  const customAddButton = document.getElementById("custom-allergy-add");
  const customHint = document.getElementById("custom-allergy-hint");
  const TOTAL_STEPS = 4;

  let currentStep = 1;
  let newMember = null;
  let editingId = null;

  function hideKeyboard() {
    keyboard.hidden = true;
    newMemberForm.classList.remove("form-keyboard-active");
  }

  // open the form
  function openMemberForm() {
    newMemberForm.reset();
    editingId = null;

    // start with the first color nobody is using
    const usedColors = Object.values(householdMembers).map((m) => m.color);
    const freeColor = ( avatarColors.find((c) => !usedColors.includes(c.id)) || avatarColors[0] ).id;

    newMember = {
      name: "",
      isYou: false,
      color: freeColor,
      restrictions: [],
      storage: ["Shared fridge"],
      sharing: "ask",
      note: "",
    };

    clearNameError();
    listView.hidden = true;
    memberView.hidden = true;
    newMemberForm.hidden = false;
    pageTitle.textContent = "ADD MEMBER";

    showStep(1);
  }

  // open the form for someone who's already in the household
  function openEditMember(memberId) {
    const member = householdMembers[memberId];
    newMemberForm.reset();
    editingId = memberId;

    // work on a copy so Cancel throws everything away
    newMember = {
      ...member,
      restrictions: member.restrictions.slice(),
      storage: member.storage.slice(),
    };
    nameInput.value = member.name;
    noteInput.value = member.note;

    clearNameError();
    memberView.hidden = true;
    removeConfirm.hidden = true;
    newMemberForm.hidden = false;
    pageTitle.textContent = `EDIT ${member.name.toUpperCase()}`;

    showStep("review");
  }

  function closeMemberForm(newId = null) {
    newMemberForm.reset();
    newMemberForm.hidden = true;
    hideKeyboard();

    if (editingId) {
      const id = editingId;
      editingId = null;
      openMember(id);
    } else {
      showList(newId);
    }
  }

  function clearNameError() {
    nameError.hidden = true;
    nameInput.classList.remove("invalid");
  }

  /* ref: https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset */
  function showStep(step) {
    currentStep = step;

    steps.forEach((el) => {
      el.hidden = el.dataset.step !== String(step);
    });

    if (editingId) {
      // no step dots when editing, you only open the part you want to change
      stepLabel.hidden = true;
      reviewWrap.hidden = true;
      if (step === "review") {
        stepBackButton.innerHTML = "Cancel";
        nextButton.innerHTML = '<i class="ti ti-check"></i> Save';
      } else {
        stepBackButton.innerHTML = '<i class="ti ti-arrow-left"></i> Back';
        nextButton.innerHTML = '<i class="ti ti-check"></i> Done';
      }
    } else {
      // progress dots + "Step X of Y"
      stepLabel.hidden = false;
      reviewWrap.hidden = false;
      let dots = "";
      for (let i = 1; i <= TOTAL_STEPS; i++) {
        dots += `<span class="member-dot${i < step ? " done" : ""}${i === step ? " active" : ""}"></span>`;
      }
      stepLabel.innerHTML = `${dots}<span>Step ${step} of ${TOTAL_STEPS}</span>`;

      stepBackButton.innerHTML =
        step === 1 ? "Cancel" : '<i class="ti ti-arrow-left"></i> Back';
      nextButton.innerHTML =
        step === TOTAL_STEPS ? '<i class="ti ti-user-plus"></i> Add' : 'Next <i class="ti ti-arrow-right"></i>';
    }

    if (step === 1) renderColorChoices();
    if (step === 2) {
      customInput.value = "";
      customHint.hidden = true;
      renderDietChips(
        document.getElementById("member-diet-chips"),
        newMember.restrictions,
      );
    }
    if (step === 3) {
      renderStorageChoices();
      renderSharingChoices();
    }
    if (step === 4 && !editingId) renderReview();
    if (step === "review") renderEditReview();

    hideKeyboard();
  }

  // Step 1: color circles + preview of the avatar
  function renderColorChoices() {
    const container = document.getElementById("member-colors");
    container.innerHTML = "";

    avatarColors.forEach((color) => {
      const selected = newMember.color === color.id;
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = `member-swatch${selected ? " selected" : ""}`;
      swatch.style.backgroundColor = color.hex;
      swatch.setAttribute("aria-label", color.label);
      swatch.setAttribute("aria-pressed", String(selected));
      swatch.innerHTML = selected ? '<i class="ti ti-check"></i>' : "";
      swatch.addEventListener("click", () => {
        newMember.color = color.id;
        renderColorChoices();
      });
      container.appendChild(swatch);
    });

    container.appendChild(
      createAvatar(
        { ...newMember, name: nameInput.value.trim() || "?" },
        "member-preview",
      ),
    );
  }

  nameInput.addEventListener("input", () => {
    clearNameError();
    const preview = document.querySelector(".member-preview");
    if (preview)
      preview.textContent = (nameInput.value.trim() || "?")
        .charAt(0)
        .toUpperCase();
  });

  function checkName() {
    const name = nameInput.value.trim();
    let message = "";

    if (!name) {
      message = "Please enter a name.";
    } else if (
      Object.entries(householdMembers).some(
        ([id, m]) =>
          id !== editingId && m.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      message = `${name} is already in your household.`;
    }

    if (message) {
      nameError.innerHTML = `<i class="ti ti-alert-circle"></i> ${message}`;
      nameError.hidden = false;
      nameInput.classList.add("invalid");
      return false;
    }

    newMember.name = name;
    return true;
  }

  // Step 2: type an allergy that isn't on the list.
  // it'll get added to dietOptions so it shows up for everyone in the household from then on
  function addCustomAllergy() {
    let text = customInput.value.trim().replace(/\s+/g, " ");
    if (!text) {
      customInput.focus();
      return;
    }

    // "egg" -> "Egg allergy", "Egg allergy" stays "Egg allergy"
    text = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    if (!/allergy$/i.test(text)) text += " allergy";

    // already on the list - just turn it on
    let option = dietOptions.find( (o) => o.label.toLowerCase() === text.toLowerCase(), );
    let message;
    if (option) {
      message = `${option.label} was already on the list, so it's turned on.`;
    } else {
      option = {
        id: `custom-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        label: text,
        type: "allergy",
        custom: true,
      };
      dietOptions.push(option);
      message = `${option.label} added for the whole house.`;
    }

    if (!newMember.restrictions.includes(option.id)) {
      newMember.restrictions.push(option.id);
    }

    customInput.value = "";
    customHint.innerHTML = `<i class="ti ti-circle-check"></i> ${message}`;
    customHint.hidden = false;
    customInput.blur();
    const chipBox = document.getElementById("member-diet-chips");
    renderDietChips(chipBox, newMember.restrictions);
    chipBox.scrollTop = chipBox.scrollHeight;
  }

  customAddButton.addEventListener("click", addCustomAllergy);
  customInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault(); // don't submit the whole form
      addCustomAllergy();
    }
  });

  // Step 3: where food is kept (pick as many as needed, at least one)
  function renderStorageChoices() {
    const container = document.getElementById("member-storage");
    container.innerHTML = "";

    storageOptions.forEach((place) => {
      const selected = newMember.storage.includes(place);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `household-chip household-chip-place${selected ? " selected" : ""}`;
      chip.setAttribute("aria-pressed", String(selected));
      chip.innerHTML = `<i class="ti ${selected ? "ti-check" : "ti-map-pin"}"></i>${place}`;
      chip.addEventListener("click", () => {
        const index = newMember.storage.indexOf(place);
        if (index >= 0) {
          // keep at least one place picked
          if (newMember.storage.length > 1) newMember.storage.splice(index, 1);
        } else {
          newMember.storage.push(place);
        }
        renderStorageChoices();
      });
      container.appendChild(chip);
    });
  }

  // Step 3: can others use it (pick one)
  function renderSharingChoices() {
    const container = document.getElementById("member-sharing");
    container.innerHTML = "";

    sharingOptions.forEach((option) => {
      const selected = newMember.sharing === option.id;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `household-chip household-chip-place${selected ? " selected" : ""}`;
      chip.setAttribute("aria-pressed", String(selected));
      chip.innerHTML = `<i class="ti ${selected ? "ti-check" : option.icon}"></i>${option.label}`;
      chip.addEventListener("click", () => {
        newMember.sharing = option.id;
        renderSharingChoices();
      });
      container.appendChild(chip);
    });
  }

  function dietText(member) {
    return (
      member.restrictions
        .map(getDietOption)
        .filter(Boolean)
        .map((o) => o.label)
        .join(", ") || "None"
    );
  }

  // One line of the review
  function addReviewLine(container, text, step, label) {
    const row = document.createElement("div");
    row.className = "member-review-line";
    const span = document.createElement("span");
    span.textContent = text;
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "household-small-button";
    edit.setAttribute("aria-label", label);
    edit.innerHTML = '<i class="ti ti-pencil"></i>';
    edit.addEventListener("click", () => showStep(step));
    row.appendChild(span);
    row.appendChild(edit);
    container.appendChild(row);
  }

  // Avatar + name at the top of a review
  function addReviewHead(container, member, pencilStep = null) {
    const head = document.createElement("div");
    head.className = "member-review-head";
    const who = document.createElement("div");
    who.appendChild(createAvatar(member));
    const name = document.createElement("strong");
    name.textContent = member.name;
    who.appendChild(name);
    head.appendChild(who);
    if (pencilStep) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "household-small-button";
      edit.setAttribute("aria-label", "Change name and color");
      edit.innerHTML = '<i class="ti ti-pencil"></i>';
      edit.addEventListener("click", () => showStep(pencilStep));
      head.appendChild(edit);
    }
    container.appendChild(head);
  }

  // Step 4: summary with pencil buttons to go back and fix a step
  function renderReview() {
    const review = document.getElementById("member-review");
    review.innerHTML = "";
    addReviewHead(review, newMember);
    addReviewLine(review, `Diet: ${dietText(newMember)}`, 2, "Change diet");
    addReviewLine(
      review,
      `${getStorageText(newMember.storage)} · ${getSharingOption(newMember.sharing).label}`,
      3,
      "Change storage and sharing",
    );
  }

  // Edit review
  function renderEditReview() {
    const review = document.getElementById("member-edit-review");
    review.innerHTML = "";
    addReviewHead(review, newMember, 1);
    addReviewLine(review, `Diet: ${dietText(newMember)}`, 2, "Change diet and allergies");
    addReviewLine(
      review,
      `Kept in: ${getStorageText(newMember.storage)}`,
      3,
      "Change storage",
    );
    addReviewLine(
      review,
      `Sharing: ${getSharingOption(newMember.sharing).label}`,
      3,
      "Change sharing",
    );
    addReviewLine(
      review,
      `Note: ${newMember.note || "None"}`,
      4,
      "Change note",
    );
  }

  newMemberButton.addEventListener("click", openMemberForm);

  stepBackButton.addEventListener("click", () => {
    if (editingId) {
      // Cancel throws away changes, Back returns to the card
      if (currentStep === "review") closeMemberForm();
      else {
        // put the inputs back the way they were on the card
        nameInput.value = newMember.name;
        noteInput.value = newMember.note;
        clearNameError();
        showStep("review");
      }
      return;
    }
    if (currentStep === 1) closeMemberForm();
    else showStep(currentStep - 1);
  });

  // Next -> Done -> Add -> Save
  /* ref: https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault */
  newMemberForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (currentStep === 1 && !checkName()) return;
    if (currentStep === 4) newMember.note = noteInput.value.trim();

    if (editingId) {
      if (currentStep !== "review") {
        pageTitle.textContent = `EDIT ${newMember.name.toUpperCase()}`;
        showStep("review");
        return;
      }
      householdMembers[editingId] = newMember;
      const name = newMember.name;
      closeMemberForm();
      showHouseholdMessage(`Saved ${name}'s profile`);
      return;
    }

    if (currentStep < TOTAL_STEPS) {
      showStep(currentStep + 1);
      return;
    }

    const memberId = `member-${Date.now()}`;
    householdMembers[memberId] = newMember;

    closeMemberForm(memberId);
    showHouseholdMessage(`${newMember.name} joined the household`);
  });

  // --- MEMBER VIEW (one person) ---
  const removeButton = document.getElementById("remove-member-button");
  const backToList = document.getElementById("member-back-to-list");

  let openMemberId = null;

  function openMember(memberId) {
    openMemberId = memberId;
    listView.hidden = true;
    newMemberForm.hidden = true;
    memberView.hidden = false;
    removeConfirm.hidden = true;
    document.getElementById("household-message").hidden = true;
    renderMember();
  }

  /* ref: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort */
  function renderMember() {
    const member = householdMembers[openMemberId];
    pageTitle.textContent = member.name.toUpperCase();

    const head = document.getElementById("member-head");
    head.innerHTML = "";
    head.appendChild(createAvatar(member, "household-avatar-large"));
    const name = document.createElement("h2");
    name.innerHTML = member.name + (member.isYou ? " <span class='household-you'>(you)</span>" : "");
    head.appendChild(name);

    // Diet stuff, allergies first. show every chip
    const chips = document.getElementById("member-diet");
    chips.innerHTML = "";

    const options = member.restrictions
      .map(getDietOption)
      .filter(Boolean)
      .sort(
        (a, b) => (a.type === "allergy" ? 0 : 1) - (b.type === "allergy" ? 0 : 1),
      );

    if (options.length === 0) {
      chips.innerHTML = '<h3 class="household-none">No restrictions</h3>';
    }

    options.forEach((option) => {
      const chip = document.createElement("span");
      chip.className = `household-chip household-chip-${option.type}${option.custom ? " household-chip-custom" : ""} selected static`;
      chip.innerHTML = `<i class="ti ${option.type === "allergy" ? "ti-alert-triangle" : "ti-leaf"}"></i>${option.label}`;
      chips.appendChild(chip);
    });

    document.getElementById("member-storage-text").textContent =
      `Food kept in: ${getStorageText(member.storage)}`;

    const sharing = getSharingOption(member.sharing);
    document.getElementById("member-sharing-icon").className = `ti ${sharing.icon}`;
    document.getElementById("member-sharing-text").textContent = sharing.label;

    const note = document.getElementById("member-note-text");
    note.innerHTML = member.note ? `<i class="ti ti-note"></i><span>${member.note}</span>` : '<span class="household-none">No note</span>';

    // you can't remove yourself
    removeButton.hidden = !!member.isYou;
  }

  // Back to Household (works with tap or Enter key)
  /* ref: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role */
  backToList.addEventListener("click", () => showList());
  backToList.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showList();
    }
  });

  // Edit opens the whole profile
  document
    .getElementById("edit-member-button")
    .addEventListener("click", () => openEditMember(openMemberId));

  // Remove member
  removeButton.addEventListener("click", () => {
    const member = householdMembers[openMemberId];
    document.getElementById("remove-confirm-text").textContent = `Remove ${member.name} from the household?`;
    document.getElementById("household-message").hidden = true;
    removeConfirm.hidden = false;
  });

  document.getElementById("cancel-remove").addEventListener("click", () => {
    removeConfirm.hidden = true;
  });

  document.getElementById("confirm-remove").addEventListener("click", () => {
    const name = householdMembers[openMemberId].name;
    delete householdMembers[openMemberId];
    showList();
    showHouseholdMessage(`${name} was removed`);
  });

  showList();
}

//RECIPES!!
const recipeContainer = document.getElementById("recipes-container");

//sample recipes!!
const recipes = {
  "banana-bread": {
    name: "Banana Bread",
    ingredients: [
      { name: "Ripe Bananas", quantity: 4, unit: "ct" },
      { name: "Melted Salted Butter", quantity: "1/3", unit: "cup"},
      { name: "Egg Beaten", quantity: 1, unit: "ct"},
      { name: "Whole Wheat Flour", quantity: 1, unit: "cup" },
    ],

    instructions: [
      "Peel the bananas and smash them in a mixing bowl.",
      "While doing so, completely melt 1/3 cup of salted butter.",
      "Mix the melted butter, beaten egg, and whole wheat flour until combined.",
      "Pour batter into a greased loaf pan, bake at 350F for 50-60 minutes.",
    ],
  },
};

//load saved recipes:
const savedRecipes = localStorage.getItem("recipes");
if (savedRecipes) {
  const saved = JSON.parse(savedRecipes);

  Object.keys(recipes).forEach((id) => {
    delete recipes[id];
  });

  Object.assign(recipes, saved);
}

function saveRecipes() {
  localStorage.setItem("recipes", JSON.stringify(recipes));
}

//get specific recipe vars:
const recipeTitle = document.getElementById("recipe-title");
const recipeIngredients = document.getElementById("recipe-ingredients");
const recipeStepsLink = document.getElementById("recipe-steps-link");

const recipeParams = new URLSearchParams(window.location.search);
const recipeId = recipeParams.get("id");
const recipe = recipes[recipeId];

//set title:
if (recipe && recipeTitle) {
  recipeTitle.textContent = recipe.name.toUpperCase();
  document.title = `Got It? - ${recipe.name} Ingredients`;
}

// Recipe ingredient display and editing
const ingredientOverlay = document.getElementById("ingredient-edit-overlay");
const ingredientEditForm = document.getElementById("ingredient-edit-form");
const ingredientEditTitle = document.getElementById("ingredient-edit-title");
const ingredientNameInput = document.getElementById("ingredient-edit-name");
const ingredientQuantityInput = document.getElementById("item-quantity");
const ingredientUnitInput = document.getElementById("item-unit");
const addRecipeIngredientButton = document.getElementById(
  "add-recipe-ingredient",
);
const deleteRecipeIngredientButton = document.getElementById(
  "delete-recipe-ingredient",
);
const cancelIngredientEditButton = document.getElementById(
  "cancel-ingredient-edit",
);

let editingIngredientIndex = null;

const recipeIngredientsView = document.getElementById(
  "recipe-ingredients-view",
);
const recipeIngredientsBack = document.getElementById(
  "recipe-ingredients-back",
);
const ingredientKeyboard = document.getElementById("keyboard-image");

// Show the visual keyboard while editing an ingredient field
if (ingredientKeyboard && ingredientEditForm) {
  ingredientEditForm.querySelectorAll("input").forEach((input) => {
    input.addEventListener("focus", () => {
      ingredientKeyboard.hidden = false;
    });

    input.addEventListener("blur", () => {
      ingredientKeyboard.hidden = true;
    });
  });
}

//display ingredients: (and checkboxes!)
function displayRecipeIngredients() {
  if (!recipe || !recipeIngredients) return;

  recipeIngredients.innerHTML = "";

  recipe.ingredients.forEach((ingredient, index) => {
    const listItem = document.createElement("li");
    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = index;
    checkbox.className = "ingredient-checkbox";

    const ingredientText = document.createElement("span");
    ingredientText.textContent = `${ingredient.name} - ${ingredient.quantity} ${ingredient.unit}`;

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "ingredient-pencil-button";
    editButton.innerHTML = '<i class="ti ti-pencil"></i>';
    editButton.setAttribute("aria-label", `Edit ${ingredient.name}`);

    editButton.addEventListener("click", () => {
      openIngredientEditor(index);
    });

    label.appendChild(checkbox);
    label.appendChild(ingredientText);

    listItem.appendChild(label);
    listItem.appendChild(editButton);

    recipeIngredients.appendChild(listItem);
  });
}

// Open editor for an existing ingredient or a new one
function openIngredientEditor(index = null) {
  if (!recipe || !ingredientOverlay) return;

  editingIngredientIndex = index;
  ingredientEditForm.reset();

  if (index !== null) {
    const ingredient = recipe.ingredients[index];

    ingredientEditTitle.textContent = "Edit Ingredient";
    ingredientNameInput.value = ingredient.name;
    ingredientQuantityInput.value = ingredient.quantity;
    ingredientUnitInput.value = ingredient.unit

    deleteRecipeIngredientButton.hidden = false;
  } else {
    ingredientEditTitle.textContent = "Add Ingredient";
    deleteRecipeIngredientButton.hidden = true;
  }

  recipeIngredientsView.hidden = true;
  recipeIngredientsBack.hidden = true;
  ingredientOverlay.hidden = false;
  ingredientNameInput.focus();
}

// Close popup without saving
function closeIngredientEditor() {
  ingredientNameInput.blur();
  ingredientQuantityInput.blur();

  ingredientOverlay.hidden = true;
  recipeIngredientsView.hidden = false;
  recipeIngredientsBack.hidden = false;

  if (ingredientKeyboard) {
    ingredientKeyboard.hidden = true;
  }

  ingredientEditForm.reset();
  editingIngredientIndex = null;
}

// Set up editing actions
if (recipe && ingredientEditForm) {
  // Add new ingredient
  addRecipeIngredientButton.addEventListener("click", () => {
    openIngredientEditor();
  });

  // Cancel changes
  cancelIngredientEditButton.addEventListener("click", () => {
    closeIngredientEditor();
  });

  // Save ingredient
  ingredientEditForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = ingredientNameInput.value.trim();
    const quantity = ingredientQuantityInput.value.trim();
    const unit = ingredientUnitInput.value;

    if (!name || !quantity || !unit) return;

    const updatedIngredient = {
      name: name,
      quantity: quantity,
      unit: unit,
    };

    if (editingIngredientIndex === null) {
      recipe.ingredients.push(updatedIngredient);
    } else {
      recipe.ingredients[editingIngredientIndex] = updatedIngredient;
    }

    saveRecipes();
    displayRecipeIngredients();
    closeIngredientEditor();
  });

  // Delete ingredient
  deleteRecipeIngredientButton.addEventListener("click", () => {
    if (editingIngredientIndex === null) return;

    const ingredient = recipe.ingredients[editingIngredientIndex];

    const confirmed = confirm(`Delete "${ingredient.name}" from this recipe?`);

    if (!confirmed) return;

    recipe.ingredients.splice(editingIngredientIndex, 1);

    saveRecipes();
    displayRecipeIngredients();
    closeIngredientEditor();
  });
}

displayRecipeIngredients();

// set link to recipe steps:
if (recipe && recipeStepsLink) {
  recipeStepsLink.href = `recipe-steps.html?id=${recipeId}`;
}

//display recipe instrucitons:

//display recipe instrucitons:
const recipeInstructions = document.getElementById("recipe-instructions");

function displayRecipeInstructions() {
  if (!recipe || !recipeInstructions) return;

  recipeInstructions.innerHTML = "";

  recipe.instructions.forEach((step) => {
    const listItem = document.createElement("li");
    const instructionText = document.createElement("h3");

    instructionText.textContent = step;
    listItem.appendChild(instructionText);
    recipeInstructions.appendChild(listItem);
  });
}

displayRecipeInstructions();

// Edit recipe steps popup
const editRecipeStepsButton = document.getElementById(
  "edit-recipe-steps-button",
);
const recipeStepsOverlay = document.getElementById("recipe-steps-overlay");
const stepToEdit = document.getElementById("step-to-edit");
const stepInsertContainer = document.getElementById("step-insert-container");
const stepInsertPosition = document.getElementById("step-insert-position");
const stepToEditLabel = document.querySelector('label[for="step-to-edit"]');
const stepEditText = document.getElementById("step-edit-text");
const saveRecipeStepButton = document.getElementById("save-recipe-step");
const addRecipeStepButton = document.getElementById("add-recipe-step");
const deleteRecipeStepButton = document.getElementById("delete-recipe-step");
const cancelRecipeStepEditButton = document.getElementById(
  "cancel-recipe-step-edit",
);

// Visual keyboard for recipe step editing
const recipeStepKeyboard = document.getElementById("keyboard-image");
const recipeStepsView = document.getElementById("recipe-steps-view");
const recipeStepsBody = document.getElementById("recipe-steps-body");

function closeRecipeStepEditor() {
  recipeStepsOverlay.hidden = true;
  recipeStepsView.hidden = false;
  document.getElementById("recipe-steps-back").hidden = false;
  recipeStepKeyboard.hidden = true;
  recipeStepsBody.classList.remove("keyboard-open");
}

if (stepEditText && recipeStepKeyboard) {
  stepEditText.addEventListener("focus", () => {
    recipeStepKeyboard.hidden = false;
    recipeStepsBody.classList.add("keyboard-open");
  });

  stepEditText.addEventListener("blur", () => {
    recipeStepKeyboard.hidden = true;
    recipeStepsBody.classList.remove("keyboard-open");
  });
}

if (recipe && editRecipeStepsButton && recipeStepsOverlay) {
  // Populate dropdown with existing steps
  function populateStepChoices(selectedIndex = 0) {
    stepToEdit.innerHTML = "";

    recipe.instructions.forEach((step, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = `Step ${index + 1}`;
      stepToEdit.appendChild(option);
    });

    if (recipe.instructions.length > 0) {
      stepToEdit.value = String(
        Math.min(selectedIndex, recipe.instructions.length - 1),
      );
      stepEditText.value = recipe.instructions[Number(stepToEdit.value)];
      deleteRecipeStepButton.hidden = false;
      saveRecipeStepButton.hidden = false;
    } else {
      stepEditText.value = "";
      deleteRecipeStepButton.hidden = true;
      saveRecipeStepButton.hidden = true;
    }
  }

  // Open popup

  // Open popup to edit existing steps
  editRecipeStepsButton.addEventListener("click", () => {
    populateStepChoices();

    stepToEdit.hidden = false;
    stepToEditLabel.hidden = false;
    stepInsertContainer.hidden = true;

    recipeStepsOverlay.querySelector("h3").textContent = "Edit Recipe Steps";
    saveRecipeStepButton.textContent = "Save Step";
    deleteRecipeStepButton.hidden = recipe.instructions.length === 0;
    saveRecipeStepButton.hidden = recipe.instructions.length === 0;

    recipeStepsView.hidden = true;
    document.getElementById("recipe-steps-back").hidden = true;
    recipeStepsOverlay.hidden = false;
  });

  // Save changes to an existing step or insert a new one
  saveRecipeStepButton.addEventListener("click", () => {
    const updatedText = stepEditText.value.trim();
    if (!updatedText) return;

    if (!stepInsertContainer.hidden) {
      const insertIndex = Number(stepInsertPosition.value);
      recipe.instructions.splice(insertIndex, 0, updatedText);
    } else {
      if (stepToEdit.value === "") return;
      recipe.instructions[Number(stepToEdit.value)] = updatedText;
    }

    saveRecipes();
    displayRecipeInstructions();
    closeRecipeStepEditor();
  });

  // Add a new step using the styled popup
  addRecipeStepButton.addEventListener("click", () => {
    stepInsertPosition.innerHTML = "";

    // Allow insertion before the first step or after any existing step
    for (let index = 0; index <= recipe.instructions.length; index++) {
      const option = document.createElement("option");
      option.value = index;

      if (index === 0 && recipe.instructions.length > 0) {
        option.textContent = "Before Step 1";
      } else if (index === recipe.instructions.length) {
        option.textContent = "At the End";
      } else {
        option.textContent = `After Step ${index}`;
      }

      stepInsertPosition.appendChild(option);
    }

    stepInsertPosition.value = String(recipe.instructions.length);

    stepToEdit.hidden = true;
    stepToEditLabel.hidden = true;
    stepInsertContainer.hidden = false;

    stepEditText.value = "";
    deleteRecipeStepButton.hidden = true;
    saveRecipeStepButton.hidden = false;

    recipeStepsOverlay.querySelector("h3").textContent = "Add Recipe Step";
    saveRecipeStepButton.textContent = "Add Step";
    recipeStepsView.hidden = true;
    document.getElementById("recipe-steps-back").hidden = true;
    recipeStepsOverlay.hidden = false;
    stepEditText.focus();
  });

  // Change selected step
  stepToEdit.addEventListener("change", () => {
    const selectedIndex = Number(stepToEdit.value);
    stepEditText.value = recipe.instructions[selectedIndex] ?? "";
  });

  // Delete selected step
  deleteRecipeStepButton.addEventListener("click", () => {
    if (stepToEdit.value === "") return;

    const index = Number(stepToEdit.value);

    if (!confirm(`Delete Step ${index + 1}?`)) return;

    recipe.instructions.splice(index, 1);

    saveRecipes();
    displayRecipeInstructions();
    populateStepChoices(Math.max(0, index - 1));
  });

  // Cancel editing
  cancelRecipeStepEditButton.addEventListener("click", () => {
    closeRecipeStepEditor();
  });
}

//set link back to ingredients from listed steps:
const backToIngredientsLink = document.getElementById("back-to-ingredients");
if (recipe && backToIngredientsLink) {
  backToIngredientsLink.href = `recipe-ingredients.html?id=${recipeId}`;
}

if (recipeContainer) {
  const newRecipeButton = document.getElementById("new-list-button");
  const newRecipeForm = document.getElementById("new-recipe-form");
  const cancelRecipeButton = document.getElementById("cancel-recipe");
  const recipeNameInput = document.getElementById("recipe-name");
  const recipeIngredientsForm = document.getElementById(
    "new-recipe-ingredients-form",
  );
  const recipeStepsForm = document.getElementById("new-recipe-steps-form");
  const continueToStepsButton = document.getElementById("continue-to-steps");
  const backToIngredientsButton = document.getElementById(
    "back-to-ingredients",
  );
  const backToRecipeNameButton = document.getElementById("back-to-recipe-name");

  //grab keyboard image for recipe forms
  const recipeKeyboard = document.getElementById("keyboard-image");

  // show the keyboard when focusing on any of the recipe forms, hide it when not
  if (recipeKeyboard) {
    //grab the three forms for recipes
    [newRecipeForm, recipeIngredientsForm, recipeStepsForm].forEach((form) => {
      //we use focusin here because the event has to attach to the form itself, not the input inside it as more inputs show up as the form is being used
      form.addEventListener("focusin", (event) => {
        // filter only fori nput and textarea elements when a keyboard is really needed
        if (event.target.matches("input, textarea")) {
          recipeKeyboard.hidden = false;
        }
      });

      form.addEventListener("focusout", () => {
        recipeKeyboard.hidden = true;
      });
    });
  }

  // display recipe buttons:

  function displayAllRecipeButtons() {
    recipeContainer.innerHTML = "";

    Object.entries(recipes).forEach(([id, recipe]) => {
      const wrapper = document.createElement("div");
      wrapper.className = "home-buttons-container grocery-list-row";

      // Main recipe button
      const link = document.createElement("a");
      link.href = `recipe-ingredients.html?id=${encodeURIComponent(id)}`;

      const button = document.createElement("div");
      button.className = "home-button home-button-turquoise recipe-button";

      const title = document.createElement("h3");
      title.textContent = recipe.name;

      const icon = document.createElement("i");
      icon.className = "ti ti-chef-hat";

      button.appendChild(title);
      button.appendChild(icon);
      link.appendChild(button);

      // Three-dot menu
      const menuButton = document.createElement("button");
      menuButton.type = "button";
      menuButton.className = "grocery-menu-button";
      menuButton.innerHTML = '<i class="ti ti-dots-vertical"></i>';
      menuButton.setAttribute("aria-label", `Options for ${recipe.name}`);
      menuButton.setAttribute("aria-expanded", "false");

      const menu = document.createElement("div");
      menu.className = "grocery-options-menu";
      menu.hidden = true;

      function createMenuOption(text, iconClass, onClick) {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "grocery-menu-option";

        option.innerHTML = `<i class="ti ${iconClass}"></i>`;

        const label = document.createElement("span");
        label.textContent = text;
        option.appendChild(label);

        option.addEventListener("click", () => {
          menu.hidden = true;
          onClick();
        });

        return option;
      }

      // Edit recipe
      menu.appendChild(
        createMenuOption("Rename", "ti-pencil", () => {
          openRecipeForm(id);
        }),
      );

      // Delete recipe
      const deleteOption = createMenuOption("Delete", "ti-trash", () => {
        deleteRecipe(id);
      });

      deleteOption.classList.add("delete-option");
      menu.appendChild(deleteOption);

      // Toggle menu
      menuButton.addEventListener("click", () => {
        const shouldOpen = menu.hidden;

        document
          .querySelectorAll(".grocery-options-menu")
          .forEach((otherMenu) => {
            otherMenu.hidden = true;
          });

        document
          .querySelectorAll(".grocery-menu-button")
          .forEach((otherButton) => {
            otherButton.setAttribute("aria-expanded", "false");
          });

        menu.hidden = !shouldOpen;
        menuButton.setAttribute("aria-expanded", String(shouldOpen));
      });

      const menuContainer = document.createElement("div");
      menuContainer.className = "grocery-menu-container";

      menuContainer.appendChild(menuButton);
      menuContainer.appendChild(menu);

      wrapper.appendChild(link);
      wrapper.appendChild(menuContainer);

      recipeContainer.appendChild(wrapper);
    });

    recipeContainer.appendChild(newRecipeButton);
  }

  displayAllRecipeButtons();

  let editingRecipeId = null;

  // Open recipe form for creating or editing
  function openRecipeForm(id = null) {
    editingRecipeId = null;
    newRecipeForm.reset();

    const submitButton = document.getElementById("recipe-name-submit");

    if (id && recipes[id]) {
      // Renaming an existing recipe
      editingRecipeId = id;
      recipeNameInput.value = recipes[id].name;

      newRecipeForm.querySelector("h3").textContent = "Rename Recipe";
      submitButton.textContent = "Save Name";
    } else {
      // Creating a new recipe
      newRecipeForm.querySelector("h3").textContent = "Create a Recipe";
      submitButton.textContent = "Continue to Ingredients";
    }

    recipeContainer.hidden = true;
    newRecipeForm.hidden = false;
  }

  // Delete an existing recipe
  function deleteRecipe(id) {
    if (!recipes[id]) return;

    const confirmed = confirm(
      `Are you sure you want to delete "${recipes[id].name}"?`,
    );

    if (!confirmed) return;

    delete recipes[id];

    saveRecipes();
    displayAllRecipeButtons();
  }

  // make new recipe if prompted and save to local storage
  if (newRecipeButton && newRecipeForm) {
    newRecipeButton.addEventListener("click", () => {
      openRecipeForm();
    });
  }

  // cancel new recipe if prompted
  if (cancelRecipeButton && newRecipeForm) {
    cancelRecipeButton.addEventListener("click", () => {
      newRecipeForm.reset();
      editingRecipeId = null;
      recipeContainer.hidden = false;
      newRecipeForm.hidden = true;
    });
  }

  // Handle creating or renaming a recipe
  if (newRecipeForm && recipeIngredientsForm) {
    newRecipeForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const recipeName = recipeNameInput.value.trim();

      if (!recipeName) return;

      if (editingRecipeId !== null) {
        // Rename existing recipe
        recipes[editingRecipeId].name = recipeName;

        saveRecipes();
        editingRecipeId = null;

        newRecipeForm.reset();
        newRecipeForm.hidden = true;

        displayAllRecipeButtons();
        recipeContainer.hidden = false;
      } else {
        // Continue creating a new recipe
        newRecipeForm.hidden = true;
        recipeIngredientsForm.hidden = false;
      }
    });
  }

  // move from recipeingredients form to recipe instruction form
  if (recipeIngredientsForm && recipeStepsForm) {
    recipeIngredientsForm.addEventListener("submit", (event) => {
      event.preventDefault();

      recipeIngredientsForm.hidden = true;
      recipeStepsForm.hidden = false;
    });
  }

  // go back to recipe ingredient form:
  if (backToIngredientsButton && recipeIngredientsForm && recipeStepsForm) {
    backToIngredientsButton.addEventListener("click", () => {
      recipeStepsForm.hidden = true;
      recipeIngredientsForm.hidden = false;
    });
  }

  // go back to recipe name form:
  if (backToRecipeNameButton && recipeIngredientsForm && newRecipeForm) {
    backToRecipeNameButton.addEventListener("click", () => {
      recipeIngredientsForm.hidden = true;
      newRecipeForm.hidden = false;
    });
  }

  // add another ingredient:
  const addIngredientButton = document.getElementById("add-ingredient-button");
  const newRecipeIngredients = document.getElementById(
    "new-recipe-ingredients",
  );

  if (addIngredientButton && newRecipeIngredients) {
    addIngredientButton.addEventListener("click", () => {
      const ingredientDiv = document.createElement("div");

      ingredientDiv.innerHTML = `
                <input type="text" class="ingredient-name" placeholder="Ingredient" required>
                <input type="text" class="ingredient-quantity" placeholder="Quantity" required>`;

      newRecipeIngredients.appendChild(ingredientDiv);
    });
  }

  // add another instruction step:
  const addInstructionButton = document.getElementById(
    "add-instruction-button",
  );
  const newRecipeInstructions = document.getElementById(
    "new-recipe-instructions",
  );

  if (addInstructionButton && newRecipeInstructions) {
    addInstructionButton.addEventListener("click", () => {
      const stepNumber =
        newRecipeInstructions.querySelectorAll(".instruction-text").length + 1;

      const stepDiv = document.createElement("div");

      stepDiv.innerHTML = `
                <label>Step ${stepNumber}:</label>
                <textarea class="instruction-text" placeholder="Describe this step" rows="1" required></textarea>`;

      newRecipeInstructions.appendChild(stepDiv);
    });
  }

  // finish and create recipe
  if (recipeStepsForm) {
    recipeStepsForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const recipeName = recipeNameInput.value.trim();
      const recipeId = `recipe-${Date.now()}`;

      //collect ingredients:
      const ingredientNames = document.querySelectorAll(".ingredient-name");
      const ingredientQuantities = document.querySelectorAll(
        ".ingredient-quantity",
      );
      const ingredients = [];

      ingredientNames.forEach((element, index) => {
        ingredients.push({
          name: element.value.trim(),
          quantity: ingredientQuantities[index].value.trim(),
        });
      });

      //collect instructions:
      const instructionInputs = document.querySelectorAll(".instruction-text");
      const instructions = [];

      instructionInputs.forEach((element) => {
        instructions.push(element.value.trim());
      });

      //create the recipe, add to local storage:
      recipes[recipeId] = {
        name: recipeName,
        ingredients: ingredients,
        instructions: instructions,
      };

      saveRecipes();
      editingRecipeId = null;

      //show reicpe list again:
      recipeStepsForm.reset();
      recipeIngredientsForm.reset();
      newRecipeForm.reset();

      recipeStepsForm.hidden = true;
      displayAllRecipeButtons();
      recipeContainer.hidden = false;
    });
  }
}

//add groceries from recipes to grocery lists!!
const addToGroceryListButton = document.getElementById(
  "add-to-grocery-list-button",
);
const groceryListChooseForm = document.getElementById("grocery-list-popup");
const groceryStoreChoice = document.getElementById("grocery-list-select");
const confirmAddingButton = document.getElementById("confirm-add-ingredients");
const cancelAddingButton = document.getElementById("cancel-add-ingredients");
const groceryMessage = document.getElementById("grocery-list-message");
const addedSucessfully = document.getElementById("added-sucessfully");

if (
  addToGroceryListButton &&
  groceryListChooseForm &&
  groceryStoreChoice &&
  confirmAddingButton &&
  cancelAddingButton &&
  groceryMessage
) {
  // open if button is clicked open stotre choice form:
  addToGroceryListButton.addEventListener("click", () => {
    addedSucessfully.hidden = true;

    const checkedRecipeIngredients = document.querySelectorAll(
      "#recipe-ingredients .ingredient-checkbox:checked",
    );

    groceryStoreChoice.innerHTML = "";
    groceryMessage.textContent = "";

    if (checkedRecipeIngredients.length == 0) {
      groceryListChooseForm.hidden = true;
      groceryMessage.textContent = "Please check at least one ingredient.";
      groceryMessage.hidden = false;
      return;
    } else {
      groceryMessage.hidden = true;
      groceryMessage.textContent = "";
      groceryStoreChoice.innerHTML = "";

      Object.entries(groceryLists).forEach(([listId, list]) => {
        const choice = document.createElement("option");
        choice.value = listId;
        choice.textContent = list.name;
        groceryStoreChoice.appendChild(choice);
      });

      groceryStoreChoice.hidden = false;
      confirmAddingButton.hidden = false;
    }
    groceryListChooseForm.hidden = false;
  });

  //add ingredients to correct grocery list:
  confirmAddingButton.addEventListener("click", () => {
    const listId = groceryStoreChoice.value;
    const itemsChosen = groceryLists[listId];

    if (!itemsChosen) {
      groceryMessage.textContent = "Please select a Grocery List.";
      return;
    }

    const checkedRecipeIngredients = document.querySelectorAll(
      "#recipe-ingredients .ingredient-checkbox:checked",
    );

    checkedRecipeIngredients.forEach((item) => {
      const ingredient = recipe.ingredients[Number(item.value)];

      if (ingredient) {
        itemsChosen.items.push({
          id: Date.now(),
          name: ingredient.name,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          checked: false,
        });
      }
    });

    saveGroceryLists();

    groceryListChooseForm.hidden = true;
    groceryMessage.textContent = "";
    addedSucessfully.hidden = false;
  });

  //cancel and close the pop up if chosen: (reset everything)
  cancelAddingButton.addEventListener("click", () => {
    groceryListChooseForm.hidden = true;
    groceryMessage.textContent = "";
    groceryStoreChoice.innerHTML = "";
    groceryStoreChoice.hidden = false;
    confirmAddingButton.hidden = false;
  });
}

//get hamburger menu buttons on each page
hamButtons = document.querySelectorAll(".menu-button");
hamButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // navigate to the menu page whenever the hamburger menu is clicked
    window.location.href = "menu.html";
  });
});

// close button on the menu returns to the previous page, or Inventory if there is none
const closeMenuButton = document.getElementById("close-menu-button");

if (closeMenuButton) {
  closeMenuButton.addEventListener("click", () => {
    // check if the tab has history where it went to another page
    if (history.length > 1) {
      history.back();

      // if no history, remove!
    } else {
      window.location.href = "index.html";
    }
  });
}
