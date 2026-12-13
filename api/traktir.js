export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.SUMOPOD_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'SUMOPOD_API_KEY belum diatur di Vercel Environment Variables.' });
  }

  try {
    const { amount } = req.body || {};
    const nominal = parseInt(amount, 10);
    if (!nominal || nominal < 1000) {
      return res.status(400).json({ error: 'Nominal minimal Rp1.000' });
    }

    const externalId = `traktir-pmf-${Date.now()}`;
    const baseUrl = process.env.SUMOPOD_BASE_URL || 'https://api.sumopod.com';

    const response = await fetch(`${baseUrl}/v1/qris`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        external_id: externalId,
        amount: nominal,
        description: 'Traktir Kopi Lab Pemrograman PMF'
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error || 'Gagal membuat QRIS dinamis di SumoPod',
        raw: data
      });
    }

    return res.status(200).json({
      reference_id: data.external_id || data.id || externalId,
      amount: nominal,
      qr_string: data.qr_string || data.qr_code || data.payload || '',
      qr_image_url: data.qr_image_url || data.qr_url || '',
      expires_at: data.expires_at || ''
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error saat menghubungi SumoPod' });
  }
}
