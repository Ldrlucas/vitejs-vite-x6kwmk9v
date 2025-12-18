import { createClient } from '@supabase/supabase-js';

// Suas chaves de conexão (Públicas e Seguras)
const supabaseUrl = 'https://inorjupyloykfxolotkp.supabase.co';
const supabaseKey = 'sb_publishable_Sa9dVKL_lQTwkir4SnnaWg_HqbT3WZy';

// Cria e exporta a conexão para ser usada no resto do site
export const supabase = createClient(supabaseUrl, supabaseKey);
