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

function getItems(sessionToken) {
  const sheet = getUserItemsSheet_(sessionToken);
  return sheet.getDataRange().getValues().slice(1).map((row, index) => ({
    rowNumber: index + 2,
    product: String(row[0] || ''),
    quantity: String(row[1] || ''),
    category: String(row[2] || ''),
    status: String(row[4] || '')
  })).filter(item => item.product);
}

function addItem(item, sessionToken) {
  if (!item || [item.product, item.quantity, item.category]
    .some(value => !String(value || '').trim())) {
    throw new Error('Completa todos los campos.');
  }
  const quantity = Number(item.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('La cantidad debe ser un número mayor que cero.');
  }
  getUserItemsSheet_(sessionToken).appendRow([
    String(item.product).trim(), quantity, String(item.category).trim(), '', 'Shopping'
  ]);
  return getItems(sessionToken);
}

function savePurchase(rowNumber, purchased, sessionToken) {
  const sheet = getUserItemsSheet_(sessionToken);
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
  if (amount === 0) return getItems(sessionToken);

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
  return getItems(sessionToken);
}

function deleteItem(rowNumber, sessionToken) {
  const sheet = getUserItemsSheet_(sessionToken);
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) {
    throw new Error('El producto seleccionado ya no existe.');
  }
  const status = String(sheet.getRange(row, 5).getValue()).toLowerCase();
  if (status !== 'shopping') {
    throw new Error('Solo se pueden eliminar elementos de la lista de compra.');
  }
  sheet.deleteRow(row);
  return getItems(sessionToken);
}
function decreasePantryQuantity(rowNumber, sessionToken) {
  const sheet = getUserItemsSheet_(sessionToken);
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
  return getItems(sessionToken);
}
function getMunicipalityIndex() {
  const cache = CacheService.getScriptCache();
  let json = cache.get('festivos-municipalities-index');
  if (!json) {
    const response = UrlFetchApp.fetch('https://festivos.io/v1/ref/municipios.json', {
      muteHttpExceptions: true
    });
    if (response.getResponseCode() !== 200) {
      throw new Error('No se pudo consultar la lista de municipios.');
    }
    json = response.getContentText();
    if (json.length < 90000) cache.put('festivos-municipalities-index', json, 21600);
  }
  const data = JSON.parse(json);
  const rows = Array.isArray(data) ? data :
    (data.municipalities || data.municipios || data.towns || data.items || Object.values(data));
  return rows.map(town => ({
    ine: String(town.ine || town.code || town.municipalityCode || '').padStart(5, '0'),
    name: String(town.name || town.municipality || town.municipio || ''),
    province: String(town.province_name || town.provinceName || town.province || ''),
    region: String(town.ccaa_name || town.region || town.regionName || '')
  })).filter(town => /^\d{5}$/.test(town.ine) && town.name);
}

function getMunicipalityHolidays(ine, year) {
  const code = String(ine || '').trim();
  const targetYear = Number(year);
  if (!/^\d{5}$/.test(code) || !Number.isInteger(targetYear) ||
      targetYear < 2020 || targetYear > 2040) {
    throw new Error('Municipio o año no válido.');
  }
  const cache = CacheService.getScriptCache();
  const cacheKey = 'festivos-' + code + '-' + targetYear;
  let json = cache.get(cacheKey);
  if (!json) {
    const url = 'https://festivos.io/v1/' + targetYear + '/municipio/' + code + '.json';
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) {
      throw new Error('No hay datos de festivos para ese municipio y año.');
    }
    json = response.getContentText();
    if (json.length < 90000) cache.put(cacheKey, json, 21600);
  }
  const payload = JSON.parse(json);
  const yearData = payload.years && payload.years[String(targetYear)];
  const holidays = (yearData && yearData.holidays) || payload.holidays || [];
  return holidays.map(holiday => ({
    date: String(holiday.date || holiday.dateFrom || holiday.startDate || ''),
    name: String((holiday.name && (holiday.name.es || holiday.name.ca || holiday.name.gl || holiday.name.eu || holiday.name.en)) || holiday.name || holiday.localName || holiday.title || 'Festivo'),
    level: String(holiday.level || holiday.scope || '')
  })).filter(holiday => /^\d{4}-\d{2}-\d{2}$/.test(holiday.date));
}
const USER_TEMPLATE_PROPERTY = 'shopping_pantry_template_id';
const USER_SPREADSHEET_PROPERTY = 'shopping_pantry_spreadsheet_id';
const APP_SESSION_PREFIX = 'shopping_pantry_session_';
const APP_SESSION_TTL_SECONDS = 21600;

function getGoogleAccountEmail_() {
  const email = Session.getActiveUser().getEmail();
  if (!email) throw new Error('Inicia sesión con una cuenta de Google y autoriza el acceso solicitado.');
  return email.trim().toLowerCase();
}

function getUserItemsSheet_(sessionToken) {
  const email = getGoogleAccountEmail_();
  const token = String(sessionToken || '');
  const sessionEmail = CacheService.getScriptCache().get(APP_SESSION_PREFIX + token);
  if (!token || sessionEmail !== email) {
    throw new Error('La sesión de la aplicación ha caducado. Inicia sesión de nuevo.');
  }
  const spreadsheetId = PropertiesService.getUserProperties().getProperty(USER_SPREADSHEET_PROPERTY);
  if (!spreadsheetId) throw new Error('Pulsa «Entrar con Google» para crear tu lista personal.');
  const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName('Items');
  if (!sheet) throw new Error('No se encontró la pestaña Items de tu copia personal.');
  return sheet;
}

function startGoogleSession() {
  const email = getGoogleAccountEmail_();
  const userProperties = PropertiesService.getUserProperties();
  let spreadsheetId = userProperties.getProperty(USER_SPREADSHEET_PROPERTY);
  if (!spreadsheetId) {
    const lock = LockService.getUserLock();
    lock.waitLock(30000);
    try {
      spreadsheetId = userProperties.getProperty(USER_SPREADSHEET_PROPERTY);
      if (!spreadsheetId) {
        const templateId = PropertiesService.getScriptProperties().getProperty(USER_TEMPLATE_PROPERTY);
        if (!templateId) throw new Error('El administrador debe preparar la plantilla según README.md.');
        const copy = DriveApp.getFileById(templateId)
          .makeCopy('Mi lista de la compra y despensa', DriveApp.getRootFolder());
        const sheet = SpreadsheetApp.openById(copy.getId()).getSheetByName('Items');
        if (!sheet) {
          copy.setTrashed(true);
          throw new Error('La plantilla no contiene una pestaña Items.');
        }
        if (sheet.getLastRow() > 1) {
          sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getMaxColumns()).clearContent();
        }
        spreadsheetId = copy.getId();
        userProperties.setProperty(USER_SPREADSHEET_PROPERTY, spreadsheetId);
      }
    } finally {
      lock.releaseLock();
    }
  }
  const sessionToken = Utilities.getUuid();
  CacheService.getScriptCache().put(APP_SESSION_PREFIX + sessionToken, email, APP_SESSION_TTL_SECONDS);
  return { email: email, items: getItems(sessionToken), sessionToken: sessionToken };
}

function endGoogleSession(sessionToken) {
  const email = getGoogleAccountEmail_();
  const token = String(sessionToken || '');
  const cache = CacheService.getScriptCache();
  if (token && cache.get(APP_SESSION_PREFIX + token) === email) {
    cache.remove(APP_SESSION_PREFIX + token);
  }
  return true;
}

// Run once from the Apps Script editor as the project owner. Only a blank template is shared.
function initializeUserTemplate() {
  const properties = PropertiesService.getScriptProperties();
  const existingTemplateId = properties.getProperty(USER_TEMPLATE_PROPERTY);
  if (existingTemplateId) return DriveApp.getFileById(existingTemplateId).getUrl();

  const template = DriveApp.getFileById(ID_HOJA)
    .makeCopy('Plantilla vacía - Lista de la compra y despensa');
  template.moveTo(DriveApp.getRootFolder());
  const spreadsheet = SpreadsheetApp.openById(template.getId());
  const items = spreadsheet.getSheetByName('Items');
  if (!items) {
    template.setTrashed(true);
    throw new Error('La hoja original no contiene una pestaña Items.');
  }
  spreadsheet.getSheets().forEach(sheet => {
    if (sheet.getSheetId() !== items.getSheetId()) spreadsheet.deleteSheet(sheet);
  });
  if (items.getLastRow() > 1) {
    items.getRange(2, 1, items.getLastRow() - 1, items.getMaxColumns()).clearContent();
  }
  template.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  properties.setProperty(USER_TEMPLATE_PROPERTY, template.getId());
  return template.getUrl();
}




