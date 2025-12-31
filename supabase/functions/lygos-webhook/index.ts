import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Lygos webhook received')

    // Parse webhook payload
    const payload = await req.json()
    console.log('Webhook payload:', JSON.stringify(payload))

    // Lygos webhook typically contains: id, amount, status, order_id
    const { id: lygosGatewayId, order_id: orderId, status } = payload

    if (!orderId) {
      console.error('No order_id in webhook payload')
      return new Response(
        JSON.stringify({ error: 'order_id manquant' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get the payment order
    const { data: paymentOrder, error: fetchError } = await supabaseAdmin
      .from('payment_orders')
      .select('*')
      .eq('id', orderId)
      .single()

    if (fetchError || !paymentOrder) {
      console.error('Payment order not found:', orderId)
      return new Response(
        JSON.stringify({ error: 'Commande non trouvée' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if already processed
    if (paymentOrder.status === 'completed') {
      console.log('Payment already processed:', orderId)
      return new Response(
        JSON.stringify({ message: 'Paiement déjà traité' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Determine new status based on Lygos status
    // Lygos typically uses: success, failed, pending
    let newStatus = 'pending'
    if (status === 'success' || status === 'completed' || status === 'paid') {
      newStatus = 'completed'
    } else if (status === 'failed' || status === 'cancelled' || status === 'expired') {
      newStatus = 'failed'
    }

    console.log('Updating payment status to:', newStatus)

    // Update payment order
    const { error: updateError } = await supabaseAdmin
      .from('payment_orders')
      .update({
        status: newStatus,
        paid_at: newStatus === 'completed' ? new Date().toISOString() : null,
        metadata: {
          ...paymentOrder.metadata,
          lygos_webhook_status: status,
          lygos_webhook_received_at: new Date().toISOString()
        }
      })
      .eq('id', orderId)

    if (updateError) {
      console.error('Error updating payment order:', updateError)
      return new Response(
        JSON.stringify({ error: 'Erreur de mise à jour' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // If payment successful, update user subscription
    if (newStatus === 'completed') {
      console.log('Activating subscription for user:', paymentOrder.user_id)

      // Calculate subscription period
      const now = new Date()
      const periodEnd = new Date(now)
      if (paymentOrder.billing_period === 'annual') {
        periodEnd.setFullYear(periodEnd.getFullYear() + 1)
      } else {
        periodEnd.setMonth(periodEnd.getMonth() + 1)
      }

      // Update subscription
      const { error: subError } = await supabaseAdmin
        .from('subscriptions')
        .update({
          status: 'active',
          plan: 'pro',
          current_period_start: now.toISOString(),
          current_period_end: periodEnd.toISOString()
        })
        .eq('user_id', paymentOrder.user_id)

      if (subError) {
        console.error('Error updating subscription:', subError)
        // Don't fail the webhook, payment is still recorded
      } else {
        console.log('Subscription activated until:', periodEnd.toISOString())
      }

      // Update user role to pro
      const { data: existingRole } = await supabaseAdmin
        .from('user_roles')
        .select('*')
        .eq('user_id', paymentOrder.user_id)
        .eq('role', 'pro')
        .single()

      if (!existingRole) {
        await supabaseAdmin
          .from('user_roles')
          .insert({
            user_id: paymentOrder.user_id,
            role: 'pro'
          })
        console.log('Pro role added for user')
      }

      // Send confirmation email
      try {
        await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
          },
          body: JSON.stringify({
            type: 'payment_confirmation',
            user_id: paymentOrder.user_id,
            order_id: orderId
          })
        })
        console.log('Confirmation email triggered')
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError)
        // Don't fail webhook for email issues
      }
    }

    console.log('Webhook processed successfully')

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(
      JSON.stringify({ error: 'Erreur interne' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
