import { supabase } from '@/integrations/supabase/client';

/**
 * One-time utility to generate voice samples for all personas
 * This should be run manually when needed to populate voice samples
 */
export const generateAllVoiceSamples = async () => {
  try {
    console.log('Starting voice sample generation...');
    
    const { data, error } = await supabase.functions.invoke('generate-voice-samples');
    
    if (error) {
      console.error('Error invoking voice sample generation:', error);
      throw error;
    }
    
    console.log('Voice sample generation result:', data);
    return data;
    
  } catch (error) {
    console.error('Failed to generate voice samples:', error);
    throw error;
  }
};

// For debugging - can be called from browser console
(window as any).generateVoiceSamples = generateAllVoiceSamples;