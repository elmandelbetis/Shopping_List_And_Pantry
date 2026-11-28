const ID_HOJA = '1GxmgR1ecc-eoeJUUaD4151BHttR-f8V79Ah7NKe7GV0';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Despensa del hogar')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Conserva la función inicial del proyecto.
function myFunction() {
  return getItems();
}

function getItems() {
  const sheet = getItemsSheet_();
  return sheet.getDataRange().getValues().slice(1).map((row, index) => ({
    rowNumber: index + 2,
    product: String(row[0] || ''),
    quantity: String(row[1] || ''),
    category: String(row[2] || ''),
    estimatedPrice: String(row[3] || ''),
    status: String(row[4] || '')
  })).filter(item => item.product);
}

function addItem(item) {
  if (!item || [item.product, item.quantity, item.category, item.estimatedPrice]
    .some(value => !String(value || '').trim())) {
    throw new Error('Completa todos los campos.');
  }
  const quantity = Number(item.quantity);
  const price = Number(item.estimatedPrice);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('La cantidad debe ser un número mayor que cero.');
  }
  if (!Number.isFinite(price) || price < 0) {
    throw new Error('El precio debe ser un número válido.');
  }
  getItemsSheet_().appendRow([
    String(item.product).trim(), quantity, String(item.category).trim(), price, 'Shopping'
  ]);
  return getItems();
}

function savePurchase(rowNumber, purchased) {
  const sheet = getItemsSheet_();
  const row = Number(rowNumber);
  const amount = Number(purchased);
  if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) {
    throw new Error('El producto seleccionado ya no existe.');
  }
  const item = sheet.getRange(row, 1, 1, 5).getValues()[0];
  const total = Number(item[1]);
  if (String(item[4]).toLowerCase() !== 'shopping' ||
      !Number.isFinite(total) || total <= 0 ||
      !Number.isInteger(amount) || amount < 0 || amount > total) {
    throw new Error('Revisa la cantidad comprada y vuelve a intentarlo.');
  }
  if (amount === 0) return getItems();

  // Suma lo comprado al inventario de igual producto y categoría.
  const rows = sheet.getDataRange().getValues();
  let pantryRow = -1;
  for (let index = 1; index < rows.length; index++) {
    const sameProduct = String(rows[index][0]).trim().toLowerCase() ===
      String(item[0]).trim().toLowerCase();
    const sameCategory = String(rows[index][2]).trim().toLowerCase() ===
      String(item[2]).trim().toLowerCase();
    if (String(rows[index][4]).toLowerCase() === 'pantry' && sameProduct && sameCategory) {
      pantryRow = index + 1;
      break;
    }
  }

  if (pantryRow > 0) {
    const current = Number(sheet.getRange(pantryRow, 2).getValue());
    if (!Number.isFinite(current) || current < 0) {
      throw new Error('La cantidad actual de despensa no es numérica.');
    }
    sheet.getRange(pantryRow, 2).setValue(current + amount);
  }

  const remaining = total - amount;
  if (remaining === 0) {
    if (pantryRow > 0) {
      sheet.deleteRow(row);
    } else {
      sheet.getRange(row, 2).setValue(amount);
      sheet.getRange(row, 5).setValue('Pantry');
    }
  } else {
    sheet.getRange(row, 2).setValue(remaining);
    if (pantryRow < 0) {
      sheet.appendRow([item[0], amount, item[2], item[3], 'Pantry']);
    }
  }
  return getItems();
}

function deleteItem(rowNumber) {
  const sheet = getItemsSheet_();
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) {
    throw new Error('El producto seleccionado ya no existe.');
  }
  const status = String(sheet.getRange(row, 5).getValue()).toLowerCase();
  if (status !== 'shopping') {
    throw new Error('Solo se pueden eliminar elementos de la lista de compra.');
  }
  sheet.deleteRow(row);
  return getItems();
}
function decreasePantryQuantity(rowNumber) {
  const sheet = getItemsSheet_();
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) {
    throw new Error('El producto seleccionado ya no existe.');
  }
  const item = sheet.getRange(row, 1, 1, 5).getValues()[0];
  const quantity = Number(item[1]);
  if (String(item[4]).toLowerCase() !== 'pantry' ||
      !Number.isFinite(quantity) || quantity < 0) {
    throw new Error('No se pudo actualizar la cantidad de despensa.');
  }
  if (quantity > 0) sheet.getRange(row, 2).setValue(Math.max(0, quantity - 1));
  return getItems();
}
function getItemsSheet_() {
  const sheet = SpreadsheetApp.openById(ID_HOJA).getSheetByName('Items');
  if (!sheet) throw new Error('No se encontró la pestaña Items.');
  return sheet;
}


