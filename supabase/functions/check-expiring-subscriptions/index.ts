import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Checking for expiring subscriptions...')

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const sevenDaysFromNow = new Date()
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7)

    const threeDaysFromNow = new Date()
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)

    const { data: expiringSubscriptions, error } = await supabaseAdmin
      .from('subscriptions')
      .select('user_id, current_period_end, plan')
      .eq('status', 'active')
      .eq('plan', 'pro')
      .lte('current_period_end', sevenDaysFromNow.toISOString())
      .gte('current_period_end', new Date().toISOString())

    if (error) {
      console.error('Error fetching subscriptions:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch subscriptions' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`Found ${expiringSubscriptions?.length || 0} expiring subscriptions`)

    if (!expiringSubscriptions || expiringSubscriptions.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No expiring subscriptions' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Send reminder emails
    const results = []
    for (const subscription of expiringSubscriptions) {
      const expirationDate = new Date(subscription.current_period_end)
      const daysUntilExpiration = Math.ceil((expirationDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

      // Only send on specific days: 7 days, 3 days, 1 day
      if (daysUntilExpiration === 7 || daysUntilExpiration === 3 || daysUntilExpiration === 1) {
        try {
          const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email-notification`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
            },
            body: JSON.stringify({
              type: 'expiration_reminder',
              user_id: subscription.user_id
            })
          })

          if (response.ok) {
            console.log(`Reminder sent to user ${subscription.user_id} (${daysUntilExpiration} days)`)
            results.push({ user_id: subscription.user_id, status: 'sent', days: daysUntilExpiration })
          } else {
            console.error(`Failed to send reminder to ${subscription.user_id}`)
            results.push({ user_id: subscription.user_id, status: 'failed', days: daysUntilExpiration })
          }
        } catch (emailError) {
          console.error('Email error:', emailError)
          results.push({ user_id: subscription.user_id, status: 'error', days: daysUntilExpiration })
        }
      }
    }

    console.log('Reminder check complete')

    return new Response(
      JSON.stringify({
        success: true,
        checked: expiringSubscriptions.length,
        results
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
