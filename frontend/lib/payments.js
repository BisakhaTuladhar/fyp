/**
 * Khalti Script Loading Logic
 */
export const loadKhaltiScript = () => {
  return new Promise((resolve) => {
    if (window.KhaltiCheckout) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://khalti.s3.ap-south-1.amazonaws.com/KPG/dist/2020.12.17.0.0.0/khalti-checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * eSewa Payment Initiation
 */
export const initiateEsewaPayment = (booking) => {
  const path = process.env.NEXT_PUBLIC_ESEWA_URL || 'https://uat.esewa.com.np/epay/main';
  const successUrl = `${window.location.origin}/api/payments/esewa/verify?oid=${booking._id}&amt=${booking.totalPrice}`;
  const failureUrl = `${window.location.origin}/dashboard/payments?status=failed`;

  const params = {
    amt: booking.totalPrice,
    psc: 0,
    pdc: 0,
    txAmt: 0,
    tAmt: booking.totalPrice,
    pid: booking._id,
    scd: process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE || 'EPAYTEST',
    su: successUrl,
    fu: failureUrl,
  };

  const form = document.createElement('form');
  form.setAttribute('method', 'POST');
  form.setAttribute('action', path);

  for (const key in params) {
    const hiddenField = document.createElement('input');
    hiddenField.setAttribute('type', 'hidden');
    hiddenField.setAttribute('name', key);
    hiddenField.setAttribute('value', params[key]);
    form.appendChild(hiddenField);
  }

  document.body.appendChild(form);
  form.submit();
};
