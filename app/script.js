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
      { id: 1, name: "Milk", quantity: 1, unit: "gallon", checked: false },
      { id: 2, name: "Eggs", quantity: 12, unit: "count", checked: false },
      { id: 3, name: "Bananas", quantity: 6, unit: "count", checked: false },
      { id: 5, name: "Bread", quantity: 1, unit: "loaf", checked: false },
    ],
  },

  costco: {
    name: "Costco",
    items: [
      { id: 1, name: "Rice", quantity: 5, unit: "lbs", checked: false },
      { id: 2, name: "Chicken", quantity: 4, unit: "lbs", checked: false },
      { id: 3, name: "Eggs", quantity: 24, unit: "count", checked: false },
      { id: 4, name: "Water", quantity: 1, unit: "case", checked: false },
    ],
  },
};

// dummy inventory data
const inventoryLists = {
  fridge: {
    name: "Fridge",
    // For the expirationDate part the data type will be type="date" but it can be stored as a string since date.value is "YYYY-MM-DD"
    items: [
      { id: 1, name: "Ground Beef", quantity: 2, unit: "lbs", expirationDate: "2026-10-28"},
      { id: 2, name: "Eggs", quantity: 16, unit: "count", expirationDate: "2026-11-12"},
      { id: 3, name: "Milk", quantity: 1, unit: "gallon", expirationDate: "2026-10-29"},
    ],
  },

  pantry: {
    name: "Pantry",
    items: [
      { id: 1, name: "Spaghetti", quantity: 5, unit: "lbs", expirationDate: "2027-04-21"},
      { id: 2, name: "Fruit loops", quantity: 1, unit: "box", expirationDate: "2027-09-30"},
      { id: 3, name: "Water", quantity: 1, unit: "case", expirationDate: "2028-10-31"},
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
    icon.className = "ti ti-chevron-right";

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
      createMenuOption("Rename List", "ti-pencil", () => {
        openListForm(listId);
      })
    );

    // Duplicate option
    menu.appendChild(
      createMenuOption("Duplicate List", "ti-copy", () => {
        duplicateGroceryList(listId);
      })
    );

    // Delete option
    const deleteOption = createMenuOption(
      "Delete List",
      "ti-trash",
      () => {
        deleteGroceryList(listId);
      }
    );
    deleteOption.classList.add("delete-option");
    menu.appendChild(deleteOption);

    // Open/close the menu
    menuButton.addEventListener("click", () => {
      const shouldOpen = menu.hidden;

      // Close any other open menus
      document.querySelectorAll(".grocery-options-menu").forEach((otherMenu) => {
        otherMenu.hidden = true;
      });

      document.querySelectorAll(".grocery-menu-button").forEach((otherButton) => {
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
function duplicateGroceryList(listId) {
  const originalList = groceryLists[listId];

  if (!originalList) return;

  // Generate a unique ID for the copied list
  const newListId = `list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Copy the list and all its items
  groceryLists[newListId] = {
    name: `${originalList.name} (Copy)`,
    items: originalList.items.map((item) => ({ ...item })),
  };

  // Save the new list
  saveGroceryLists();

  // Refresh the displayed grocery lists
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

if (newListButton && newListForm) {
  const cancelButton = document.getElementById("cancel-new-list");
  const listNameInput = document.getElementById("new-list-name");
  const formTitle = document.getElementById("list-form-title");
  const saveButton = document.getElementById("save-list-button");
  const listsContainer = document.getElementById("grocery-lists-container");

  // Open form for creating or renaming a list
  function openListForm(listId = null) {
    editingListId = listId;
    newListForm.reset();

    if (listId && groceryLists[listId]) {
      formTitle.textContent = "Edit Grocery List";
      saveButton.textContent = "Save Changes";
      listNameInput.value = groceryLists[listId].name;
    } else {
      formTitle.textContent = "Create Grocery List";
      saveButton.textContent = "Create List";
    }

    listsContainer.hidden = true;
    newListButton.parentElement.hidden = true;
    newListForm.hidden = false;
  }

  // Close form and return to lists
  function closeListForm() {
    newListForm.reset();
    newListForm.hidden = true;
    editingListId = null;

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

    if (!name) return;

    if (editingListId) {
      // Rename existing list
      groceryLists[editingListId].name = name;
    } else {
      // Create new list
      const listId = `list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      groceryLists[listId] = {
        name: name,
        items: []
      };
    }

    saveGroceryLists();
    renderGroceryLists();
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

  if (groceryList) {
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

    sortSelect.addEventListener("change", () => {
      currentSort = sortSelect.value;
      renderGroceryList();
    });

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
      addButton.hidden = true;
      backButton.hidden = true;
      sortSelect.parentElement.hidden = true;
      form.hidden = false;
    }

    // Close the form and return to grocery list
    function closeItemForm() {
      form.reset();
      form.hidden = true;
      editingItem = null;

      listHeader.hidden = false;
      sortSelect.parentElement.hidden = false;
      listItems.hidden = false;
      backButton.hidden = false;
      addButton.hidden = false;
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
      location.reload();
    }
  });
}

// add items to inventory:
const inventoryContainer = document.querySelector(".grocery-list");

if (inventoryContainer) {

    const storageParams = new URLSearchParams(window.location.search);
    const listId = storageParams.get("id") || inventoryContainer.dataset.list;
    const inventoryList = inventoryLists[listId]

    if (inventoryList) {
      const storageAreaTitle = document.getElementById("storage-area-title");

      if (storageAreaTitle) {
        storageAreaTitle.textContent = inventoryList.name.toUpperCase();
      }

      const addButton = document.getElementById("add-item-button");
      const backButton = document.getElementById("back-button");
      const form = document.getElementById("add-item-form");
      const formTitle = document.getElementById("item-form-title");
      const saveButton = document.getElementById("save-item-button");
      let editingInventoryItem = null;
      const listHeader = inventoryContainer.querySelector(".grocery-list-header");
      const listItems = inventoryContainer.querySelector(".grocery-list-items");

      let currentSort = "default";
      const sortSelect = document.getElementById("grocery-sort-select");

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
          expiration.textContent = item.expirationDate || "";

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

          localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));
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

          listItems.appendChild(row)

        })
      } renderInventoryItems();

      // func to edit inventory items:
      function openInventoryForm(item) {
        editingInventoryItem = item;

        document.getElementById("item-name").value = item.name;
        document.getElementById("item-quantity").value = item.quantity;
        document.getElementById("item-unit").value = item.unit;
        document.getElementById("item-expiration").value = item.expirationDate || "";

        formTitle.textContent = "Edit Inventory Item";
        saveButton.textContent = "Save Changes"

        listHeader.hidden = true;
        listItems.hidden = true;
        addButton.hidden = true;
        backButton.hidden = true;
        // we use parentElement here so the "Sort:" words are hidden too!
        sortSelect.parentElement.hidden = true;
        form.hidden = false;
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
        sortSelect.parentElement.hidden = true;
        backButton.hidden = true;
        form.hidden = false;
      })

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
          name : name,
          quantity: quantity,
          unit: unit,
          expirationDate: expirationDate

        };

        // add new items to inventory
        inventoryList.items.push(newItem)

      }
      localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));
      renderInventoryItems();

      form.reset();
      form.hidden = true;

      listHeader.hidden = false;
      listItems.hidden = false;
      addButton.hidden = false;
      sortSelect.parentElement.hidden = false;
      backButton.hidden = false;
   
      });

      // make cancel button when adding an item:
      const cancelButton = document.getElementById("cancel-add-item");

      cancelButton.addEventListener("click", () => {
        editingInventoryItem = null;
        form.reset();
        form.hidden = true;

        listHeader.hidden = false;
        listItems.hidden = false;
        addButton.hidden = false;
        sortSelect.parentElement.hidden = false;
        backButton.hidden = false;
      })
  }

  }

  // adding a new storage area
  const newStorageAreaButton = document.getElementById("new-storage-area-button");
  const newStorageAreaForm = document.getElementById("new-storage-area-form");
  const cancelStorageAreaButton = document.getElementById("cancel-storage-area");
  const storageAreaNameInput = document.getElementById("storage-area-name");
  const storageAreaContainer = document.getElementById("storage-areas-container");

  if (storageAreaContainer) {
    Object.entries(inventoryLists).forEach(([id, area]) => {
      // removed the if statement here so all lists get delete button
      // this is the only change needed because the two existing demo lists already have id's that the function can ingest!
      // they were just hardcoded as links but this function renders all lists together in a loop so use this to render them instead
        const button = document.createElement("a");
        button.href = `custom-storage-area.html?id=${id}`;
        button.className = "home-button home-button-green";
        button.innerHTML = `<h3>${area.name}</h3><i class="ti ti-chevron-right"></i>`;
        storageAreaContainer.appendChild(button);
    });
  }
  
  if (newStorageAreaButton && newStorageAreaForm) {
    newStorageAreaButton.addEventListener("click", () => {
      newStorageAreaForm.hidden = false;
      newStorageAreaButton.hidden = true;
    });
  }

  if (cancelStorageAreaButton && newStorageAreaForm && newStorageAreaButton) {
    cancelStorageAreaButton.addEventListener("click", () => {
      newStorageAreaForm.reset();
      newStorageAreaForm.hidden = true;
      newStorageAreaButton.hidden = false;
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
        items: []
      };

      localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));

      const storageAreaButton = document.createElement("a");
      storageAreaButton.href = `custom-storage-area.html?id=${storageAreaId}`;
      storageAreaButton.className = "home-button home-button-green";
      storageAreaButton.innerHTML = `<h3>${name}</h3><i class="ti ti-chevron-right"></i>`;
      storageAreaContainer.appendChild(storageAreaButton)

      newStorageAreaForm.reset();
      newStorageAreaForm.hidden = true;
      newStorageAreaButton.hidden = false;
    });
  }

  //delete a new storage area:
  const deleteStorageAreaButton = document.getElementById("delete-storage-area-button");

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

        const confirmed = confirm(`Delete "${storageArea.name}" and all its items?`);
        if (confirmed) {
          delete inventoryLists[storageAreaId];
          localStorage.setItem("inventoryLists", JSON.stringify(inventoryLists));
          window.location.href = "inventory.html";
        }
      });
    }
