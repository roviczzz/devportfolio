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
        applyFallbackImages();
        return;
      }

      try {
        console.log('Fetching Pinterest pins...');
        console.log('Board:', `${pinterestConfig.username}/${pinterestConfig.boardName}`);

        // Call our backend API endpoint instead of Pinterest directly
        const apiUrl = `/api/pinterest?username=${pinterestConfig.username}&boardName=${pinterestConfig.boardName}&pinCount=${pinterestConfig.pinCount}`;
        console.log('API endpoint:', apiUrl);

        const response = await fetch(apiUrl);

        console.log('API response status:', response.status);

        if (!response.ok) {
          const errorData = await response.json();
          console.error('API error response:', errorData);
          throw new Error(errorData.error || `Failed to fetch pins: ${response.status}`);
        }

        const data = await response.json();
        console.log('Pins data:', data);
        
        setPins(data.pins || []);
        setIsUsingFallback(false);
      } catch (err) {
        console.error('Pinterest API error:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch Pinterest pins');
        applyFallbackImages();
      } finally {
        setLoading(false);
      }
    };

    const applyFallbackImages = () => {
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
