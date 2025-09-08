import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface DeviceFingerprint {
  screen_width: number;
  screen_height: number;
  screen_resolution: string;
  timezone_offset: number;
  language: string;
  platform: string;
  user_agent: string;
  canvas_fingerprint: string;
  webgl_fingerprint: string;
  fonts: string[];
}

interface FraudCheckResult {
  risk_score: number;
  risk_level: string;
  recommended_action: string;
  risk_factors: string[];
  requires_verification: boolean;
  requires_biometric: boolean;
}

export const useFraudDetection = () => {
  const { user } = useAuth();
  const [deviceFingerprint, setDeviceFingerprint] = useState<DeviceFingerprint | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    generateDeviceFingerprint();
  }, []);

  const generateDeviceFingerprint = useCallback(async () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Canvas fingerprinting
      let canvasFingerprint = '';
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Device fingerprinting for security', 2, 2);
        canvasFingerprint = canvas.toDataURL();
      }

      // WebGL fingerprinting
      let webglFingerprint = '';
      try {
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
        if (gl) {
          const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
          if (debugInfo) {
            webglFingerprint = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          }
        }
      } catch (e) {
        webglFingerprint = 'unsupported';
      }

      // Font detection
      const fonts = await detectFonts();

      const fingerprint: DeviceFingerprint = {
        screen_width: screen.width,
        screen_height: screen.height,
        screen_resolution: `${screen.width}x${screen.height}`,
        timezone_offset: new Date().getTimezoneOffset(),
        language: navigator.language,
        platform: navigator.platform,
        user_agent: navigator.userAgent,
        canvas_fingerprint: canvasFingerprint,
        webgl_fingerprint: webglFingerprint,
        fonts
      };

      setDeviceFingerprint(fingerprint);
    } catch (error) {
      console.error('Error generating device fingerprint:', error);
    }
  }, []);

  const detectFonts = async (): Promise<string[]> => {
    const testFonts = [
      'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana',
      'Courier New', 'Trebuchet MS', 'Arial Black', 'Impact', 'Comic Sans MS'
    ];
    
    const detectedFonts: string[] = [];
    
    for (const font of testFonts) {
      if (await isFontAvailable(font)) {
        detectedFonts.push(font);
      }
    }
    
    return detectedFonts;
  };

  const isFontAvailable = (fontName: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const testText = 'abcdefghijklmnopqrstuvwxyz0123456789';
      const fontSize = '72px';
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        resolve(false);
        return;
      }
      
      // Measure with fallback font
      ctx.font = `${fontSize} monospace`;
      const fallbackWidth = ctx.measureText(testText).width;
      
      // Measure with test font
      ctx.font = `${fontSize} ${fontName}, monospace`;
      const testWidth = ctx.measureText(testText).width;
      
      // If widths differ, the font is available
      resolve(testWidth !== fallbackWidth);
    });
  };

  const getGeolocation = (): Promise<GeolocationPosition | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        () => resolve(null),
        { timeout: 5000, enableHighAccuracy: false }
      );
    });
  };

  const analyzeEvent = useCallback(async (
    eventType: string, 
    eventData: any = {}
  ): Promise<FraudCheckResult | null> => {
    if (!user || !deviceFingerprint) {
      return null;
    }

    setIsAnalyzing(true);
    
    try {
      // Get current location if possible
      const position = await getGeolocation();
      const geolocation = position ? {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      } : null;

      // Get IP address (simplified - in production use a service)
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const ipData = await ipResponse.json();

      const { data, error } = await supabase.functions.invoke('fraud-detection-system', {
        body: {
          user_id: user.id,
          event_type: eventType,
          event_data: eventData,
          device_fingerprint: deviceFingerprint,
          ip_address: ipData.ip,
          user_agent: navigator.userAgent,
          geolocation
        }
      });

      if (error) {
        console.error('Fraud detection error:', error);
        toast.error('Security analysis failed');
        return null;
      }

      const result = data as FraudCheckResult;

      // Handle high-risk scenarios
      if (result.requires_biometric) {
        toast.warning('Enhanced security verification required');
      } else if (result.requires_verification) {
        toast.warning('Additional verification may be required');
      }

      return result;

    } catch (error) {
      console.error('Error analyzing event:', error);
      toast.error('Security analysis failed');
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, [user, deviceFingerprint]);

  const checkLoginSecurity = useCallback(async () => {
    return analyzeEvent('login', { timestamp: Date.now() });
  }, [analyzeEvent]);

  const checkMessageSecurity = useCallback(async (messageData: any) => {
    return analyzeEvent('message_send', messageData);
  }, [analyzeEvent]);

  const checkProfileUpdateSecurity = useCallback(async (updateData: any) => {
    return analyzeEvent('profile_update', updateData);
  }, [analyzeEvent]);

  const checkPaymentSecurity = useCallback(async (paymentData: any) => {
    return analyzeEvent('payment', paymentData);
  }, [analyzeEvent]);

  return {
    deviceFingerprint,
    isAnalyzing,
    analyzeEvent,
    checkLoginSecurity,
    checkMessageSecurity,
    checkProfileUpdateSecurity,
    checkPaymentSecurity
  };
};