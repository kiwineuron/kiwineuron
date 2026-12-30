(() => {
  const paymentLinks = window.kiwiDonationPaymentLinks || {
    '5': 'https://buy.stripe.com/dRmeV62FT5l2gKw4yk0gw01',
    '10': 'https://buy.stripe.com/6oU00c6W95l22TG5Co0gw02',
    '15': 'https://donate.stripe.com/8x2eV62FT4gY3XK9SE0gw04',
    '20': 'https://donate.stripe.com/00w6oA3JX14MgKw8OA0gw05',
    custom: 'https://donate.stripe.com/4gMcMY2FT7ta9i4e8U0gw00'
  };
  const presets = [5, 10, 15, 20];
  const money = new Intl.NumberFormat('en-NZ', {style: 'currency', currency: 'NZD', maximumFractionDigits: 0});
  const usdNumber = new Intl.NumberFormat('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const rateEndpoint = 'https://api.frankfurter.dev/v2/rate/NZD/USD';

  function mount(app) {
    app.innerHTML = `<section class="donate-page" aria-labelledby="donate-title">
      <p class="eyebrow">A LITTLE SUPPORT GOES A LONG WAY</p>
      <h1 id="donate-title">Support KiwiNeuron</h1>
      <p class="donate-intro">If KiwiNeuron has helped you learn AI, you can make a voluntary contribution toward keeping the site running and improving the lessons.</p>
      <form class="card donate-card">
        <fieldset class="donate-choices">
          <legend>Choose one amount in New Zealand dollars</legend>
          <div class="donate-presets"></div>
          <label class="donate-custom-label"><input type="radio" name="donation-choice" value="custom"> Custom amount</label>
          <label class="donate-custom-input" for="donation-amount">NZ$ <input id="donation-amount" type="number" min="1" max="1000" step="1" inputmode="numeric" placeholder="1–1,000" disabled></label>
          <p class="donate-amount-error" role="status" aria-live="polite"></p>
        </fieldset>
        <button class="donate-submit" type="submit" disabled>Secure checkout is being set up</button>
        <p class="donate-checkout-status" role="status">Donations will be available when secure checkout is connected.</p>
        <p class="donate-rate-status" role="status" aria-live="polite">Loading the latest NZD to USD reference rate…</p>
      </form>
      <details class="donate-legal">
        <summary>Payment and legal information</summary>
        <div>
          <p>This is a voluntary contribution to KiwiNeuron. It does not buy course access, unlock features, or replace or affect any course or sign-up fee.</p>
          <p>Contributions are non-refundable except where a refund or other remedy is required by applicable law. Nothing here limits consumer rights that cannot legally be excluded. <a href="https://www.consumerprotection.govt.nz/general-help/consumer-laws/consumer-guarantees-act" target="_blank" rel="noopener noreferrer">New Zealand Consumer Guarantees Act information</a>.</p>
          <p>No charitable donation tax receipt is issued. Tax treatment depends on your circumstances and country; check with your tax authority or adviser. Inland Revenue says business donations and koha can require case-by-case tax treatment: <a href="https://www.ird.govt.nz/income-tax/income-tax-for-businesses-and-organisations/types-of-business-income/donations-and-koha-for-businesses" target="_blank" rel="noopener noreferrer">IRD guidance</a>. Payments are shown in NZD. Your payment provider may convert the amount and charge its own fees.</p>
          <p>Payments will be handled by a secure third-party checkout once connected. The checkout will show the payment provider and final amount before you confirm.</p>
          <p>USD equivalents use the latest published NZD/USD reference rate from <a href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter</a>. Your bank or card provider may apply a different rate or fees.</p>
        </div>
      </details>
      <p class="donate-back"><a href="#home">Back to KiwiNeuron</a></p>
    </section>`;

    const form = app.querySelector('.donate-card');
    const choices = app.querySelector('.donate-presets');
    const customRadio = app.querySelector('input[value="custom"]');
    const customAmount = app.querySelector('#donation-amount');
    const submit = app.querySelector('.donate-submit');
    const amountError = app.querySelector('.donate-amount-error');
    const checkoutStatus = app.querySelector('.donate-checkout-status');
    const rateStatus = app.querySelector('.donate-rate-status');
    let selectedAmount = null;
    let usingCustomAmount = false;
    let usdRate = null;
    let rateDate = null;

    function buttonText(amount) {
      const usd = usdRate === null ? 'US$—' : `US$${usdNumber.format(amount * usdRate)}`;
      return `Continue with ${money.format(amount)} (${usd})`;
    }

    function updateSubmitText() {
      submit.textContent = selectedAmount ? buttonText(selectedAmount) : 'Enter an amount';
    }

    async function loadRate() {
      try {
        const response = await fetch(rateEndpoint, {cache: 'no-store', credentials: 'omit'});
        if (!response.ok) throw new Error('Rate unavailable');
        const data = await response.json();
        if (data.base !== 'NZD' || data.quote !== 'USD' || !Number.isFinite(data.rate) || data.rate <= 0 || typeof data.date !== 'string') throw new Error('Invalid rate');
        usdRate = data.rate;
        rateDate = data.date;
        rateStatus.textContent = `Reference rate: 1 NZD = US$${usdNumber.format(usdRate)} · updated ${rateDate}`;
        updateSubmitText();
      } catch {
        rateStatus.textContent = 'The latest USD exchange rate is temporarily unavailable.';
        updateSubmitText();
      }
    }

    function selectAmount(amount) {
      selectedAmount = amount;
      usingCustomAmount = false;
      customRadio.checked = false;
      customAmount.disabled = true;
      submit.disabled = false;
      amountError.textContent = '';
      for (const button of choices.querySelectorAll('button')) {
        const active = Number(button.dataset.amount) === amount;
        button.setAttribute('aria-pressed', String(active));
      }
      updateSubmitText();
    }

    for (const amount of presets) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'donate-amount';
      button.dataset.amount = String(amount);
      button.setAttribute('aria-pressed', 'false');
      button.textContent = money.format(amount);
      button.addEventListener('click', () => selectAmount(amount));
      choices.append(button);
    }

    customRadio.addEventListener('change', () => {
      usingCustomAmount = true;
      customAmount.disabled = false;
      customAmount.focus();
      const amount = Number(customAmount.value);
      selectedAmount = Number.isInteger(amount) && amount >= 1 && amount <= 1000 ? amount : null;
      submit.disabled = !selectedAmount;
      for (const button of choices.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false');
      updateSubmitText();
    });
    customAmount.addEventListener('input', () => {
      const amount = Number(customAmount.value);
      selectedAmount = customRadio.checked && Number.isInteger(amount) && amount >= 1 && amount <= 1000 ? amount : null;
      submit.disabled = !selectedAmount;
      amountError.textContent = customAmount.value && !selectedAmount ? 'Enter a whole NZD amount from NZ$1 to NZ$1,000.' : '';
      updateSubmitText();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!selectedAmount) {
        amountError.textContent = 'Choose an amount from NZ$1 to NZ$1,000.';
        return;
      }
      const checkoutUrl = paymentLinks[usingCustomAmount ? 'custom' : String(selectedAmount)];
      if (!checkoutUrl) {
        checkoutStatus.textContent = `The NZ$${selectedAmount} checkout link is not connected yet. No payment has been taken.`;
        return;
      }
      location.assign(checkoutUrl);
    });
    void loadRate();
  }

  window.kiwiDonate = {mount};
})();
