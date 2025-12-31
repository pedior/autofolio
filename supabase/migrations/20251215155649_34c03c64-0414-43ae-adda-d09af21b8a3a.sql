-- Create storage bucket for workflow screenshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('workflow-screenshots', 'workflow-screenshots', true);

-- Anyone can view workflow screenshots (public portfolio)
CREATE POLICY "Workflow screenshots are publicly viewable"
ON storage.objects
FOR SELECT
USING (bucket_id = 'workflow-screenshots');

-- Users can upload their own workflow screenshots
CREATE POLICY "Users can upload their own workflow screenshots"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'workflow-screenshots' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own workflow screenshots
CREATE POLICY "Users can update their own workflow screenshots"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'workflow-screenshots' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own workflow screenshots
CREATE POLICY "Users can delete their own workflow screenshots"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'workflow-screenshots' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);