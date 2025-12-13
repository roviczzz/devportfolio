// Pinterest API Configuration
// To use Pinterest API:
// 1. Go to https://developers.pinterest.com/apps/
// 2. Create a new app
// 3. Get your App ID and App Secret
// 4. Generate an access token with 'boards:read' and 'pins:read' scopes
// 5. Add your credentials below or use environment variables

export const pinterestConfig = {
  // Your Pinterest board URL (for reference)
  boardUrl: 'https://ph.pinterest.com/cakeW_/keen-eyes/',
  
  // Extract username and board name from URL
  username: 'cakeW_',
  boardName: 'keen-eyes',
  
  // Pinterest API credentials (use environment variables in production)
  // Set these in your .env file as:
  // VITE_PINTEREST_ACCESS_TOKEN=your_access_token
  accessToken: import.meta.env.VITE_PINTEREST_ACCESS_TOKEN || '',
  
  // API endpoints
  apiBase: 'https://api.pinterest.com/v5',
  
  // Fallback images if Pinterest API is not configured or fails
  fallbackImages: [
    '/fallback/asdd.webp',
    '/fallback/bt.bak.webp',
    '/fallback/bunnies-road.webp',
    '/fallback/flying-comets-clouds.webp',
    '/fallback/Gu57iXAXEAAX5dC.webp',
    '/fallback/marine-tunnel.webp',
    '/fallback/Night Swim Three Panel by Jess Engle _ Wall Art.webp',
  ],
  
  // Number of pins to fetch
  pinCount: 7,
};

export interface PinterestPin {
  id: string;
  imageUrl: string;
  title?: string;
  description?: string;
  link?: string;
}

export default pinterestConfig;
