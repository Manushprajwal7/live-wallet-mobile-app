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
    const { wallet_address, device_id, pulse_data, aid_round_id } = body

    // pulse_data: { bpm: number, finger: boolean }
    if (!wallet_address || !device_id || !pulse_data) {
      return new Response(JSON.stringify({ error: 'Missing mandatory fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // FEATURE 7: CLAIM VALIDATION USING PULSE
    if (pulse_data.bpm <= 0 || !pulse_data.finger) {
      return new Response(JSON.stringify({ error: 'Place finger properly' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 1. Fetch User ID
    const { data: user } = await supabaseClient
      .from('users')
      .select('id')
      .eq('wallet_address', wallet_address)
      .single()

    if (!user) throw new Error("User not found")

    // 2. Check if already claimed for this round
    const { data: existingClaim } = await supabaseClient
      .from('claims')
      .select('*')
      .eq('wallet_address', wallet_address)
      .eq('aid_round_id', aid_round_id)
      .single()

    if (existingClaim) {
      return new Response(JSON.stringify({ error: 'Already claimed for this round' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 3. Blockchain Transaction (Polygon Amoy Testnet)
    const rpcUrl = Deno.env.get('POLYGON_RPC_URL') || "https://rpc-amoy.polygon.technology/"
    const privateKey = Deno.env.get('POLYGON_AID_ADMIN_PRIVATE_KEY')
    
    if (!privateKey) throw new Error("Admin wallet not configured")

    const provider = new ethers.JsonRpcProvider(rpcUrl)
    const adminWallet = new ethers.Wallet(privateKey, provider)

    // Send EXACT amount: 0.001 MATIC
    const tx = await adminWallet.sendTransaction({
      to: wallet_address,
      value: ethers.parseEther("0.001")
    })

    const receipt = await tx.wait()
    const txHash = receipt?.hash || tx.hash

    // 4. Store Transaction Data in claims table
    const { data: claim, error: claimError } = await supabaseClient
      .from('claims')
      .insert({
        user_id: user.id,
        wallet_address,
        tx_hash: txHash,
        aid_round_id: aid_round_id || 1,
        status: 'SUCCESS'
      })
      .select()
      .single()

    if (claimError) throw claimError

    // 5. Log Success Event
    await supabaseClient.from('events').insert({
      type: 'CLAIM',
      user_id: user.id,
      device_id,
      status: 'SUCCESS',
      metadata: { tx_hash: txHash, bpm: pulse_data.bpm }
    })

    return new Response(JSON.stringify({
      success: true,
      tx_hash: txHash,
      claim_id: claim.claim_id,
      explorer_url: `https://amoy.polygonscan.com/tx/${txHash}`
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
