export default async function handler(req: any, res: any) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ACCESS_TOKEN = process.env.VITE_PINTEREST_ACCESS_TOKEN;

  console.log('[Pinterest API] Token present:', !!ACCESS_TOKEN);
  console.log('[Pinterest API] Token starts with:', ACCESS_TOKEN?.substring(0, 10));

  // Check if token is configured
  if (!ACCESS_TOKEN) {
    return res.status(400).json({ error: 'Pinterest API token not configured' });
  }

  try {
    const { username, boardName, pinCount = 7 } = req.query;

    if (!username || !boardName) {
      return res.status(400).json({ error: 'Missing username or boardName' });
    }

    const PINTEREST_API_BASE = 'https://api.pinterest.com/v5';

    // Fetch board details
    const boardUrl = `${PINTEREST_API_BASE}/boards/${username}/${boardName}`;
    const boardResponse = await fetch(boardUrl, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!boardResponse.ok) {
      const errorText = await boardResponse.text();
      console.error(`Board fetch failed: ${boardResponse.status}`, errorText);
      return res.status(boardResponse.status).json({ 
        error: `Failed to fetch board: ${boardResponse.status}`,
        details: errorText
      });
    }

    const boardData = await boardResponse.json();
    const boardId = boardData.id;

    // Fetch pins from board
    const pinsUrl = `${PINTEREST_API_BASE}/boards/${boardId}/pins?page_size=${pinCount}`;
    const pinsResponse = await fetch(pinsUrl, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!pinsResponse.ok) {
      const errorText = await pinsResponse.text();
      console.error(`Pins fetch failed: ${pinsResponse.status}`, errorText);
      return res.status(pinsResponse.status).json({ 
        error: `Failed to fetch pins: ${pinsResponse.status}`,
        details: errorText
      });
    }

    const pinsData = await pinsResponse.json();

    // Format pins
    const formattedPins = (pinsData.items || []).map((pin: any) => ({
      id: pin.id,
      imageUrl: pin.media?.images?.['600x']?.url || 
                pin.media?.images?.originals?.url ||
                pin.image_medium_url,
      title: pin.title,
      description: pin.description,
      link: pin.link,
    }));

    // Cache for 1 hour
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).json({ pins: formattedPins });
  } catch (error) {
    console.error('Pinterest API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
