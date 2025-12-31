import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PaymentRequest {
  plan: 'pro'
  billing_period: 'monthly' | 'annual'
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Creating Lygos payment...')

    // Get authorization header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      console.error('No authorization header')
      return new Response(
        JSON.stringify({ error: 'Non autorisé' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create Supabase client with user token
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // Get user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      console.error('User error:', userError)
      return new Response(
        JSON.stringify({ error: 'Utilisateur non authentifié' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('User authenticated:', user.id)

    // Parse request body
    const { plan, billing_period } = await req.json() as PaymentRequest

    if (plan !== 'pro' || !['monthly', 'annual'].includes(billing_period)) {
      return new Response(
        JSON.stringify({ error: 'Plan ou période de facturation invalide' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Calculate amount in XOF (CFA Francs)
    // Monthly: 1.99€ ≈ 1300 XOF
    // Annual: 21€ (12 mois - 12% remise) ≈ 13780 XOF
    const monthlyAmountXOF = 1300
    const annualAmountXOF = Math.round(monthlyAmountXOF * 12 * 0.88)
    const amount = billing_period === 'monthly' ? monthlyAmountXOF : annualAmountXOF

    console.log('Payment amount:', amount, 'XOF for', billing_period)

    // Get origin for success/failure URLs
    const origin = req.headers.get('origin') || Deno.env.get('PUBLIC_APP_URL') || 'http://localhost:8080'

    // Create payment order in database first
    const { data: paymentOrder, error: orderError } = await supabaseClient
      .from('payment_orders')
      .insert({
        user_id: user.id,
        amount,
        currency: 'XOF',
        plan,
        billing_period,
        status: 'pending',
        metadata: {
          user_email: user.email
        }
      })
      .select()
      .single()

    if (orderError) {
      console.error('Error creating payment order:', orderError)
      return new Response(
        JSON.stringify({ error: 'Erreur lors de la création de la commande' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Payment order created:', paymentOrder.id)

    // Get Lygos API key
    const lygosApiKey = Deno.env.get('LYGOS_API_KEY')
    if (!lygosApiKey) {
      console.error('LYGOS_API_KEY not configured')
      return new Response(
        JSON.stringify({ error: 'Configuration de paiement manquante' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create Lygos payment gateway
    const lygosResponse = await fetch('https://api.lygosapp.com/v1/gateway', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': lygosApiKey
      },
      body: JSON.stringify({
        amount,
        shop_name: 'Autofolio',
        message: `Abonnement ${plan} - ${billing_period === 'monthly' ? 'Mensuel' : 'Annuel'}`,
        success_url: `${origin}/payment-success?order_id=${paymentOrder.id}`,
        failure_url: `${origin}/payment-failure?order_id=${paymentOrder.id}`,
        order_id: paymentOrder.id
      })
    })

    if (!lygosResponse.ok) {
      const errorText = await lygosResponse.text()
      console.error('Lygos API error:', lygosResponse.status, errorText)
      return new Response(
        JSON.stringify({ error: 'Erreur lors de la création du paiement' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const lygosData = await lygosResponse.json()
    console.log('Lygos gateway created:', lygosData.id)

    // Update payment order with Lygos info using service role
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    await supabaseAdmin
      .from('payment_orders')
      .update({
        lygos_gateway_id: lygosData.id,
        lygos_payment_link: lygosData.link
      })
      .eq('id', paymentOrder.id)

    console.log('Payment order updated with Lygos link')

    return new Response(
      JSON.stringify({
        success: true,
        payment_url: lygosData.link,
        order_id: paymentOrder.id
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Erreur interne du serveur' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
