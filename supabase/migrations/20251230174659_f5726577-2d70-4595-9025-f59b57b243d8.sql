-- Table pour tracker les paiements Lygos
CREATE TABLE public.payment_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  lygos_gateway_id TEXT,
  lygos_payment_link TEXT,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'XOF',
  plan TEXT NOT NULL,
  billing_period TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  paid_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB
);

-- Enable RLS
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;

-- Users can view their own payment orders
CREATE POLICY "Users can view their own payment orders"
ON public.payment_orders
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own payment orders
CREATE POLICY "Users can insert their own payment orders"
ON public.payment_orders
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Service role can update any payment order (for webhook)
CREATE POLICY "Service role can update payment orders"
ON public.payment_orders
FOR UPDATE
USING (true)
WITH CHECK (true);

-- Trigger for updated_at
CREATE TRIGGER update_payment_orders_updated_at
BEFORE UPDATE ON public.payment_orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Index for faster lookups
CREATE INDEX idx_payment_orders_user_id ON public.payment_orders(user_id);
CREATE INDEX idx_payment_orders_lygos_gateway_id ON public.payment_orders(lygos_gateway_id);
CREATE INDEX idx_payment_orders_status ON public.payment_orders(status);