'use strict';

const menuButtons = document.querySelectorAll('.menu_btn[aria-controls]');

function setMenu(button, open) {
  const menu = document.getElementById(button.getAttribute('aria-controls'));
  if (!menu) return;

  button.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);

  
  if (menu.classList.contains('submenu')) {
    menu.hidden = !open;
  }
}

function closeMenus(except = null) {
  menuButtons.forEach((button) => {
    
    if (except) {
      const container = document.getElementById(button.getAttribute('aria-controls'));
      if (button === except || container?.contains(except)) return;
    }
    setMenu(button, false);
  });
}

menuButtons.forEach((button) => {
  setMenu(button, false);

  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    closeMenus(button);
    setMenu(button, open);
  });
});


document.addEventListener('click', (event) => {
  if (!event.target.closest('.menu_btn, .submenu, #nav_bar')) {
    closeMenus();
  }
});


document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openButtons = [...menuButtons].filter(
    (button) => button.getAttribute('aria-expanded') === 'true'
  );
  const last = openButtons.pop();
  if (last) {
    setMenu(last, false);
    last.focus();
  }
});


function showMessage(form, text, isError = false) {
  let message = form.nextElementSibling;

  if (!message || !message.classList.contains('form_message')) {
    message = document.createElement('p');
    message.className = 'form_message';
    message.setAttribute('role', 'status');
    form.after(message);
  }

  message.textContent = text;
  message.classList.toggle('error', isError);
}

function handleForm(formId, inputId, validate) {
  const form = document.getElementById(formId);
  const input = document.getElementById(inputId);
  if (!form || !input) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault(); 
    const result = validate(input.value.trim());
    showMessage(form, result.text, !result.ok);
    if (!result.ok) input.focus();
  });
}

function validateTracking(value) {
  const id = value.replace(/\s/g, '');
  if (!/^\d{10,22}$/.test(id)) {
    return { ok: false, text: 'Ingresa un número de rastreo válido (10 a 22 dígitos).' };
  }
  return { ok: true, text: `Buscando el envío ${id}... (simulación)` };
}

function validateText(emptyText, successText) {
  return (value) =>
    value
      ? { ok: true, text: `${successText} "${value}" (simulación)` }
      : { ok: false, text: emptyText };
}


const tabs = document.querySelectorAll('.tab_item');
const heroForm = document.getElementById('hero_tracking_form');
const heroInput = document.getElementById('hero_tracking_input');
const heroButton = document.getElementById('hero_tracking_btn');
const heroLabel = document.querySelector('label[for="hero_tracking_input"]');

const tabContent = {
  tab_rates: { placeholder: 'CIUDAD DE DESTINO', button: 'Cotizar' },
  tab_tracking: { placeholder: 'ID DE RASTREO', button: 'Rastrear' },
  tab_sending: { placeholder: 'DIRECCIÓN DE ENTREGA', button: 'Enviar' }
};

let activeTab = 'tab_tracking';

tabs.forEach((tab) => {
  tab.addEventListener('click', (event) => {
    event.preventDefault();
    activeTab = tab.id;

    tabs.forEach((item) => {
      item.classList.toggle('active', item === tab);
      item.setAttribute('aria-current', String(item === tab));
    });

    const content = tabContent[activeTab];
    heroInput.placeholder = content.placeholder;
    heroButton.textContent = content.button;
    heroLabel.textContent = content.placeholder;
    heroInput.value = '';

    const message = heroForm.nextElementSibling;
    if (message?.classList.contains('form_message')) message.remove();
  });
});


handleForm('hero_tracking_form', 'hero_tracking_input', (value) => {
  if (activeTab === 'tab_tracking') return validateTracking(value);
  if (activeTab === 'tab_rates') {
    return validateText('Escribe una ciudad de destino.', 'Calculando tarifas para')(value);
  }
  return validateText('Escribe una dirección de entrega.', 'Preparando envío a')(value);
});

handleForm('tracking_form', 'tracking_search_by_ID', validateTracking);
handleForm('search_form', 'search_header', validateText('Escribe algo para buscar.', 'Buscando'));
handleForm('locations_form', 'locations_input', validateText('Escribe un código postal o ciudad.', 'Buscando oficinas en'));


document.querySelectorAll('a[href="#"]:not(.tab_item):not(#principal_logo)').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});
