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

    const url = new URL(req.url)
    const walletAddress = url.searchParams.get('wallet')

    if (!walletAddress) {
      return new Response(JSON.stringify({ error: 'Wallet address required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 1. Fetch User Data
    const { data: user } = await supabaseClient
      .from('users')
      .select('*, claims(*)')
      .eq('wallet_address', walletAddress)
      .single()

    // 2. Fetch Blockchain Balance (Amoy Testnet)
    const rpcUrl = Deno.env.get('POLYGON_RPC_URL') || "https://rpc-amoy.polygon.technology/"
    const provider = new ethers.JsonRpcProvider(rpcUrl)
    let balance = "0.0"
    try {
      const bal = await provider.getBalance(walletAddress)
      balance = ethers.formatEther(bal)
    } catch (e) {
      console.error("Balance fetch failed", e)
    }

    return new Response(JSON.stringify({
      wallet_address: walletAddress,
      balance,
      status: (user?.claims?.length > 0) ? "Aid Received" : "Pending",
      user_id: user?.id,
      claims: user?.claims || []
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
