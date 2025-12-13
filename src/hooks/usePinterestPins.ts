import { useState, useEffect } from 'react';
import pinterestConfig, { type PinterestPin } from '../config/pinterest';

interface UsePinterestPinsResult {
  pins: PinterestPin[];
  loading: boolean;
  error: string | null;
  isUsingFallback: boolean;
}

/**
 * Custom hook to fetch pins from a Pinterest board
 * Falls back to local images if Pinterest API is not configured or fails
 */
export const usePinterestPins = (): UsePinterestPinsResult => {
  const [pins, setPins] = useState<PinterestPin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  useEffect(() => {
    const fetchPins = async () => {
      // Check if Pinterest API is configured
      if (!pinterestConfig.accessToken) {
        console.info('Pinterest API not configured. Using fallback images.');
        useFallbackImages();
        return;
      }

      try {
        // First, get the board ID
        const boardsResponse = await fetch(
          `${pinterestConfig.apiBase}/boards/${pinterestConfig.username}/${pinterestConfig.boardName}`,
          {
            headers: {
              'Authorization': `Bearer ${pinterestConfig.accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!boardsResponse.ok) {
          throw new Error(`Failed to fetch board: ${boardsResponse.status}`);
        }

        const boardData = await boardsResponse.json();
        const boardId = boardData.id;

        // Fetch pins from the board
        const pinsResponse = await fetch(
          `${pinterestConfig.apiBase}/boards/${boardId}/pins?page_size=${pinterestConfig.pinCount}`,
          {
            headers: {
              'Authorization': `Bearer ${pinterestConfig.accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!pinsResponse.ok) {
          throw new Error(`Failed to fetch pins: ${pinsResponse.status}`);
        }

        const pinsData = await pinsResponse.json();
        
        const formattedPins: PinterestPin[] = pinsData.items.map((pin: any) => ({
          id: pin.id,
          imageUrl: pin.media?.images?.['600x']?.url || 
                    pin.media?.images?.originals?.url ||
                    pin.image_medium_url,
          title: pin.title,
          description: pin.description,
          link: pin.link,
        }));

        setPins(formattedPins);
        setIsUsingFallback(false);
      } catch (err) {
        console.error('Pinterest API error:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch Pinterest pins');
        useFallbackImages();
      } finally {
        setLoading(false);
      }
    };

    const useFallbackImages = () => {
      const fallbackPins: PinterestPin[] = pinterestConfig.fallbackImages.map((url, index) => ({
        id: `fallback-${index}`,
        imageUrl: url,
        title: `Gallery Image ${index + 1}`,
      }));
      setPins(fallbackPins);
      setIsUsingFallback(true);
      setLoading(false);
    };

    fetchPins();
  }, []);

  return { pins, loading, error, isUsingFallback };
};

export default usePinterestPins;
