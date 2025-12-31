import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from 'https://esm.sh/resend@2.0.0'

const resend = new Resend(Deno.env.get('RESEND_API_KEY'))

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailRequest {
  type: 'payment_confirmation' | 'expiration_reminder'
  user_id: string
  order_id?: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Sending email notification...')

    const { type, user_id, order_id } = await req.json() as EmailRequest

    // Create admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('full_name, email')
      .eq('user_id', user_id)
      .single()

    if (profileError || !profile) {
      console.error('Profile not found:', profileError)
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get user email from auth if not in profile
    let userEmail = profile.email
    if (!userEmail) {
      const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(user_id)
      userEmail = authUser?.user?.email
    }

    if (!userEmail) {
      console.error('No email found for user')
      return new Response(
        JSON.stringify({ error: 'No email found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const userName = profile.full_name || 'Cher utilisateur'
    let subject = ''
    let html = ''

    if (type === 'payment_confirmation') {
      // Get payment details
      const { data: payment } = await supabaseAdmin
        .from('payment_orders')
        .select('*')
        .eq('id', order_id)
        .single()

      if (!payment) {
        return new Response(
          JSON.stringify({ error: 'Payment not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      subject = '🎉 Confirmation de paiement - Autofolio Pro'
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #f97316, #ea580c); padding: 32px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Paiement confirmé !</h1>
            </div>
            <div style="padding: 32px;">
              <p style="font-size: 18px; color: #1f2937; margin-bottom: 24px;">Bonjour ${userName},</p>
              
              <p style="color: #4b5563; line-height: 1.6;">
                Nous avons bien reçu votre paiement. Bienvenue parmi les membres Pro d'Autofolio !
              </p>
              
              <div style="background: #fef3c7; border-radius: 12px; padding: 20px; margin: 24px 0;">
                <h3 style="color: #92400e; margin: 0 0 12px;">Détails de la transaction</h3>
                <p style="color: #92400e; margin: 4px 0;"><strong>Plan:</strong> Pro - ${payment.billing_period === 'monthly' ? 'Mensuel' : 'Annuel'}</p>
                <p style="color: #92400e; margin: 4px 0;"><strong>Montant:</strong> ${payment.amount.toLocaleString()} ${payment.currency}</p>
                <p style="color: #92400e; margin: 4px 0;"><strong>Date:</strong> ${new Date(payment.paid_at || payment.created_at).toLocaleDateString('fr-FR')}</p>
              </div>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${Deno.env.get('PUBLIC_APP_URL') ?? 'http://localhost:8080'}/dashboard" style="display: inline-block; background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                  Accéder à mon Dashboard
                </a>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 32px;">
                Merci de votre confiance !<br>L'équipe Autofolio
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    } else if (type === 'expiration_reminder') {
      // Get subscription details
      const { data: subscription } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .eq('user_id', user_id)
        .single()

      if (!subscription) {
        return new Response(
          JSON.stringify({ error: 'Subscription not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const expirationDate = new Date(subscription.current_period_end || '').toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })

      subject = '⏰ Votre abonnement Autofolio Pro expire bientôt'
      html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 32px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">⏰ Rappel d'expiration</h1>
            </div>
            <div style="padding: 32px;">
              <p style="font-size: 18px; color: #1f2937; margin-bottom: 24px;">Bonjour ${userName},</p>
              
              <p style="color: #4b5563; line-height: 1.6;">
                Votre abonnement Autofolio Pro expire le <strong>${expirationDate}</strong>.
              </p>
              
              <p style="color: #4b5563; line-height: 1.6;">
                Renouvelez maintenant pour continuer à profiter de tous les avantages Pro :
              </p>
              
              <ul style="color: #4b5563; line-height: 1.8;">
                <li>Workflows illimités</li>
                <li>Badge Pro sur votre profil</li>
                <li>Statistiques détaillées</li>
                <li>SEO optimisé</li>
              </ul>
              
              <div style="text-align: center; margin: 32px 0;">
                <a href="${Deno.env.get('PUBLIC_APP_URL') ?? 'http://localhost:8080'}/dashboard" style="display: inline-block; background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                  Renouveler mon abonnement
                </a>
              </div>
              
              <div style="background: #fef3c7; border-radius: 12px; padding: 16px; text-align: center;">
                <p style="color: #92400e; margin: 0; font-weight: 600;">
                  💡 Économisez 12% avec l'abonnement annuel !
                </p>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 32px;">
                Des questions ? Répondez à cet email.<br>L'équipe Autofolio
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    } else {
      return new Response(
        JSON.stringify({ error: 'Invalid email type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Send email
    const { error: emailError } = await resend.emails.send({
      from: 'Autofolio <onboarding@resend.dev>',
      to: [userEmail],
      subject,
      html
    })

    if (emailError) {
      console.error('Email send error:', emailError)
      return new Response(
        JSON.stringify({ error: 'Failed to send email' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Email sent successfully to:', userEmail)

    return new Response(
      JSON.stringify({ success: true }),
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
