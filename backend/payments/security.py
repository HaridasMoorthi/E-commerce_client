import base64
import hashlib
import hmac
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from decimal import Decimal
from django.conf import settings
from cryptography.fernet import Fernet, InvalidToken


VPA_PATTERN = re.compile(r'^[a-zA-Z0-9.\-_]{2,128}@[a-zA-Z0-9]{2,64}$')
UTR_PATTERN = re.compile(r'^[A-Z0-9]{12,24}$')
RAW_DIGITS_RUN = re.compile(r'\d{6,}')


def get_payment_hmac_secret() -> bytes:
    """Return dedicated PAYMENT_HMAC_SECRET from env, falling back to Django SECRET_KEY."""
    secret = os.environ.get('PAYMENT_HMAC_SECRET') or settings.SECRET_KEY
    return secret.encode('utf-8')


def _get_fernet_cipher() -> Fernet:
    """
    Derive an authenticated AES-128-CBC + HMAC-SHA256 Fernet cipher key for at-rest field encryption.
    Prefers dedicated PAYMENT_ENCRYPTION_KEY in env and falls back safely with domain separation.
    """
    raw_secret = (
        os.environ.get('PAYMENT_ENCRYPTION_KEY')
        or os.environ.get('PAYMENT_HMAC_SECRET')
        or settings.SECRET_KEY
    )
    digest = hashlib.sha256(f"oldmoney-at-rest-v1|{raw_secret}".encode('utf-8')).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_sensitive_payload(payload: dict) -> str:
    """Encrypt structured payment audit metadata at rest with Fernet (authenticated AES + HMAC)."""
    plaintext = json.dumps(payload, separators=(',', ':'), sort_keys=True).encode('utf-8')
    token = _get_fernet_cipher().encrypt(plaintext).decode('ascii')
    return f"enc:v1:{token}"


def decrypt_sensitive_payload(stored: str) -> dict | None:
    """Decrypt enc:v1: ciphertext; returns None cleanly if invalid or tampered."""
    if not stored or not stored.startswith('enc:v1:'):
        return None
    token = stored[len('enc:v1:'):].encode('ascii')
    try:
        plaintext = _get_fernet_cipher().decrypt(token)
        return json.loads(plaintext.decode('utf-8'))
    except (InvalidToken, json.JSONDecodeError, ValueError):
        return None


def mask_sensitive_digits(value: str) -> str:
    """Redact any 6+ digit run so full raw bank account numbers are never stored or echoed."""
    if not value:
        return ''
    return RAW_DIGITS_RUN.sub(lambda m: f"••••{m.group(0)[-4:]}", value.strip())


def is_valid_upi_vpa(vpa: str) -> bool:
    return bool(vpa and VPA_PATTERN.match(vpa.strip()))


def normalize_utr(utr: str) -> str:
    return (utr or '').strip().upper().replace(' ', '')


def is_valid_utr(utr: str) -> bool:
    return bool(UTR_PATTERN.match(normalize_utr(utr)))


def compute_intent_hmac(
    intent_id: str,
    amount: Decimal,
    currency: str,
    gateway_mode: str,
    customer_email: str,
    nonce: str,
    expires_ts: int,
) -> str:
    """Sign immutable payment intent attributes with HMAC-SHA256."""
    canonical = (
        f"{intent_id}|{Decimal(amount):.2f}|{currency.upper()}|"
        f"{gateway_mode.upper()}|{(customer_email or '').strip().lower()}|"
        f"{nonce}|{expires_ts}"
    )
    return hmac.new(get_payment_hmac_secret(), canonical.encode('utf-8'), hashlib.sha256).hexdigest()


def verify_intent_hmac(tx, provided_signature: str) -> bool:
    if not provided_signature or not tx.hmac_signature:
        return False
    expected = compute_intent_hmac(
        intent_id=tx.intent_id,
        amount=tx.amount,
        currency=tx.currency,
        gateway_mode=tx.gateway_mode,
        customer_email=tx.customer_email,
        nonce=tx.nonce,
        expires_ts=int(tx.expires_at.timestamp()),
    )
    return hmac.compare_digest(expected, provided_signature.strip()) and hmac.compare_digest(
        tx.hmac_signature, provided_signature.strip()
    )


def get_razorpay_credentials() -> tuple[str, str]:
    key_id = (os.environ.get('RAZORPAY_KEY_ID') or '').strip()
    key_secret = (os.environ.get('RAZORPAY_KEY_SECRET') or '').strip()
    return key_id, key_secret


def verify_razorpay_signature(rzp_order_id: str, rzp_payment_id: str, rzp_signature: str) -> bool:
    _, key_secret = get_razorpay_credentials()
    if not key_secret or not rzp_order_id or not rzp_payment_id or not rzp_signature:
        return False
    payload = f"{rzp_order_id}|{rzp_payment_id}".encode('utf-8')
    expected = hmac.new(key_secret.encode('utf-8'), payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, rzp_signature.strip())


def create_razorpay_order_remote(amount_inr: Decimal, receipt: str, notes: dict) -> dict | None:
    """Create a real Razorpay order when env keys exist; returns None when running in local/UPI mode."""
    key_id, key_secret = get_razorpay_credentials()
    if not key_id or not key_secret:
        return None

    amount_paise = int((Decimal(amount_inr) * 100).to_integral_value())
    body = json.dumps({
        'amount': amount_paise,
        'currency': 'INR',
        'receipt': receipt[:40],
        'notes': notes,
    }).encode('utf-8')
    token = base64.b64encode(f"{key_id}:{key_secret}".encode('utf-8')).decode('ascii')
    req = urllib.request.Request(
        'https://api.razorpay.com/v1/orders',
        data=body,
        headers={
            'Authorization': f'Basic {token}',
            'Content-Type': 'application/json',
        },
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def build_upi_intent_uri(upi_vpa: str, payee_name: str, amount: Decimal, intent_id: str) -> str:
    """Construct NPCI UPI Deep Link URI for direct merchant bank settlement."""
    if not is_valid_upi_vpa(upi_vpa):
        return ''
    params = urllib.parse.urlencode({
        'pa': upi_vpa.strip(),
        'pn': (payee_name or 'Old Money Atelier').strip()[:60],
        'am': f"{Decimal(amount):.2f}",
        'cu': 'INR',
        'tr': intent_id,
        'tn': f"Old Money Order {intent_id}",
    })
    return f"upi://pay?{params}"
