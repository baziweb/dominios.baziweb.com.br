(function () {
  'use strict';

  // WhatsApp number that receives the offers (country code + area code + number, digits only).
  var WHATSAPP_NUMBER = '5547992215762';

  // Main domain being accessed, without "www.", so the same code serves every domain.
  var host = window.location.hostname.replace(/^www\./i, '') || 'este domínio';
  var siteUrl = window.location.protocol + '//' + window.location.host + '/';

  document.title = host + ' está à venda';
  document.querySelectorAll('[data-domain]').forEach(function (el) {
    el.textContent = host;
  });

  var form = document.getElementById('offer-form');
  if (!form) return;

  var fields = {
    nome: form.elements.nome,
    telefone: form.elements.telefone,
    email: form.elements.email,
    lance: form.elements.lance
  };

  function maskPhone(value) {
    var d = value.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  function maskCurrency(value) {
    var d = value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 13);
    if (!d) return '';
    var cents = parseInt(d, 10) / 100;
    return cents.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ');
  }

  fields.telefone.addEventListener('input', function () {
    this.value = maskPhone(this.value);
  });

  fields.lance.addEventListener('input', function () {
    this.value = maskCurrency(this.value);
  });

  function setError(input, message) {
    var field = input.closest('.field');
    field.classList.toggle('is-invalid', !!message);
    field.querySelector('.field__error').textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validate() {
    var errors = {
      nome: fields.nome.value.trim().length < 2 ? 'Informe seu nome.' : '',
      telefone: fields.telefone.value.replace(/\D/g, '').length < 10 ? 'Informe um telefone com DDD.' : '',
      email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.value.trim()) ? '' : 'Informe um e-mail válido.',
      lance: fields.lance.value.replace(/\D/g, '').replace(/^0+/, '') ? '' : 'Informe o valor do seu lance.'
    };

    var first = null;
    Object.keys(errors).forEach(function (key) {
      setError(fields[key], errors[key]);
      if (errors[key] && !first) first = fields[key];
    });

    if (first) first.focus();
    return !first;
  }

  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener('blur', function () {
      if (this.closest('.field').classList.contains('is-invalid')) validate();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!validate()) return;

    var message = [
      '*Proposta de compra de domínio*',
      '',
      '*Domínio:* ' + host,
      '*URL:* ' + siteUrl,
      '',
      '*Nome:* ' + fields.nome.value.trim(),
      '*Telefone:* ' + fields.telefone.value.trim(),
      '*E-mail:* ' + fields.email.value.trim(),
      '*Lance:* ' + fields.lance.value.trim()
    ].join('\n');

    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
    // "noopener" in the features makes window.open return null, so detach the opener manually.
    var win = window.open(url, '_blank');
    if (win) {
      win.opener = null;
    } else {
      window.location.href = url;
    }
  });
})();
