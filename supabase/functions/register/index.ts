import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { ethers } from "https://esm.sh/ethers@6"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const body = await req.json()
    const { public_key, device_id, pulse, pin, salt = 'livewallet-v1' } = body

    if (!device_id || pulse === undefined || !pin) {
      return new Response(JSON.stringify({ error: 'Missing mandatory fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 1. Generate a NEW wallet for the beneficiary
    const wallet = ethers.Wallet.createRandom()
    const wallet_address = wallet.address
    const private_key = wallet.privateKey

    // 2. Encrypt private key (Simple XOR or AES if needed, using a secret)
    // For production, use a proper encryption library. Here we simulate storage.
    const encrypted_private_key = btoa(private_key) // Placeholder for real encryption

    // 3. Generate biometric_hash
    const data = new TextEncoder().encode(`${pulse}${pin}${salt}`)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const biometric_hash = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')

    // 4. Start Event Log
    const { data: event, error: eventError } = await supabaseClient
      .from('events')
      .insert({
        type: 'REGISTER',
        device_id,
        status: 'PENDING',
        metadata: { wallet_address, pulse }
      })
      .select()
      .single()

    if (eventError) throw eventError

    // 5. Create User with the generated wallet
    const { data: user, error: userError } = await supabaseClient
      .from('users')
      .insert({
        wallet_address,
        public_key,
        encrypted_private_key,
        biometric_hash,
        last_active: new Date().toISOString()
      })
      .select()
      .single()

    if (userError) {
      await supabaseClient.from('events').update({ 
        status: 'FAILED', 
        metadata: { ...event.metadata, error: userError.message } 
      }).eq('event_id', event.event_id)
      throw userError
    }

    // 6. Update Event Status
    await supabaseClient
      .from('events')
      .update({ 
        status: 'SUCCESS', 
        user_id: user.id,
        metadata: { ...event.metadata, user_id: user.id } 
      })
      .eq('event_id', event.event_id)

    return new Response(JSON.stringify({
      success: true,
      wallet_address: user.wallet_address,
      user_id: user.id
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
