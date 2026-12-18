const form = document.querySelector('#setup');
const message = document.querySelector('.message');
const result = document.querySelector('#result');
const accountBox = document.querySelector('#account');

async function copyCredentials(text, button) {
  const previousText = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Select and copy the credentials';
  }
  setTimeout(() => { button.textContent = previousText; }, 2500);
}

form.onsubmit = async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  message.textContent = 'Creating...';
  try {
    const response = await fetch('/api/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ setupKey: form.setupKey.value }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not create the admin account.');

    const credentials = `Username: ${data.account.username}\nPassword: ${data.account.password}`;
    const card = document.createElement('div');
    card.className = 'account';
    card.innerHTML = `<b>Admin account</b><span>Username:</span><code></code><span>Password:</span><code></code>`;
    card.querySelectorAll('code')[0].textContent = data.account.username;
    card.querySelectorAll('code')[1].textContent = data.account.password;
    accountBox.replaceChildren(card);
    document.querySelector('#copyAll').onclick = event => copyCredentials(credentials, event.currentTarget);
    message.textContent = '';
    form.hidden = true;
    result.hidden = false;
  } catch (error) {
    message.textContent = error.message || 'No connection. Please try again.';
    button.disabled = false;
  }
};
